import "server-only";
import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import type { OpenResult } from "../letter";

/*
 * The server's own layer. A copy of the database is useless without
 * LETTER_SECRET: letters can't be read and passcodes can't be guessed offline.
 */
function serverKey(purpose: "wrap" | "check") {
  const secret = process.env.LETTER_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("LETTER_SECRET must be set to a random key of 32+ characters");
  }
  return Buffer.from(hkdfSync("sha256", secret, "", `letters:${purpose}:v1`, 32));
}

export function wrap(id: string, letter: OpenResult): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", serverKey("wrap"), iv);
  cipher.setAAD(Buffer.from(id));
  const body = Buffer.concat([
    cipher.update(`${letter.iv}.${letter.ciphertext}`, "utf8"),
    cipher.final(),
  ]);
  return Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64url");
}

export function unwrap(id: string, sealed: string): OpenResult {
  const data = Buffer.from(sealed, "base64url");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    serverKey("wrap"),
    data.subarray(0, 12),
    { authTagLength: 16 },
  );
  decipher.setAAD(Buffer.from(id));
  decipher.setAuthTag(data.subarray(12, 28));
  const plain = Buffer.concat([
    decipher.update(data.subarray(28)),
    decipher.final(),
  ]).toString("utf8");
  const [iv, ciphertext] = plain.split(".");
  return { iv, ciphertext };
}

export const passcodeCheck = (id: string, proof: string) =>
  createHmac("sha256", serverKey("check"))
    .update(`${id}.${proof}`)
    .digest("base64url");

export function checksMatch(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
