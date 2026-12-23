import type { Letter, OpenResult, SealedLetter } from "./letter";

/*
 * Runs in the browser. The passcode is stretched once with PBKDF2, then split
 * with HKDF into two unrelated keys: one encrypts the letter and never leaves
 * the device, the other is sent to the server as proof of the passcode.
 */
const ITERATIONS = 600_000;
const VERSION = "letter-v1";

const utf8 = new TextEncoder();

export function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

/** Phones love to capitalise and add spaces, so neither counts. */
export const normalisePasscode = (passcode: string) =>
  passcode.normalize("NFKC").trim().toLowerCase();

async function deriveKeys(passcode: string, salt: Uint8Array<ArrayBuffer>) {
  const base = await crypto.subtle.importKey(
    "raw",
    utf8.encode(normalisePasscode(passcode)),
    "PBKDF2",
    false,
    ["deriveBits"],
  );
  const stretched = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
    base,
    256,
  );
  const master = await crypto.subtle.importKey("raw", stretched, "HKDF", false, [
    "deriveBits",
    "deriveKey",
  ]);
  const expand = (purpose: string) => ({
    name: "HKDF",
    hash: "SHA-256",
    salt: new Uint8Array(),
    info: utf8.encode(`${VERSION}:${purpose}`),
  });
  const [key, proof] = await Promise.all([
    crypto.subtle.deriveKey(
      expand("encrypt"),
      master,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"],
    ),
    crypto.subtle.deriveBits(expand("proof"), master, 256),
  ]);
  return { key, proof: toBase64Url(new Uint8Array(proof)) };
}

const cipher = (iv: Uint8Array<ArrayBuffer>) => ({
  name: "AES-GCM",
  iv,
  additionalData: utf8.encode(VERSION),
});

export async function sealLetter(
  letter: Letter,
  passcode: string,
): Promise<SealedLetter> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const { key, proof } = await deriveKeys(passcode, salt);
  const ciphertext = await crypto.subtle.encrypt(
    cipher(iv),
    key,
    utf8.encode(JSON.stringify(letter)),
  );
  return {
    salt: toBase64Url(salt),
    iv: toBase64Url(iv),
    ciphertext: toBase64Url(new Uint8Array(ciphertext)),
    proof,
  };
}

/** Derives the proof to send, plus a function that opens what comes back. */
export async function prepareToOpen(passcode: string, salt: string) {
  const { key, proof } = await deriveKeys(passcode, fromBase64Url(salt));
  return {
    proof,
    async decrypt({ iv, ciphertext }: OpenResult): Promise<Letter> {
      const plain = await crypto.subtle.decrypt(
        cipher(fromBase64Url(iv)),
        key,
        fromBase64Url(ciphertext),
      );
      return JSON.parse(new TextDecoder().decode(plain));
    },
  };
}
