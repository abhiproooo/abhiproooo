#!/usr/bin/env bash
# Pin OpenCode's background service to the stable defaults that this fork of
# Mobile Agent expects:
#
#   URL:      http://127.0.0.1:4096
#   Username: opencode
#   Password: neutral
#
# Run this inside Termux (or the Ubuntu proot you start OpenCode from) after
# installing or upgrading OpenCode. The port and password are written to
# ~/.config/opencode/service.json, so they survive restarts.
set -euo pipefail

PORT="${OPENCODE_PORT:-4096}"
PASSWORD="${OPENCODE_SERVICE_PASSWORD:-neutral}"

command -v opencode >/dev/null 2>&1 || {
  echo "opencode is not installed or not on PATH." >&2
  exit 1
}

opencode service set port "$PORT"
opencode service set password "$PASSWORD"
opencode service restart
opencode service status

echo ""
echo "OpenCode is pinned to http://127.0.0.1:${PORT} (password: ${PASSWORD})."
echo "In Mobile Agent: Settings -> Harnesses -> OpenCode -> Connect."
