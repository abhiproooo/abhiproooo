# Changes in this fork

This fork is based on upstream Mobile Agent `v2.2.3`. The only goal is to make
the app connect to the OpenCode server running inside Termux on the same phone,
and to build an installable APK without an Expo account. Every other app
feature is unchanged.

## Connection defaults

`src/components/settings/opencode-connection-form.tsx`

- Server URL default: `http://127.0.0.1:49374` (was `http://127.0.0.1:4096`).
- Password default: `neutral` (was empty).
- Username stays `opencode`.
- The form opens on the manual **Server address** tab instead of the QR tab, so
  the pre-filled values are visible first.
- The URL placeholder now shows the same address.

`49374` is OpenCode's own default port for its `latest` channel, so even a
fresh Termux install listens on the address the app expects.

## Saved connection migration

`src/modules/harnesses/opencode-storage.ts`
`src/modules/harnesses/opencode.ts`

- SecureStore moved from `opencode_harness_connection_v1` to
  `opencode_harness_connection_v2`.
- On first launch, a saved **hosted** connection (for example the old
  "limits hit" server) is dropped, so it cannot override the Termux defaults.
- Saved localhost and LAN/private-address connections are migrated to the new
  key and keep working.
- `isPrivateAddress` is now exported so the storage layer can reuse the same
  check as the connection layer.
- The password is still stored only in SecureStore, never in the app database
  or logs.

## Termux setup script

`scripts/termux-opencode-setup.sh` (new)

Writes the port and password to `~/.config/opencode/service.json`:

```
URL:      http://127.0.0.1:49374
Username: opencode
Password: neutral
```

The script refuses to run while an OpenCode service is active, because
`opencode service set` stops the service first and that would interrupt a live
session.

### After wiping Termux

A fresh Termux install generates a new random OpenCode password. The app cannot
read Termux's private files or bypass auth, so after a wipe either:

1. Run `scripts/termux-opencode-setup.sh` once, or
2. Use **Scan QR code** with `opencode pair`.

The server URL stays `http://127.0.0.1:49374`; only the password needs
restoring. The in-app defaults are just pre-filled values — after a successful
connect, the connection is saved and reused on later launches.

## App identity

`app.json`

- App name: **Harness**.
- Version: `2.2.4`; Android `versionCode`: `3`.
- Android package: `com.abhiproooo.mobileagent` (was
  `com.tecnicalbot.mobileagent`). This lets the locally signed APK install
  alongside the official Mobile Agent app instead of replacing it and deleting
  its chats.
- Expo updates disabled (`"enabled": false`), so an upstream OTA bundle cannot
  overwrite this build.

`src/components/ui/app-sidebar.tsx`

- Sidebar title shows **Harness**.

## Updates and links

`src/modules/updates/github-release.ts`

- The in-app update check reads releases from
  `abhiproooo/abhiproooo` instead of the upstream repository.

`src/providers/app-state/constants.ts`

- The agent's issue/feature-request link points at this fork.

`package.json`

- Version `2.2.4` and repository URL
  `https://github.com/abhiproooo/abhiproooo`.

## Android APK workflow

`.github/workflows/android.yml`

Replaced the EAS-hosted build with a local Gradle build that needs no Expo
account or `EXPO_TOKEN`:

1. Read the version from `package.json` and compare it with the latest `v*` tag.
2. Install pnpm `10.29.2`, Node.js 22, and Java 17.
3. Run `expo prebuild --platform android --no-install`.
4. Write `android/local.properties` from the runner's preinstalled Android SDK.
5. Run `./gradlew :app:assembleRelease` for `arm64-v8a` only.
6. Upload the APK as a workflow artifact.
7. Publish it to a GitHub release tagged `v<version>` using the built-in
   `GITHUB_TOKEN`.

The release APK uses the standard Expo template debug keystore, which is enough
for sideloading but is not a Play Store signing key.

## OpenCode session ids

`src/modules/harnesses/opencode-transfer.ts`

Chats were imported into sessions with ids generated on the device
(`ses_mobile_…`). OpenCode derives the provider's free-tier identity from the
session id's machine prefix, so those sessions failed with "Free usage limit
reached" even when the Termux server was signed in and working.

- `importConversation` now creates a session first so OpenCode assigns the id,
  deletes it, then imports the transcript into that same server-issued id.
- The import retries once if the reserved id is still in use.
- `isFabricatedOpenCodeSessionID` flags old `ses_mobile_…` links.

`src/providers/harness-state.tsx`

- Attaching a chat skips reuse of a linked `ses_mobile_…` session, so old chats
  are re-imported with a valid server id instead of hitting the free limit.

## Documentation

`README.md`

- Added a "Termux OpenCode server" section with the connection values, the
  setup script, the post-wipe password behavior, and the side-by-side install
  note.

`.release-notes.md`

- Release body for `v2.2.4` describing the Termux connection and this fork's
  packaging.

## Unchanged

Everything else is the same as upstream `v2.2.3`, including the other harnesses
(ACP, Claude, Codex, Gemini CLI, Qwen, Kimi, Copilot, Goose, Cursor, Kiro,
Mistral Vibe), LAN and QR pairing, on-device models, MCP, skills, memory, chat
export/import, and the rest of the UI.
