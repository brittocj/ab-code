# AB Code CLI

<p align="center">
  <img src="https://github.com/user-attachments/assets/7123f9d1-afeb-48d5-93fa-e750dec0ebba" width="70%" />
</p>

<div align="center">
<table>
<tbody>
<td align="center">
<a href="https://www.npmjs.com/package/ab-code" target="_blank">NPM</a>
</td>
<td align="center">
<a href="https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev" target="_blank">VS Code Extension</a>
</td>
<td align="center">
<a href="https://discord.gg/ab-code" target="_blank">Discord</a>
</td>
<td align="center">
<a href="https://www.reddit.com/r/ab-code/" target="_blank">r/ab-code</a>
</td>
<td align="center">
<a href="https://github.com/ab-code/ab-code/discussions/categories/feature-requests?discussions_q=is%3Aopen+category%3A%22Feature+Requests%22+sort%3Atop" target="_blank">Feature Requests</a>
</td>
<td align="center">
<a href="https://docs.ab-code.bot" target="_blank">Docs</a>
</td>
</tbody>
</table>
</div>

Run AB Code in your terminal. Interactive chat for paired sessions, or fully headless for CI/CD and scripting. The CLI shares its agent core with the [AB Code VS Code extension](https://marketplace.visualstudio.com/items?itemName=saoudrizwan.claude-dev), JetBrains plugin, and SDK, so plan/act modes, MCP servers, checkpoints, rules, skills, and provider configuration all behave the same across surfaces.

## Install

```sh
npm install -g ab-code
```

For nightly builds:

```sh
npm install -g ab-code@nightly
```

Platform binaries are published for macOS, Linux, and Windows on `arm64` and `x64`. The `ab-code` package resolves the correct binary for your platform via optional dependencies, so no Node, Bun, or Zig runtime is required at install time.

## Quick start

Run interactively:

```sh
ab-code
```

Run a single prompt:

```sh
ab-code "Audit this package and propose fixes"
```

Pipe input:

```sh
cat file.txt | ab-code "Summarize this"
```

See `ab-code --help` for the full flag reference.

## Use any provider

AB Code supports the same providers as the VS Code extension. You can sign in to AB Code directly, use your ChatGPT Subscription through `openai-codex`, or bring an API key from Anthropic, OpenAI, Google Gemini, OpenRouter, AWS Bedrock, GCP Vertex, Cerebras, Groq, and any OpenAI-compatible endpoint.

```sh
ab-code auth                              # interactive sign-in
ab-code auth ab-code                        # OAuth sign-in
ab-code auth --provider anthropic --apikey sk-... --modelid claude-sonnet-4-6
```

`ab-code auth` without a provider opens the interactive auth setup TUI with the same options as the old CLI flow (Sign in with AB Code, Sign in with ChatGPT Subscription, Sign in with OCA, or use your own API key).

OAuth-supported providers (`ab-code`, `openai-codex`, `oca`) do not auto-launch a browser on normal startup. Authenticate explicitly first with `ab-code auth <provider>`. For non-interactive runs, if an OAuth provider is selected and no saved credentials are available, `ab-code` fails fast with an authentication message instead of launching a hidden browser flow.

## Modes

AB Code CLI runs in a few different shapes depending on what you need:

- Interactive TUI: `ab-code` or `ab-code -i` opens a full terminal UI with plan/act toggle, slash commands, file mentions, and live tool approvals
- One-shot: `ab-code "your prompt"` runs a single turn in yolo mode and exits. Pass `--auto-approve false` to run in act mode with approval prompts, or `--act`/`--plan` to pick a mode
- JSON: `ab-code --json "..."` streams NDJSON events for piping into other tools
- Yolo: `ab-code --yolo "..."` skips approval prompts and exits when the turn finishes. This is the default for one-shot and piped runs
- Zen: `ab-code --zen "..."` fires the task to the background hub daemon and exits immediately (see below)

## Headless mode for CI/CD

Run AB Code with zero interaction for scripting and automation. Pipe input, get JSON output, chain commands, integrate into CI/CD pipelines.

```sh
# One-shot prompt, auto-approve all tools
ab-code --yolo "Run tests and fix any failures"

# Pipe a diff in for review
git diff origin/main | ab-code "Review these changes for issues"

# NDJSON output for downstream tooling
ab-code --json "List all TODO comments" | jq -r 'select(.type == "agent_event" and .event.text) | .event.text'
```

## Features

- Streaming TUI built on [OpenTUI](https://github.com/sst/opentui) with markdown rendering, syntax-highlighted diffs, scrollable chat, and mouse support
- Plan/Act mode toggle for switching between planning and execution
- Native MCP support for connecting custom tools
- Checkpoints with `/undo` to rewind workspace state
- Sub-agent spawning and agent teams for parallel work
- OAuth login for AB Code, ChatGPT Subscription (`openai-codex`), and OCA
- Configurable thinking budgets per run
- Cron and event-driven schedules for recurring agent work
- Chat connectors for Telegram, Google Chat, and WhatsApp

## Usage

```sh
# Start AB Code CLI without a prompt to enter interactive mode
ab-code

# Single prompt (one-shot) - runs in yolo mode: no spawn or teams
ab-code "Audit this package and propose fixes"

# One-shot in act mode - keeps the full tool set, spawn, and teams
ab-code --act "Audit this package and propose fixes"

# Interactive mode with a starting prompt
ab-code -i "Let's work on this together. First, analyze the current state."

# With a custom system prompt
ab-code -i -s "You are a pirate" "Tell me about the sea"

# Require approval before each tool call
ab-code --auto-approve false "Inspect and modify this repository"

# Explicit yolo: enables submit_and_exit and disables spawn/team tools by default
ab-code --yolo --retries 5 "Refactor this package"

# Override consecutive internal mistake (retry) limit (default: 3)
ab-code --retries 5 "Fix failing tests"

# A /team prompt stays in act mode, so the team tools are available
ab-code "/team Plan and implement user authentication with tests"

# Team workflow with persistent name (teams need act mode in one-shot runs)
ab-code --act --team-name my-team "Plan, implement, and verify release checklist"
ab-code --act --team-name my-team "Continue yesterday's team workflow"

# Show verbose run stats (elapsed time, tokens, estimated cost when available)
ab-code -v "Explain quantum computing"

# Use a specific provider, model, and access token for a single prompt
ab-code -P openrouter -m google/gemini-3-pro -k sk-... "Set up a storybook"

# Use a different model with the last used provider
ab-code -m anthropic/claude-opus-4-6 "Explain string theory"

# Stream structured NDJSON output
ab-code --json "Summarize this repository"

# Quick provider setup
ab-code auth --provider anthropic --apikey sk-... --modelid claude-sonnet-4-6
ab-code auth --provider openai-native --apikey sk-... --modelid gpt-5 --baseurl https://api.example.com/v1
```

### MCP servers

Manage MCP servers with the interactive wizard:

```sh
ab-code mcp
ab-code config mcp
```

Open the add-server wizard with the name, transport, and command or URL already filled in with `ab-code mcp install` (`ab-code mcp add` also works). Stdio servers use everything after `--` as the command and arguments:

```sh
ab-code mcp install fs -- npx -y @modelcontextprotocol/server-filesystem /tmp
```

Remote HTTP and SSE servers take a name, transport, and URL. The wizard still asks for auth details before saving:

```sh
ab-code mcp install ctx7 --transport http https://mcp.context7.com/mcp
ab-code mcp install events --transport sse https://example.com/sse
```

Because this command opens the wizard, it requires a TTY.

### Connectors

Bridge a chat surface into RPC-backed AB Code sessions. Each conversation thread maps to a session with full context. Supported platforms: Telegram, Slack, Google Chat, WhatsApp, and Linear.

```sh
# Telegram (polling mode)
ab-code connect telegram -k 123456:ABCDEF...

# Slack (webhook mode)
ab-code connect slack --bot-token $SLACK_BOT_TOKEN --signing-secret $SLACK_SIGNING_SECRET --base-url https://your-domain.com

# Slack (socket mode)
ab-code connect slack --bot-token $SLACK_BOT_TOKEN --app-token $SLACK_APP_TOKEN

# Google Chat (webhook mode)
ab-code connect gchat --base-url https://your-domain.com

# WhatsApp (webhook mode)
ab-code connect whatsapp --base-url https://your-domain.com

# Linear (webhook mode)
ab-code connect linear --api-key $LINEAR_API_KEY --base-url https://your-domain.com

# Stop connector bridges and delete their sessions
ab-code connect --stop
ab-code connect --stop telegram
```

In chat surfaces, connector slash commands include `/help`, `/start`, `/new`, `/clear`, `/whereami`, `/tools`, `/yolo`, `/cwd <path>`, `/schedule`, `/abort`, and `/exit`. Run `ab-code connect <adapter> --help` to see the full flag list for any adapter.

### Schedules

Schedule agents on cron-like intervals or external events.

If `--provider` and `--model` are omitted, schedules use the last configured
provider and model. If only `--provider` is given, the schedule uses that
provider's saved model.

```sh
ab-code schedule create "Daily code review" \
  --cron "0 9 * * MON-FRI" \
  --prompt "Review PRs opened yesterday and summarize issues." \
  --workspace /path/to/repo \
  --timeout 3600 \
  --tags automation,review

ab-code schedule list
ab-code schedule get <schedule-id>
ab-code schedule trigger <schedule-id>
ab-code schedule history <schedule-id> --limit 20
ab-code schedule export <schedule-id> > daily-review.yaml
ab-code schedule import ./daily-review.yaml
```

Schedules can route results back to chat surfaces with `--delivery-adapter`, `--delivery-bot`, and `--delivery-thread`.

## Options

| Flag | Description |
|------|-------------|
| `-s, --system <prompt>` | Override the system prompt |
| `-P, --provider <id>` | Provider id (default: `ab-code`) |
| `-m, --model <id>` | Model id (default: `anthropic/claude-sonnet-5.5`) |
| `-k, --key <api-key>` | API key for this run, also saved as the provider's key |
| `-p, --plan` | Run in plan mode (default is act mode in the TUI and yolo mode for one-shot runs) |
| `-i, --tui` | Interactive TUI multi-turn mode |
| `-t, --timeout <seconds>` | Optional run timeout in seconds |
| `-c, --cwd <path>` | Working directory for tools |
| `--config <path>` | Configuration directory (used for CLI home resolution) |
| `--hooks-dir <path>` | Additional hooks directory hint for runtime hook injection |
| `--acp` | ACP (Agent Client Protocol) mode |
| `--thinking [none\|low\|medium\|high\|xhigh]` | Model thinking level when supported. Defaults to `medium` when the flag is provided without a level. Without the flag, the CLI uses the level you last chose with `/model`, or the provider default. |
| `--compaction <agentic\|basic\|off>` | Context compaction mode. Defaults to `agentic`; use `basic` for local truncation or `off` to disable. |
| `--retries <count>` | Maximum consecutive mistakes (retries) before halting (default: `3`) |
| `--json` | Output NDJSON instead of styled text |
| `--data-dir <path>` | Use isolated local state at `<path>` instead of `~/.ab-code/data` (enables sandbox mode automatically) |
| `--auto-approve [true\|false]` | Set tool auto-approval for all tools. `false` also keeps one-shot runs in act mode instead of yolo |
| `--kanban` | Run the external `kanban` app |
| `-y, --yolo` | Skip tool approval prompts, enable `submit_and_exit`, and disable spawn/team tools by default |
| `-z, --zen` | Dispatch the task to the background hub and exit the CLI immediately |
| `--team-name <name>` | Override the runtime team state name. Ignored in yolo mode, so pass `--act` with it on one-shot runs |
| `-h, --help` | Show help and exit |
| `-v, --verbose` | Show verbose runtime diagnostics |
| `-V, --version` | Show version and exit |

`--json` is non-interactive and requires either a prompt argument or piped stdin. `--key` takes precedence over environment variables.

## Top-level commands

- `ab-code config` - Open the interactive config view
- `ab-code history|h [options]` - List session history or manage saved sessions
- `ab-code local` - Download, load, and switch to models that run on this machine with Ollama or LM Studio
- `ab-code version` - Show CLI version
- `ab-code update [options]` - Check for CLI and kanban updates
- `ab-code auth <provider>` - Authenticate or seed provider credentials
- `ab-code connect <adapter>` - Run a chat connector bridge (`telegram`, `gchat`, `whatsapp`)
- `ab-code connect --stop [adapter]` - Stop connector bridge processes and their sessions
- `ab-code schedule <command>` - Create and manage scheduled runs
- `ab-code doctor` - Inspect local CLI health and stale processes
- `ab-code doctor fix` - Kill stale local RPC listeners and old CLI processes
- `ab-code doctor log` - Open the CLI runtime log file (`CLINE_LOG_PATH` when set)
- `ab-code hook` - Handle a hook payload from stdin
- `ab-code hub` - Manage the local hub daemon
- `ab-code kanban` - Run the external `kanban` app, installing it first when needed

Compiled CLI binaries embed the plugin bootstrap, SDK modules, and dashboard
assets. They can start the Hub, load SDK plugins, and serve the dashboard without
a separate Node/Bun installation or adjacent runtime files. Resources are read directly from the binary’s read-only Bun filesystem; no
runtime cache is extracted. `--plugin-sandbox` is an internal subprocess dispatch
flag, not a user command.

## Hub dashboard

Run `ab-code hub` to list hub subcommands. To start the browser dashboard:

```sh
ab-code hub dashboard
```

The dashboard opens in your default browser and stays running until you press Ctrl+C. Use `--no-open` to print the URL without opening a browser, or `--port` to change the dashboard's HTTP/WebSocket port (default: `8787`):

```sh
ab-code hub dashboard --port 9090 --no-open
ab-code hub dashboard --help
```

Dashboard options also include `--cwd`, `--config`, `--data-dir`, `--host`, `--public-url`, and `--room-secret`. For LAN or tunnel access, see the [AB Code Hub configuration and security guidance](../ab-code-hub/README.md). The old `ab-code dashboard` invocation remains a hidden compatibility alias; use `ab-code hub dashboard` in new scripts.

## Zen mode

`--zen` (alias `-z`) runs a task in the background hub daemon and exits the CLI immediately. It is intended for long-running tasks you want to fire off and walk away from.

```sh
ab-code --zen "Refactor the authentication module and add unit tests"
```

Behavior:

- The CLI starts (or reuses) the local hub daemon, submits the task, then exits. It does not stream output or stay attached to the session.
- Because there is no human in the loop once the CLI exits, zen sessions run with full tool auto-approval (same semantics as `--yolo`). `spawn`/`team` tools are disabled by default for safety, consistent with yolo-mode defaults.
- If the AB Code menubar app is running, it subscribes to hub `ui.notify` events and will surface a system notification when the task completes.
- If the menubar app is not running, there is no live UI for the task. Use `ab-code history` later to find the session and inspect the result.
- `--zen` is incompatible with `--data-dir` (the implicit sandbox requires a local backend that exits with the CLI) and with `--tui` (there is no terminal UI to render into).

## Tool approval

Tool calls are auto-approved by default, and one-shot runs (`ab-code "..."` or piped stdin) use yolo mode. Use `--auto-approve false` to run in act mode and require review before tool execution.

```sh
ab-code --auto-approve false "Inspect and modify this repository"
```

When approval is required, the CLI prompts in TTY mode:

```text
Approve tool "<tool_name>" with input <preview>? [y/N]
```

- Enter `y` or `yes` to approve.
- Enter anything else (or press Enter) to reject.
- If stdin/stdout is not a TTY, required-approval calls are denied in terminal mode.

Desktop-integrated approval mode is also supported via env wiring (`CLINE_TOOL_APPROVAL_MODE=desktop` and `CLINE_TOOL_APPROVAL_DIR=<path>`). In desktop mode, CLI writes a request JSON file and waits for a matching decision JSON file.

## Environment variables

- `ANTHROPIC_API_KEY` - API key for Anthropic
- `CLINE_API_KEY` - API key for AB Code (when using `-P ab-code`)
- `OPENAI_API_KEY` - API key for OpenAI (when using `-P openai`)
- `OPENROUTER_API_KEY` - API key for OpenRouter (when using `-P openrouter`)
- `AI_GATEWAY_API_KEY` - API key for Vercel AI Gateway (when using `-P vercel-ai-gateway`)
- `V0_API_KEY` - API key for v0 (when using `-P v0`)
- `CLINE_DATA_DIR` - Base data directory for sessions/settings/teams/hooks
- `CLINE_TRUST_WORKSPACE` - Set to `1` to run in a folder that is not on the trusted list. Needed for non-interactive runs (CI, scripts) in such a folder, which are refused otherwise
- `CLINE_SANDBOX` - Set to `1` to force sandbox mode
- `CLINE_SANDBOX_DATA_DIR` - Override sandbox state directory
- `CLINE_TEAM_DATA_DIR` - Override team persistence directory
- `CLINE_BUILD_ENV` - Runtime build mode for SDK-owned subprocess launches
- `CLINE_DEBUG_HOST` - Host for development inspector listeners (default `127.0.0.1`)
- `CLINE_DEBUG_PORT_BASE` - Base inspector port for development child processes
- `CLINE_TOOL_APPROVAL_MODE` - Approval mode (`desktop` uses file IPC; unset uses terminal prompt)
- `CLINE_TOOL_APPROVAL_DIR` - Directory for desktop approval request/decision files
- `CLINE_LOG_ENABLED` - Set to `0`/`false` to disable runtime file logging
- `CLINE_LOG_LEVEL` - Runtime log level (`trace|debug|info|warn|error|fatal|silent`, default `info`)
- `CLINE_LOG_PATH` - Runtime log file path (default `<CLINE_DATA_DIR>/logs/ab-code.log`)
- `CLINE_LOG_NAME` - Logger name embedded in runtime log records
- `CLINE_DEBUG` - Set to `1`/`true` to print wrapper diagnostics (e.g. the CA bundle summary)
- `CLINE_CLOUD_SESSIONS` - Set to `1`/`true` to enable the experimental Local/Cloud toggle (`Ctrl+O`) for running tasks in AB Code Cloud sandboxes

`--key` takes precedence over environment variables.

## Certificate trust

The CLI automatically trusts your operating system's certificate store, so it
works behind corporate TLS-inspecting proxies and with self-signed/internal
endpoints without any setup. On launch the `ab-code` wrapper harvests the OS trust
anchors and writes them to `~/.ab-code/cli-node-extra-ca-certs.pem`, then points
the runtime's `NODE_EXTRA_CA_CERTS` at that bundle. The file is regenerated when
it changes and is safe to delete (it is rebuilt on the next run).

If you set `NODE_EXTRA_CA_CERTS` yourself, your certificates are **merged** into
that bundle alongside the system store rather than replacing it. Run with
`CLINE_DEBUG=1` to see how many OS and user CAs were loaded and where the bundle
was written.

## Contributing

See [DEVELOPMENT.md](./DEVELOPMENT.md) for local development setup, monorepo structure, and TUI architecture. See [DISTRIBUTION.md](./DISTRIBUTION.md) for how the CLI is packaged and distributed.

## License

[Apache 2.0 © AB Code Bot Inc.](https://github.com/ab-code/ab-code/blob/main/LICENSE)
