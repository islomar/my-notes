<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->
**Table of Contents** *generated with [DocToc](https://github.com/thlorenz/doctoc)*

- [MCP: Build Rich-Context AI Apps with Anthropic](#mcp-build-rich-context-ai-apps-with-anthropic)
  - [Lesson 1: Why MCP](#lesson-1-why-mcp)
  - [Lesson 2: MCP Architecture](#lesson-2-mcp-architecture)
  - [Lesson 3: Chatbot example](#lesson-3-chatbot-example)
  - [Lesson 4: Creating an MCP Server](#lesson-4-creating-an-mcp-server)
  - [Lesson 5: Creating an MCP Client](#lesson-5-creating-an-mcp-client)
  - [Lesson 6: Connecting the MCP Chatbot to Reference Servers](#lesson-6-connecting-the-mcp-chatbot-to-reference-servers)
  - [Lesson 7: Adding Prompt & Resource Features](#lesson-7-adding-prompt--resource-features)
  - [Lesson 8: Configuring Servers for Claude Desktop](#lesson-8-configuring-servers-for-claude-desktop)
  - [Lesson 9: Creating and deploying remote servers](#lesson-9-creating-and-deploying-remote-servers)
  - [Lesson 10: Conclusion](#lesson-10-conclusion)
  - [Appendix - Tips and Help](#appendix---tips-and-help)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

# MCP: Build Rich-Context AI Apps with Anthropic

- Instructor: <!-- vale Dotfiles.Spelling = NO -->Elie Schoppik<!-- vale Dotfiles.Spelling = YES -->
- Contributor: <!-- vale Dotfiles.Spelling = NO -->Hawraa Salami<!-- vale Dotfiles.Spelling = YES -->
- <https://www.deeplearning.ai/short-courses/mcp-build-rich-context-ai-apps-with-anthropic/>
- 1 h 38 min
- 11 video lessons
- [Community](https://community.deeplearning.ai/c/short-course-q-a/mcp-build-rich-context-ai-apps-with-anthropic/525)

## Lesson 1: Why MCP

- Anthropic launched MCP in November of 2024.
- Models are only as good as the **context** given to them.
- Open source protocol: it standardizes how AI applications interact with external systems.
- **LSP** ([Language Server Protocol](https://microsoft.github.io/language-server-protocol/), based on JSON RPC): it
  standardizes how IDEs interact with language-specific tools.
- MCP servers are reusable across AI applications.
- MPC servers provide tool schemas plus functions already defined for you.

## Lesson 2: MCP Architecture

- Notifications go both ways.
- MCP Transports
    1. For servers running locally: **stdio**
    2. For remote servers:
        - HTTP+SSE (Server Sent Events)
            - For stateful connections
        - Streamable HTTP
            - It allows both stateful and stateless connections
            - HTTP or SSE
            - The recommended option. By default, it starts with stateless communication.

## Lesson 3: Chatbot example

- <https://s172-29-127-134p8888.lab-aws-production.deeplearning.ai/doc/tree/L3>
- [<!-- vale write-good.TooWordy = NO -->Guide on how to implement tool use<!-- vale write-good.TooWordy = YES -->](https://docs.anthropic.com/en/docs/agents-and-tools/tool-use/overview#how-to-implement-tool-use)
- The code is in
  [L3_Chatbot_Example_MCP_Anthropic_course.ipynb](./mcp-course-by-anthropic/L3_Chatbot_Example_MCP_Anthropic_course.ipynb)

## Lesson 4: Creating an MCP Server

- We will wrap what we did in the last section and wrap it in an MCP server using the standard IO transport.
- We will use FastMCP
- The code is in
  [L4_Creating_an_MCP_server_Anthropic_course.ipynb](./mcp-course-by-anthropic/L4_Creating_an_MCP_server_Anthropic_course.ipynb)
- After following the instructions, we run an MCP inspector, accessible at
  <https://s172-29-127-134p6274.lab-aws-production.deeplearning.ai/#resources>
- Steps:

```bash
cd L4/mcp_project
uv init
uv venv
source .venv/bin/activate
uv add mcp arxiv
npx @modelcontextprotocol/inspector uv run research_server.py
# At the MCP inspector, fill the Proxy Address (unless run locally)
```

- [Example of low-level server](https://github.com/modelcontextprotocol/python-sdk/blob/main/examples/servers/simple-tool/mcp_simple_tool/server.py)
- [Advanced usage low-level server](https://github.com/modelcontextprotocol/python-sdk/blob/main/README.md#advanced-usage)
- [MCP inspector](https://github.com/modelcontextprotocol/inspector)
  - The MCP inspector is a developer tool for testing and debugging MCP servers.
- [Quickstart for server developers](https://modelcontextprotocol.io/quickstart/server)

## Lesson 5: Creating an MCP Client

- [Code example](mcp-course-by-anthropic/L5_MCP_Client_Anthropic_course.ipynb)
- In the example, the MCP client starts a local MCP server with `uv run research_server.py`
- The MCP client connects to the MCP server
- The MCP_ChatBot class consists of the methods:
  - `process_query`
  - `chat_loop`
  - `connect_to_server_and_run`
- ... and has the following attributes:
  - session (of type ClientSession)
  - `anthropic`: Anthropic
  - `available_tools`
- In `connect_to_server_and_run`, the client launches the server and requests the list of tools that the server provides
  (through the client session). The client stores the tool definitions in the variable `available_tools` and passes them to the
  LLM in `process_query`.

![L5 MCP Client diagram](mcp-course-by-anthropic/L5_MCP_Client_diagram.png)

In `process_query`, when the LLM decides it needs a tool, the client session sends the server the
tool call request. **The client passes the returned response to the LLM**.

![L5 MCP Client calls to MCP Server](mcp-course-by-anthropic/L5_MCP_Client_calls_to_MCP_Server.png)

- Run:

```bash
cd L5/mcp_project
source .venv/bin/activate
uv add anthropic python-dotenv nest_asyncio
uv run mcp_chatbot.py
```

- Other resources
  - [Quick Start for Client Developers](https://modelcontextprotocol.io/quickstart/client)
  - [Writing MCP client](https://github.com/modelcontextprotocol/python-sdk/blob/main/examples/clients/simple-chatbot/mcp_simple_chatbot/main.py)  
  - Another MCP chatbot example

## Lesson 6: Connecting the MCP Chatbot to Reference Servers

- [Code example](mcp-course-by-anthropic/L6_Connect_to_MCP_reference_servers_Anthropic_course.ipynb)
- [List of MCP servers](https://github.com/modelcontextprotocol/servers)
  - [fetch MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch)
  - [filesystem MCP Server](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)
- We create a JSON file (`server_config.json`) with all the MCP server configuration needed to connect to the MCP
  Servers.

![L6 Connect to MCP Servers](mcp-course-by-anthropic/L6_Connect_to_multiple_MCP_Servers.png)

## Lesson 7: Adding Prompt & Resource Features

- [Code example](mcp-course-by-anthropic/L7_Adding_Prompt_and_Resource_features.ipynb)
- Resources: read-only data that an MCP server can expose to the LLM application. They resemble GET
  endpoints in a REST API - they provide data but shouldn't perform significant computation or have side effects.

## Lesson 8: Configuring Servers for Claude Desktop

- It shows how to connect Claude Desktop to the local MCP Servers.
- From the Claude Desktop UI, it configures the
  [claude_desktop_config.json](./mcp-course-by-anthropic/claude_desktop_config.json)
- [MCP Clients](https://modelcontextprotocol.io/clients)

## Lesson 9: Creating and deploying remote servers

- We use [Render](https://render.com/) to deploy our MCP Server.
  - It does not support `uv`, so we need to make it compatible with pip:
    `uv pip compile pyproject.toml > requirements.txt`
  - We also do `echo "python-3.11.11" > runtime.txt`
- We need a GitHub repository so that Render deploys it from there.  
  - <https://github.com/hsalami/remote-research>
- From Render dashboard
  - Select the GH repo
  - Start Command: `python research_server.py`
  - Deploy
  - <https://remote-research.onrender.com/sse>
- Resources
  - Deploy Remote MCP servers on CloudFlare:
    [Cloudflare guide](https://developers.cloudflare.com/agents/guides/remote-mcp-server/)
  - Streamable HTTP transport
    [MCP Python SDK README](https://github.com/modelcontextprotocol/python-sdk/blob/main/README.md#streamable-http-transport)

## Lesson 10: Conclusion

- Not covered:
  - Authentication: the March 2025 specification update enables MCP clients and servers to make use of OAuth 2.1
  - Roots:
    - it's a URI that a client suggests a server should operate.
    - "Only look in these specific folders for the files I need".
    - When a client connects to a server, it declares which roots the server should work with.
- Sampling
  - It allows a server to **request inference from the LLM** they're connected to via the MCP client, giving the user
    application full control over security, privacy, and cost.
  - It's a way for servers to leverage the LLM's intelligence as part of their processing pipeline.
- **Composability**: an MCP client can be a server and vice-versa
  - Sampling + Composability
  - An orchestrator agent, using an Analysis Agent, a Coding Agent, a Research Agent, etc.
- An official **MCP Registry API**
  1. Discovery
  2. Centralization
  3. Verification
- An MCP server registry helps make agents **self-evolving** by letting them discover and choose their own tools.
  - E.g. published under a [well-known](https://en.wikipedia.org/wiki/Well-known_URI) folder:
    <https://shopify.com/.well-known/mcp.json>

## Appendix - Tips and Help

- TBD
