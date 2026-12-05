# Prompts

Each agent got its task, then the rules for its condition.

## Tasks

**ChatScreen.** Write a React + TypeScript component file, default export
`ChatScreen`, for an app that uses the design system `@kaykesiquara/s-system`
(already installed, its stylesheet already loaded). The screen shows the user's
question, the assistant's answer streaming in (simulate the stream with a timer
over a fixed string), two cited sources the answer is based on, how confident
the model is in the answer, and a button to stop the answer while it streams.

**AgentRunScreen.** Write a React + TypeScript component file, default export
`AgentRunScreen`, for an app that uses the design system
`@kaykesiquara/s-system` (already installed, its stylesheet already loaded). An
agent buying office supplies has drafted an email to a supplier. The screen
shows the agent's plan as steps (two done, one waiting for the user), the tool
call it made to look up the supplier's price (tool name, input and result), and
the drafted email, which the user must approve or reject before it is sent.
Approve and reject only update local state.

## Without MCP

- Write exactly one file, with the Write tool.
- You have no documentation for the design system and no tool to look it up.
  Do not read, search or list any file on disk, do not run any command, do not
  browse the web. Use only what you already know.
- Do not install anything.

## With MCP

The design system's MCP server is available to you through this shell command,
which calls one MCP tool and prints its answer:

    node experiment/mcp-call.mjs                      (lists the tools)
    node experiment/mcp-call.mjs <tool> '<json args>'  (calls one)

Use it the way you would use MCP tools.

- Write exactly one file, with the Write tool.
- The MCP server is your only source about the design system. Do not read,
  search or list any other file on disk, do not run any other command, do not
  browse the web.
- Do not install anything.
