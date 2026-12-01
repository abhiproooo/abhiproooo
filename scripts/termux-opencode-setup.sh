#!/usr/bin/env bash
# Pin OpenCode's background service to the defaults that this fork of Mobile
# Agent expects:
#
#   URL:      http://127.0.0.1:49374
#   Username: opencode
#   Password: neutral
#
# Run this inside Termux (or the Ubuntu proot you start OpenCode from) after
# installing or upgrading OpenCode. The port and password are written to
# ~/.config/opencode/service.json and survive restarts.
#
# 49374 is OpenCode's own default port for the `latest` channel, so the app's
# URL still matches a fresh install even before this script runs.
set -euo pipefail

PORT="${OPENCODE_PORT:-49374}"
PASSWORD="${OPENCODE_SERVICE_PASSWORD:-neutral}"

command -v opencode >/dev/null 2>&1 || {
  echo "opencode is not installed or not on PATH." >&2
  exit 1
}

# `opencode service set` stops the running service before writing. Refuse to
# do that while a session is live so this script cannot interrupt your work.
STATUS="$(opencode service status 2>/dev/null || true)"
if printf '%s' "$STATUS" | grep -qE '^https?://'; then
  echo "OpenCode is currently running at ${STATUS}." >&2
  echo "Quit OpenCode first, then rerun this script. This avoids interrupting an active session." >&2
  exit 1
fi

opencode service set port "$PORT"
opencode service set password "$PASSWORD"

echo ""
echo "OpenCode is pinned to http://127.0.0.1:${PORT} (password: ${PASSWORD})."
echo "Start OpenCode as usual, then open Mobile Agent:"
echo "  Settings -> Harnesses -> OpenCode -> Connect."
