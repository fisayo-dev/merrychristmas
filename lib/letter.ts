export const AVATARS = [
  "santa",
  "snowman",
  "reindeer",
  "elf",
  "gingerbread",
  "penguin",
  "bear",
  "angel",
] as const;

export type AvatarId = (typeof AVATARS)[number];

export type Letter = {
  to: string;
  from: string;
  avatar: AvatarId;
  message: string;
};

export type SealedLetter = {
  salt: string;
  iv: string;
  ciphertext: string;
  /** Proves knowledge of the passcode without revealing it or the letter key. */
  proof: string;
};

export type OpenResult = Pick<SealedLetter, "iv" | "ciphertext">;

export const LIMITS = {
  name: 40,
  message: 2000,
  passcodeMin: 6,
  passcodeMax: 64,
  ciphertext: 24_000,
} as const;

const B64URL = /^[A-Za-z0-9_-]+$/;

const isToken = (value: unknown, min: number, max = min): value is string =>
  typeof value === "string" &&
  value.length >= min &&
  value.length <= max &&
  B64URL.test(value);

/** 32 bytes, base64url. */
export const isProof = (value: unknown): value is string => isToken(value, 43);

/** 16 random bytes, base64url. */
export const isLetterId = (value: unknown): value is string => isToken(value, 22);

export function parseSealedLetter(value: unknown): SealedLetter | null {
  if (typeof value !== "object" || value === null) return null;
  const { salt, iv, ciphertext, proof } = value as Record<string, unknown>;
  if (
    !isToken(salt, 22) ||
    !isToken(iv, 16) ||
    !isToken(ciphertext, 24, LIMITS.ciphertext) ||
    !isToken(proof, 43)
  ) {
    return null;
  }
  return { salt, iv, ciphertext, proof };
}

export const isAvatar = (value: unknown): value is AvatarId =>
  AVATARS.includes(value as AvatarId);
