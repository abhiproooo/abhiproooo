import * as SecureStore from "expo-secure-store";

import {
  isPrivateAddress,
  normalizeOpenCodeUrl,
  type OpenCodeConnection,
} from "./opencode";

// v2 deliberately does not reuse the v1 key. Older installs can have the
// hosted "limits hit" server saved in v1; that connection must not win over the
// Termux defaults this fork ships with. Local v1 connections are migrated.
const KEY = "opencode_harness_connection_v2";
const LEGACY_KEY = "opencode_harness_connection_v1";

export type SavedOpenCodeConnection = OpenCodeConnection & {
  sessionID?: string;
};

function decodeConnection(raw: string): SavedOpenCodeConnection | null {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!value || typeof value !== "object") return null;
  const connection = value as Record<string, unknown>;
  if (
    typeof connection.url !== "string" ||
    typeof connection.password !== "string" ||
    typeof connection.username !== "string" ||
    typeof connection.directory !== "string"
  )
    return null;
  try {
    return {
      url: normalizeOpenCodeUrl(connection.url, {
        allowInsecureLan: connection.allowInsecureLan === true,
      }),
      allowInsecureLan: connection.allowInsecureLan === true,
      password: connection.password,
      username: connection.username,
      directory: connection.directory,
      sessionID:
        typeof connection.sessionID === "string"
          ? connection.sessionID
          : undefined,
    };
  } catch {
    return null;
  }
}

function isLocalOrPrivate(url: string) {
  try {
    const host = new URL(url).hostname;
    return (
      host === "127.0.0.1" ||
      host === "[::1]" ||
      host === "::1" ||
      isPrivateAddress(host)
    );
  } catch {
    return false;
  }
}

// The connection password belongs in SecureStore, never the app database or logs.
export async function loadOpenCodeConnection(): Promise<SavedOpenCodeConnection | null> {
  const raw = await SecureStore.getItemAsync(KEY);
  if (raw) return decodeConnection(raw);

  const legacy = await SecureStore.getItemAsync(LEGACY_KEY);
  if (!legacy) return null;
  const migrated = decodeConnection(legacy);
  if (migrated && isLocalOrPrivate(migrated.url)) {
    await saveOpenCodeConnection(migrated);
    return migrated;
  }
  // Drop the old hosted connection (and any malformed value) so the first
  // launch of this fork falls through to the Termux defaults.
  await SecureStore.deleteItemAsync(LEGACY_KEY);
  return null;
}

export async function saveOpenCodeConnection(
  connection: SavedOpenCodeConnection,
) {
  await SecureStore.setItemAsync(KEY, JSON.stringify(connection));
}

export async function forgetOpenCodeConnection() {
  await Promise.all([
    SecureStore.deleteItemAsync(KEY),
    SecureStore.deleteItemAsync(LEGACY_KEY),
  ]);
}
