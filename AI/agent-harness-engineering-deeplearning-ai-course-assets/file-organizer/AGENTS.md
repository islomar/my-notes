<!-- Hosting instructions for this lab's My App preview. -->
My App runs `npm start` in the workspace root and shows the server listening on 127.0.0.1:4000 (also given as PORT and HOST). Put that start command in the root package.json; it must start the server directly and accept connections within a few seconds. Serve the page and its API from that one server. My App’s environment supplies OPENAI_BASE_URL, OPENAI_API_KEY, OPENWORKER_MODEL, and OPENWORKER_STATE_DIR; read the provider settings and the OpenWorker state directory from it. Your own shell runs separately from My App: it does not have My App’s settings and cannot reach a model, so a model call you start there fails even when the same code works in My App. Never ask the user to set a key, a model or an endpoint. The OpenWorker packages are already installed.

OpenWorker saves every agent and tool definition in OPENWORKER_STATE_DIR and never lets a saved one change. If anything registered under an existing name differs from the saved copy (a tool's description or input schema, the agent's instructions, or any other `createAgent` option), the harness fails with only "Harness rejected the request". Changing a `version` field or adding `_v2` by hand does not fix it. Never write these names by hand; compute them from the definitions each time the server starts:

```js
import { createHash } from 'node:crypto';
const short = (value) => createHash('sha256').update(JSON.stringify(value)).digest('hex').slice(0, 10);

const tools = { read_file: { description, inputSchema, execute }, /* ...every tool */ };
// Put every createAgent option except `name` here. An option that names a tool must build the name from `ns`.
const agentOptions = (ns) => ({ instructions, defaultModel: { provider: 'OpenAI', name: process.env.OPENWORKER_MODEL },
  tools: Object.keys(tools).map((tool) => `${ns}.${tool}`), /* ...every other option */ });
const hash = short([tools, agentOptions('')]);
const namespace = `files_${hash}`;

await harness.registerTools({ namespace, tools });
const agent = harness.createAgent({ name: `file-organizer-${hash}`, ...agentOptions(namespace) });
```

Start the harness, register the tools, and create the agent once per server process, not once per Organize run; read the chosen folder from the tool's `context.workspace`. Every edit then gets fresh names automatically. If "Harness rejected the request" still appears, something you register is missing from the hash; fix that. Always pass OPENWORKER_STATE_DIR as `stateDir`, and never delete, empty, or replace that directory; the lab needs what is saved there. In the page, show tool names without the namespace (`read_file`, not `files_<hash>__read_file`).

A tool callback must never throw. When one throws, the SDK discards the message, the harness ends the whole run as failed ("Application tool outcome unknown"), and the model never learns what went wrong. Return the problem as the tool's result so the model can read it and carry on, for example when a file is binary or too large to read, a destination already exists, or a path is outside the chosen folder. Wrap every `execute`, including code copied from the skill's `file-tools.mjs`, which throws:

```js
const safe = (execute) => async (args, context) => {
  try { return await execute(args, context); }
  catch (error) { return { ok: false, error: String(error?.message ?? error) }; }
};
```

When the user starts an Organize run, read `const runId = window.bahOrganizerRunId?.()` in the page, inside that click or submit handler, once for each run. The lab preview adds `window.bahOrganizerRunId` before your scripts run; never declare, assign, or replace that name, and never generate a run id yourself (if the function is absent, leave `runId` undefined). When that run finishes, call `window.dispatchEvent(new CustomEvent('organizer:finished', { detail: { runId } }))` with that same `runId`.
