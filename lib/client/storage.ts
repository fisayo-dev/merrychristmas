import { isAvatar, type AvatarId } from "../letter";

export type Profile = { name: string; avatar: AvatarId };

const PROFILE_KEY = "profile";
const SENT_KEY = "sent-letters";

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null");
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked. Sending still works without it.
  }
}

export function loadProfile(): Profile | null {
  const value = read(PROFILE_KEY) as Partial<Profile> | null;
  return typeof value?.name === "string" && value.name && isAvatar(value.avatar)
    ? { name: value.name, avatar: value.avatar }
    : null;
}

export const saveProfile = (profile: Profile) => write(PROFILE_KEY, profile);

function loadSent(): Record<string, string> {
  const value = read(SENT_KEY);
  return value && typeof value === "object" ? (value as Record<string, string>) : {};
}

/** Remembered only in this browser, so only the sender sees who it's for. */
export const rememberSent = (id: string, to: string) =>
  write(SENT_KEY, { ...loadSent(), [id]: to });

export function recipientOf(id: string): string | null {
  const name = loadSent()[id];
  return typeof name === "string" ? name : null;
}
