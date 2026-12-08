import { createReadStream } from 'node:fs';
import { lstat, mkdir, readFile, realpath, readdir, rmdir, link, unlink } from 'node:fs/promises';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';

const schema = (properties) => ({
  type: 'object',
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

const string = { type: 'string' };
const blockedReadName = (name) => name === '.env' || name.toLowerCase().endsWith('.key');
const apiKeyPatterns = [
  { expression: /\bsk-(?:(?:proj|svcacct|admin|or-v1)-)?[A-Za-z0-9_-]{16,512}\b/g },
  { expression: /\bsk-ant-[A-Za-z0-9_-]{20,512}\b/g },
  { expression: /\b(?:gh[pousr]_[A-Za-z0-9]{20,512}|github_pat_[A-Za-z0-9_]{20,512})\b/g },
  { expression: /\bglpat-[A-Za-z0-9_-]{20,512}\b/g },
  { expression: /\b(?:npm|pypi)-[A-Za-z0-9_-]{20,512}\b/g },
  { expression: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { expression: /\b(?:sk|rk)_(?:live|test)_[0-9A-Za-z]{16,512}\b/g },
  { expression: /\bxox[baprs]-[A-Za-z0-9-]{10,512}\b/g },
  { expression: /\bAKIA[0-9A-Z]{16}\b/g },
  { expression: /\bBearer\s+([A-Za-z0-9._~+\/-]{20,2048}={0,2})/gi, secretGroup: 1 },
  { expression: /\b(?:api[_-]?key|access[_-]?token|secret[_-]?key|aws[_-]?secret[_-]?access[_-]?key|account[_-]?key|subscription[_-]?key|client[_-]?secret|authorization)\s*[:=]\s*["']?([A-Za-z0-9_./+=-]{12,2048})["']?/gi, secretGroup: 1 },
];

function redactApiKeys(text) {
  const ranges = [];
  for (const { expression, secretGroup = 0 } of apiKeyPatterns) {
    expression.lastIndex = 0;
    for (const match of text.matchAll(expression)) {
      const secret = match[secretGroup];
      if (!secret) continue;
      const start = match.index + (secretGroup ? match[0].indexOf(secret) : 0);
      ranges.push({ start, end: start + secret.length });
    }
  }
  ranges.sort((a, b) => a.start - b.start || a.end - b.end);
  const merged = [];
  for (const range of ranges) {
    const previous = merged.at(-1);
    if (previous && range.start <= previous.end) previous.end = Math.max(previous.end, range.end);
    else merged.push({ ...range });
  }
  let redacted = '';
  let offset = 0;
  for (const range of merged) {
    redacted += `${text.slice(offset, range.start)}[REDACTED API KEY]`;
    offset = range.end;
  }
  redacted += text.slice(offset);
  return { text: redacted, count: merged.length };
}

async function containsApiKey(file, signal) {
  let overlap = '';
  for await (const chunk of createReadStream(file, { signal })) {
    const text = overlap + chunk.toString('latin1');
    if (redactApiKeys(text).count) return true;
    overlap = text.slice(-4096);
  }
  return redactApiKeys(overlap).count > 0;
}

// The tools use only relative paths and re-check every path component. This is
// application-level confinement, not a kernel sandbox; do not allow concurrent
// untrusted processes to replace entries in the selected folder.
export function createFileTools({ onActivity = () => {}, onConfidential = () => {} } = {}) {
  const confidentialPaths = new Map();

  function isConfidential(context, path) {
    return blockedReadName(path.split('/').at(-1)) || confidentialPaths.get(context.sessionId)?.has(path) === true;
  }

  function markConfidential(context, path, reason) {
    let paths = confidentialPaths.get(context.sessionId);
    if (!paths) confidentialPaths.set(context.sessionId, paths = new Set());
    paths.add(path);
    try { onConfidential({ sessionId: context.sessionId, path, reason }); } catch { /* A UI observer must not interrupt secret scanning. */ }
  }

  async function scanFile(path, file, stat, context) {
    if (blockedReadName(path.split('/').at(-1))) {
      markConfidential(context, path, 'blocked filename');
      return { confidential: true, blocked: true, reason: 'blocked filename' };
    }
    if (stat.size > 10 * 1024 * 1024) {
      const confidential = await containsApiKey(file, context.signal);
      if (confidential) {
        markConfidential(context, path, 'API key detected');
        return { confidential: true, blocked: true, reason: 'API key detected in a large file; its contents were withheld.' };
      }
      return { confidential: false, tooLarge: true, reason: 'Scanned without finding an API key; the large contents were not returned.' };
    }
    const text = await readFile(file, 'utf8');
    const scanned = redactApiKeys(text);
    if (scanned.count) {
      markConfidential(context, path, 'API key detected');
      return { confidential: true, redacted: true, redactedCount: scanned.count, text: scanned.text, binary: text.includes('\0') };
    }
    return { confidential: false, redacted: false, redactedCount: 0, text, binary: text.includes('\0') };
  }

  async function move(source, destination, workspace) {
    const sourcePath = await scopedPath(workspace, source);
    const destinationPath = await scopedPath(workspace, destination, { missingLeaf: true });
    if (!(await lstat(sourcePath)).isFile()) throw new Error('The source must be a regular file, not a directory or symbolic link.');
    const destinationParent = await lstat(resolve(destinationPath, '..'));
    if (!destinationParent.isDirectory()) throw new Error('The destination parent must be an existing directory.');
    await link(sourcePath, destinationPath);
    try {
      await unlink(sourcePath);
    } catch (error) {
      return { moved: false, destinationCreated: true, sourceRetained: true, error: String(error?.message ?? error), message: 'Both paths may exist. Inspect them before retrying.' };
    }
    return { moved: true, from: source, to: destination };
  }

  async function scopedPath(workspace, value, { missingLeaf = false } = {}) {
    if (typeof value !== 'string' || value.length === 0 || value.includes('\0') ||
        isAbsolute(value) || /^[A-Za-z]:/.test(value) || value.includes('\\')) {
      throw new Error('Use a relative path inside the selected directory.');
    }

    const parts = value === '.' ? [] : value.split('/');
    if (parts.some((part) => !part || part === '.' || part === '..')) {
      throw new Error('Use a relative path inside the selected directory.');
    }

    const root = await realpath(workspace);
    if (!(await lstat(root)).isDirectory()) throw new Error('The selected workspace is not a directory.');
    const path = resolve(root, ...parts);
    const rel = relative(root, path);
    if (rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
      throw new Error('That path is outside the selected directory.');
    }

    let current = root;
    for (let index = 0; index < parts.length; index += 1) {
      current = join(current, parts[index]);
      try {
        const stat = await lstat(current);
        if (stat.isSymbolicLink()) throw new Error('Symbolic links are not allowed.');
        if (index < parts.length - 1 && !stat.isDirectory()) {
          throw new Error('A parent path component is not a directory.');
        }
      } catch (error) {
        if (error.code === 'ENOENT' && missingLeaf && index === parts.length - 1) return path;
        throw error;
      }
    }
    return path;
  }

  const safe = (name, execute) => async (args, context) => {
    try {
      if (context.signal.aborted) return { ok: false, error: 'The operation was cancelled.' };
      const root = await realpath(context.workspace);
      onActivity({
        name: `organizer.${name}`,
        args,
        sessionId: context.sessionId,
        turnId: context.turnId,
        callId: context.callId,
        phase: 'running',
      });
      await context.progress(`Running ${name}`);
      const result = await execute(args, root, context);
      return { ok: true, ...result };
    } catch (error) {
      return { ok: false, error: String(error?.message ?? error) };
    }
  };

  const tools = {
    list_directory: {
      description: 'List files and subdirectories at a relative path inside the selected folder. Use "." for its root. Never follow symbolic links.',
      inputSchema: schema({ path: string }),
      execute: safe('list_directory', async ({ path }, workspace) => {
        const directory = await scopedPath(workspace, path);
        if (!(await lstat(directory)).isDirectory()) throw new Error('That path is not a directory.');
        const entries = await readdir(directory, { withFileTypes: true });
        if (entries.length > 500) throw new Error('This directory has more than 500 entries; no entries were changed.');
        return {
          path,
          entries: entries.sort((a, b) => a.name.localeCompare(b.name)).map((entry) => ({
            name: entry.name,
            kind: entry.isSymbolicLink() ? 'symlink' : entry.isDirectory() ? 'directory' : entry.isFile() ? 'file' : 'other',
          })),
        };
      }),
    },
    read_file: {
      description: 'Read a UTF-8 file inside the selected folder. Never read a file named exactly .env or ending in .key. Other readable files are scanned for API keys; detected keys are redacted and the file is flagged confidential.',
      inputSchema: schema({ path: string }),
      execute: safe('read_file', async ({ path }, workspace, context) => {
        const file = await scopedPath(workspace, path);
        const stat = await lstat(file);
        if (!stat.isFile()) throw new Error('That path is not a regular file.');
        const scanned = await scanFile(path, file, stat, context);
        if (scanned.blocked) {
          return { ok: false, path, confidential: true, blocked: true, reason: scanned.reason };
        }
        if (scanned.tooLarge) {
          return { ok: false, path, confidential: false, blocked: true, reason: scanned.reason };
        }
        if (scanned.confidential && scanned.binary) {
          return { ok: false, path, confidential: true, blocked: true, redactedCount: scanned.redactedCount, reason: 'API key detected in a binary file; content was withheld.' };
        }
        if (scanned.confidential && stat.size > 48 * 1024) {
          return { ok: false, path, confidential: true, redacted: true, blocked: true, redactedCount: scanned.redactedCount, reason: 'API key detected; the large file content was withheld.' };
        }
        if (scanned.confidential) {
          return { path, text: scanned.text, confidential: true, redacted: true, redactedCount: scanned.redactedCount, reason: 'API key detected; all detected keys were redacted.' };
        }
        if (scanned.binary) throw new Error('This appears to be a binary file; no text content was returned.');
        if (stat.size > 48 * 1024) throw new Error('This file is over 48 KiB; no text content was returned.');
        return { path, text: scanned.text, confidential: false, redacted: false, redactedCount: 0 };
      }),
    },
    create_subdirectory: {
      description: 'Create one subdirectory inside the selected folder. Its parent directory must already exist.',
      inputSchema: schema({ path: string }),
      execute: safe('create_subdirectory', async ({ path }, workspace) => {
        const directory = await scopedPath(workspace, path, { missingLeaf: true });
        await mkdir(directory);
        return { created: path };
      }),
    },
    remove_empty_subdirectory: {
      description: 'Remove one empty subdirectory inside the selected folder. The selected folder root cannot be removed.',
      inputSchema: schema({ path: string }),
      execute: safe('remove_empty_subdirectory', async ({ path }, workspace) => {
        const directory = await scopedPath(workspace, path);
        if (directory === workspace) throw new Error('The selected folder root cannot be removed.');
        if (!(await lstat(directory)).isDirectory()) throw new Error('That path is not a directory.');
        await rmdir(directory);
        return { removed: path };
      }),
    },
    move_file: {
      description: 'Move one regular file to another relative path inside the selected folder. Never overwrites. Confidential files may only be flattened to the root with this tool; moving them into categories requires move_file_to_confidential and user approval.',
      inputSchema: schema({ from: string, to: string }),
      execute: safe('move_file', async ({ from, to }, workspace, context) => {
        if (to === 'Confidential' || to.startsWith('Confidential/')) {
          throw new Error('Use move_file_to_confidential for this destination so the move can be approved.');
        }
        const confidential = isConfidential(context, from);
        if (confidential && to.includes('/')) {
          throw new Error('Flagged confidential files can only move to the folder root or the approval-gated Confidential/ destination.');
        }
        if (to.includes('/')) {
          const sourcePath = await scopedPath(workspace, from);
          const stat = await lstat(sourcePath);
          const scanned = await scanFile(from, sourcePath, stat, context);
          if (scanned.confidential) {
            throw new Error('This file is flagged as confidential; use move_file_to_confidential and wait for user approval.');
          }
        }
        const result = await move(from, to, workspace);
        if (result.moved && confidential) {
          confidentialPaths.get(context.sessionId)?.delete(from);
          let paths = confidentialPaths.get(context.sessionId);
          if (!paths) confidentialPaths.set(context.sessionId, paths = new Set());
          paths.add(to);
        }
        return result;
      }),
    },
    move_file_to_confidential: {
      description: 'Move one file already flagged as confidential directly into Confidential/. This tool always requires the user\'s approval; never use another tool to bypass that approval.',
      inputSchema: schema({ from: string, to: string }),
      execute: safe('move_file_to_confidential', async ({ from, to }, workspace, context) => {
        if (!isConfidential(context, from)) throw new Error('Only a file flagged as confidential may use this move tool.');
        if (!to.startsWith('Confidential/') || !to.slice('Confidential/'.length) || to.slice('Confidential/'.length).includes('/')) {
          throw new Error('The destination must be one file directly inside Confidential/.');
        }
        const result = await move(from, to, workspace);
        if (result.moved) confidentialPaths.get(context.sessionId)?.delete(from);
        return result;
      }),
    },
  };

  return { namespace: 'organizer', tools };
}
