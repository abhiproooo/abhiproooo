# Mobile Agent

Mobile Agent is an open-source AI agent built specifically for mobile devices that runs entirely on your phone.

## Demo

[![Mobile Agent demo](https://img.youtube.com/vi/_P_SQ0MW-aU/maxresdefault.jpg)](https://youtu.be/_P_SQ0MW-aU?si=klxA4b7RU3Y2j5iy)

## Features

- Connects with OpenCode, Antigravity, Claude, Codex, Gemini CLI, Qwen Code, Kimi Code, GitHub Copilot, Goose, Cursor, Kiro, and Mistral Vibe.
- Generate/Edit videos without any video generate model.
- On-device models that can run completely offline
- Runs completely on-device
- No external server required
- MCP support
- Skills system
- Persistent memory
- Multi-modal support
- Direct access to phone's internal storage
- Android permission-based access
- Community plugins
- Agent-built apps that install to your home screen (no store, no APK)
- Voice to text support.

## Installation

The application is distributed through GitHub Releases.

1. Download the latest APK from the Releases page.
2. Install the APK on your Android device.
3. Grant the required permissions.
4. Start using Mobile Agent.

## Connect a host harness

OpenCode runs directly. Antigravity, Claude, Codex, Gemini CLI, Qwen Code,
Kimi Code, GitHub Copilot, Goose, Cursor, Kiro, and Mistral Vibe run as
host-side ACP harnesses. On the computer that has one or more of those CLIs
installed, run the installer once:

```bash
curl -fsSL https://raw.githubusercontent.com/tecnicalbot/mobile-agent/main/tools/install.sh | sh
mabridge
```

The installer adds a portable Node.js when needed. `mabridge` starts every
installed bridge on your LAN and prints a five-minute pairing QR. In the app,
open **Settings → Harnesses** and scan the QR. One scan configures every
harness; the stable bridge token is created once and reused across restarts.
The bridges keep running in the foreground until you press Ctrl+C.

Use `mabridge --no-pair` to print the URLs and token instead, or see the
[ACP bridge guide](tools/acp-bridge/README.md) for every harness, flags, manual
setup, and security details. The
[Antigravity](tools/antigravity-bridge/README.md) and
[Claude](tools/claude-bridge/README.md) notes remain available for deeper
walkthroughs.

## Termux OpenCode server (default in this fork)

This fork ships with the OpenCode connection form pre-filled for an OpenCode
service running inside Termux on the same phone:

| Setting | Value |
| --- | --- |
| Server URL | `http://127.0.0.1:49374` |
| Username | `opencode` |
| Password | `neutral` |

Pin those values once inside Termux, then start OpenCode as usual:

```bash
./scripts/termux-opencode-setup.sh
```

The script writes the port and password to `~/.config/opencode/service.json`,
so the background service keeps listening on `127.0.0.1:49374` across restarts.
`49374` is already the default port for OpenCode's `latest` channel, so a fresh
Termux install uses the same address even before the script is run. After that,
open Mobile Agent → **Settings → Harnesses → OpenCode → Connect**. The
connection is saved, so later launches reconnect to the same Termux instance
automatically.

If you wipe Termux completely, OpenCode generates a new random service password
on the next start. The app cannot read Termux's private files or bypass that
password, so after a wipe run the setup script once (or use **Scan QR code**
with `opencode pair`). The server URL stays `127.0.0.1:49374`, so only the
password needs to be restored.

This fork is published as Android package `com.abhiproooo.mobileagent`, so it
installs alongside the official Mobile Agent app instead of replacing it. The
official app and its local chats are left untouched; the Termux build starts
with its own fresh settings.

## Contributing

Contributions are welcome. Feel free to open an issue for bug reports, feature requests, or submit a pull request if you'd like to contribute.

## License

This project is licensed under the MIT License.
