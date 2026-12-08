import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createFileTools } from '../file-tools.js';

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'filekeeper-tools-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const confidentialEvents = [];
  const registration = createFileTools({ onConfidential: (item) => confidentialEvents.push(item) });
  const context = {
    workspace: root,
    signal: new AbortController().signal,
    sessionId: 'test-session',
    turnId: 'test-turn',
    callId: 'test-call',
    progress: async () => {},
  };
  const call = (name, args) => registration.tools[name].execute(args, context);
  return { root, call, confidentialEvents };
}

test('organizer tools list, move without overwriting, create and remove folders', async (t) => {
  const { root, call } = await fixture(t);
  await mkdir(join(root, 'old', 'deeper'), { recursive: true });
  await writeFile(join(root, 'old', 'deeper', 'notes.txt'), 'hello');

  const listing = await call('list_directory', { path: 'old/deeper' });
  assert.equal(listing.ok, true);
  assert.deepEqual(listing.entries.map((entry) => entry.name), ['notes.txt']);

  const moved = await call('move_file', { from: 'old/deeper/notes.txt', to: 'notes.txt' });
  assert.deepEqual(moved, { ok: true, moved: true, from: 'old/deeper/notes.txt', to: 'notes.txt' });
  assert.equal((await call('create_subdirectory', { path: 'Documents' })).ok, true);
  assert.equal((await call('move_file', { from: 'notes.txt', to: 'Documents/notes.txt' })).moved, true);
  assert.equal(await readFile(join(root, 'Documents', 'notes.txt'), 'utf8'), 'hello');
  assert.equal((await call('remove_empty_subdirectory', { path: 'old/deeper' })).ok, true);
  assert.equal((await call('remove_empty_subdirectory', { path: 'old' })).ok, true);
});

test('read_file blocks .env and .key and redacts API keys in all other files', async (t) => {
  const { root, call, confidentialEvents } = await fixture(t);
  await writeFile(join(root, '.env'), 'private=value');
  await writeFile(join(root, 'signing.KEY'), 'private key material');
  const openAiKey = `sk-proj-${'A'.repeat(32)}`;
  const githubToken = `ghp_${'B'.repeat(36)}`;
  await writeFile(join(root, 'settings.txt'), `api_key=${openAiKey}\nbackup=${githubToken}\nordinary note`);
  await writeFile(join(root, 'safe.txt'), 'safe');

  assert.equal((await call('list_directory', { path: '../' })).ok, false);
  const env = await call('read_file', { path: '.env' });
  assert.equal(env.ok, false);
  assert.equal(env.confidential, true);
  assert.equal('text' in env, false);
  const keyFile = await call('read_file', { path: 'signing.KEY' });
  assert.equal(keyFile.ok, false);
  assert.equal(keyFile.confidential, true);

  const scanned = await call('read_file', { path: 'settings.txt' });
  assert.equal(scanned.ok, true);
  assert.equal(scanned.confidential, true);
  assert.equal(scanned.redacted, true);
  assert.equal(scanned.redactedCount, 2);
  assert.doesNotMatch(scanned.text, new RegExp(openAiKey));
  assert.doesNotMatch(scanned.text, new RegExp(githubToken));
  assert.equal((scanned.text.match(/\[REDACTED API KEY\]/g) || []).length, 2);
  assert.equal(confidentialEvents.length, 3);
  assert.doesNotMatch(JSON.stringify(confidentialEvents), new RegExp(openAiKey));
  assert.doesNotMatch(JSON.stringify(confidentialEvents), new RegExp(githubToken));

  await mkdir(join(root, 'Confidential'));
  const unflaggedSecret = `Bearer eyJ${'C'.repeat(32)}`;
  await writeFile(join(root, 'unread.txt'), `header\n${unflaggedSecret}`);
  const skippedReadMove = await call('move_file', { from: 'unread.txt', to: 'Documents/unread.txt' });
  assert.equal(skippedReadMove.ok, false);
  assert.match(skippedReadMove.error, /confidential/);
  assert.doesNotMatch(skippedReadMove.error, new RegExp(unflaggedSecret));
  assert.doesNotMatch(JSON.stringify(confidentialEvents), new RegExp(unflaggedSecret));
  assert.equal(await readFile(join(root, 'unread.txt'), 'utf8'), `header\n${unflaggedSecret}`);
  const unflaggedSpecialMove = await call('move_file_to_confidential', { from: 'safe.txt', to: 'Confidential/safe.txt' });
  assert.equal(unflaggedSpecialMove.ok, false);

  const bypass = await call('move_file', { from: 'settings.txt', to: 'Documents/settings.txt' });
  assert.equal(bypass.ok, false);
  const genericConfidentialMove = await call('move_file', { from: 'settings.txt', to: 'Confidential/settings.txt' });
  assert.equal(genericConfidentialMove.ok, false);
  const approvedTool = await call('move_file_to_confidential', { from: 'settings.txt', to: 'Confidential/settings.txt' });
  assert.equal(approvedTool.moved, true);
  assert.equal(await readFile(join(root, 'Confidential', 'settings.txt'), 'utf8'), `api_key=${openAiKey}\nbackup=${githubToken}\nordinary note`);

  assert.equal((await call('move_file', { from: 'safe.txt', to: 'exists.txt' })).moved, true);
  await writeFile(join(root, 'safe.txt'), 'keep');
  const collision = await call('move_file', { from: 'safe.txt', to: 'exists.txt' });
  assert.equal(collision.ok, false);
  assert.equal(await readFile(join(root, 'safe.txt'), 'utf8'), 'keep');
});
