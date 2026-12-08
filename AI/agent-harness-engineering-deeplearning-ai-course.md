<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [Agent Harness Engineering: Build an agent by wrapping an LLM with a harness](#agent-harness-engineering-build-an-agent-by-wrapping-an-llm-with-a-harness)
  - [Build an agent by wrapping an LLM with a harness](#build-an-agent-by-wrapping-an-llm-with-a-harness)
  - [Why agent harness engineering](#why-agent-harness-engineering)
  - [Agent Safety: implementing guardrails](#agent-safety-implementing-guardrails)
  - [Agent memory](#agent-memory)
  - [Practice build with Andrew](#practice-build-with-andrew)
    - [Some issues using the lab](#some-issues-using-the-lab)
  - [Glossary](#glossary)
    - [Core Building Blocks](#core-building-blocks)
    - [Reliability and Guardrails](#reliability-and-guardrails)
    - [Memory and Context](#memory-and-context)
    - [Building with Coding Agents](#building-with-coding-agents)
  - [LinkedIn post](#linkedin-post)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# Agent Harness Engineering: Build an agent by wrapping an LLM with a harness

- <https://www.linkedin.com/posts/andrewyng_we-just-launched-agent-harness-engineering-share-7535771189806465025-62OL/>
- <https://learn.deeplearning.ai/courses/agent-harness-engineering>
- Instructor: Andrew Ng
- Duration: ~1 hour
- [Forum](https://community.deeplearning.ai/c/short-course-q-a/agent-harness-engineering/637)

## Build an agent by wrapping an LLM with a harness

- An agentic loop deciding what to do next.
- Example in the video: building an agent to organize a messy Downloads or other folder.
  - We provide a set of tools that the agent can use (e.g. `list_dir`, `mk_dir`)

![agent harness](agent-harness-engineering-deeplearning-ai-course-assets/agent-harness.png)

- To build the agent harness, we will use the open-source OpenWorker Harness SDK
  - <https://openworker.com/>
  - <https://github.com/andrewyng/openworker/blob/main/harness/README.md>

## Why agent harness engineering

- Claude Code, Codex, or OpenCode, these coding agents are themselves **harnesses**.

![agent harness examples](agent-harness-engineering-deeplearning-ai-course-assets/agent-harness-examples.png)

- Example: domain name brainstorming: <https://namesage.com/>
- Building the file organizer
  - Install the skill: `npx @openworkerai/openworker-harness-builder --agent claude --project .`

![building the file organizer](agent-harness-engineering-deeplearning-ai-course-assets/building-the-file-organizer.png)

## Agent Safety: implementing guardrails

![preventing leaking secret api keys](agent-harness-engineering-deeplearning-ai-course-assets/preventing-leaking-secret-api-keys.png)

![guardrails](agent-harness-engineering-deeplearning-ai-course-assets/guardrails.png)

![implementing-guardrails](agent-harness-engineering-deeplearning-ai-course-assets/implementing-guardrails.png)

## Agent memory

- When building an agent harness, if you want an agent to work across multiple sessions and take your preferences from an earlier run or an earlier session
  and remember that and use that later as well so it can get smarter over time and not ask you the same questions over and over,
  how you architect the memory of an agent is an important consideration.

![agent memory for saving preferences](agent-harness-engineering-deeplearning-ai-course-assets/agent-memory-for-saving-preferences.png)

![implementing agent memory](agent-harness-engineering-deeplearning-ai-course-assets/implementing-agent-memory.png)

![other memory architectures](agent-harness-engineering-deeplearning-ai-course-assets/other-memory-architectures.png)

## Practice build with Andrew

![other harnesses to try building](agent-harness-engineering-deeplearning-ai-course-assets/other-harnesses-to-try-building.png)

```text
Use the openworker-harness-builder skill to build a small local file-organizing agent using the OpenWorker Harness SDK.
This should be an web app that allows the user to input a directory name (defaulting to Downloads/).
When the user hits an "Organize" button, first flatten the files in that folder and its subdirectories by moving every file to the root of that directory; after that, delete all of the (now empty) subdirectories.
Then examine the files and create appropriate subfolders to move the files into; during this step, have the UI show the user what the agent is doing by listing each tool call.
Make sure every file is moved into some subdirectory automatically.
Create and give the agent harness tools to list a directory, read a file, create a subdirectory, remove an empty subdirectory, and move a file.
```

```text
Use the openworker-harness-builder skill to add guardrails to the file organizer’s tool for reading a file's contents.
If a file name is .env or ends in .key, reject any tool call to read the file contents.
For all other files, use some appropriate regular expressions to check if they contain API keys; if so, flag the file as confidential and redact every API key before the LLM sees it.
The confidential files described here should be moved to a Confidential subfolder (create it if needed); but have the agent ask me for approval before moving any file into Confidential/.
```

```text
Use the openworker-harness-builder skill to add memory to the app.
If there is more than one reasonable way to organize the files, ask me 1-2 multiple-choice questions in the web app to get my preference.
Save my answer in memory, and next time use my saved preferences or choose a sensible default for ambiguous files without asking again.
```

### Some issues using the lab

- `.env` created manually not shown (but another `.env` already existing was shown correctly, so it was not a problem with hidden files).
- During the guardrails exercise, running against Temp2 hung: it should have shown an approval card. I gave it feedback, it worked when opening it independently.
- It failed because of a file not moved (I did it on purpose, it was not said that it was a requisite to pass)
- It sometimes did not show a "Check my work" button

## Glossary

A quick reference for the core concepts, patterns, and building blocks you'll use as you build agent harnesses.

### Core Building Blocks

- **Large Language Model (LLM):** The model that drives decision-making in your agent.
  On its own, an LLM only takes text in and generates text out—it needs surrounding code and tools to actually do things in the world.
- **Agent:** Software where an LLM repeatedly decides what step to take next—calling tools, inspecting results, or messaging the user—until a goal is completed.
- **Agent Harness:** The code and tools you wrap around an LLM to turn it into a working agent.
  The harness handles user input, sends requests to the LLM, executes tool calls, enforces guardrails, and manages memory.
- **Agentic Loop:** The cycle at the heart of a harness: your code sends a request to the LLM, the LLM responds,
  your code runs any tool function the LLM asked for, and the output goes back to the LLM in the next request until the task is done.
- **Request and Response:** A *request* is the full payload your harness sends to the LLM (system instructions, conversation history, and tool results).
  A *response* is what the LLM sends back—either a tool call or a reply for the user.
- **System Prompt (Instructions):** The prompt baked into your harness code that defines the agent's role, workflow, and available tools (for example, *"You are an expert file organizer agent..."*).
- **Tool:** A function your harness gives the agent permission to call, such as `list_dir`, `read_file`, `mk_dir`, `move_file`, or `remove_dir`.
  Because an agent can only perform actions its tools allow, leaving out destructive tools (like file deletion) is one of the simplest ways to limit risk.
- **Tool Call and Tool Response:** A *tool call* is when the LLM asks your code to run a function with specific arguments (like `list_dir(Downloads/)`).
  The *tool response* is what that function returns—success, an error, or data—which gets passed back to the LLM for its next decision.
- **OpenWorker Harness SDK:** The open-source SDK used in this course.
  It abstracts away the boilerplate of the agentic loop, tool routing, guardrails, and memory so you can focus on your app's logic and user experience.

### Reliability and Guardrails

- **Stochastic Behavior:** The inherent randomness in LLM outputs.
  Because an LLM is stochastic, running the same prompt twice can lead to different UI designs or tool-call sequences—and occasionally unexpected mistakes.
- **Reliability:** How consistently an agent gets the job done without errors.
  A quick prototype might work 80% of the time, while getting to 95–99% reliability takes systematic testing, error analysis, and well-placed guardrails.
- **Guardrail:** A check written in your harness code at an input or output boundary—on user messages, tool calls, tool outputs, outgoing LLM requests, or final replies—
  to catch and stop risky behavior in code rather than hoping the LLM follows every prompt rule.
- **Reject (Block):** A guardrail action that stops a tool call from running at all—
  for example, rejecting `read_file` whenever the target file is `.env` or ends in `.key` so sensitive files are never opened.
- **Redact:** A guardrail action that masks sensitive strings in memory while keeping the rest of the text usable.
  If a project notes file happens to contain an API key, redaction obscures the key before the text is sent to the LLM.
- **Regular Expression (Regex):** A pattern for matching specific text formats, such as `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, the `sk-` prefix on secret keys, or Social Security Numbers (`SSN`).
- **API Key:** A secret credential used to authenticate with paid web services (like an LLM provider).
  Guardrails help ensure local API keys sitting in files or chat inputs aren't accidentally sent over the internet to an external model.
- **Environment File (`.env`):** A local config file where developers store secret API keys and credentials—and a prime candidate for a read-blocking guardrail.
- **User Approval:** A guardrail flow where the harness pauses on a high-impact action and asks the user to approve or decline before proceeding—
  such as confirming before moving a flagged file into a `Confidential/` folder or issuing a refund.

### Memory and Context

- **Agent Memory:** Persistent storage that lets an agent carry facts and user preferences across sessions so it improves over time, stays consistent, and doesn't ask the same questions repeatedly.
- **Memory List:** The default memory mechanism in the OpenWorker Harness SDK.
  It starts as an empty list and grows as preferences are saved (for example, *"Put travel with kids in `Kids/`; non-kid travel only in `Travel/`"*),
  paired with built-in tools to list, read, and delete saved items.
- **Memory Architectures:** Common ways teams structure agent memory as apps scale:
    1. **List of items:** Appending saved preferences to a list (the OpenWorker SDK default).
    2. **Markdown file:** Maintaining a living notes file such as `MEMORY.md`.
    3. **Context history search:** Indexing and searching past back-and-forth turns between the harness and the LLM for relevant snippets.
    4. **Database of key facts:** Extracting structured facts (such as names, accounts, or rules) into a database for targeted lookup.
- **Context Compaction (Memory Compaction):** Summarizing a long back-and-forth session between your code and the LLM so the conversation history stays manageable.
  The OpenWorker Harness SDK handles context compaction automatically.

### Building with Coding Agents

- **Coding Agent:** An agent (like Claude Code, Codex, OpenCode, or the one in the Practice Build environment)
  equipped with file and shell tools so it can write code, run commands, inspect errors, and iterate on an app for you.
- **Agent Skill (`openworker-harness-builder`):** An installable skill package (`npx @openworkerai/openworker-harness-builder`)
  that gives your coding agent the context and patterns it needs to build apps with the OpenWorker Harness SDK.
- **What You Can Build with a Harness:**
  - **File Organizer:** Inspects a folder (`Downloads/`, `Temp1/`), creates subfolders, moves files, protects `.env` and `.key` files with guardrails, and remembers your sorting preferences.
  - **Customer Support Agent:** Queries order databases and handles cancellations or refunds behind approval guardrails.
  - **Domain Brainstormer:** Generates creative domain ideas and calls an availability-check tool in a loop until it finds open domains.
  - **Deep Research Agent:** Combines `web_search` and `web_fetch` tools to explore sources, follow links, and synthesize a detailed report.

## LinkedIn post

- <https://lnkd.in/p/eucAjwMe>
