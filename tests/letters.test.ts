import { randomBytes } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { afterAll, beforeAll, expect, test } from "vitest";
import type { SealedLetter } from "@/lib/letter";
import { createLetter, getSalt, LOCK_MINUTES, MAX_TRIES, openLetter } from "@/lib/server/letters";
import * as schema from "@/lib/server/schema";

const client = new PGlite();
const db = drizzle(client, { schema });
const token = (bytes: number) => randomBytes(bytes).toString("base64url");
const makeLetter = (): SealedLetter => ({
  salt: token(16),
  iv: token(12),
  ciphertext: token(80),
  proof: token(32),
});

beforeAll(async () => {
  process.env.LETTER_SECRET = token(32);
  await migrate(db, { migrationsFolder: "./drizzle" });
});
afterAll(() => client.close());

test("stores a letter without the browser's ciphertext or proof", async () => {
  const letter = makeLetter();
  const id = await createLetter(db, letter);
  const stored = JSON.stringify(await db.select().from(schema.letters));
  expect(stored).not.toContain(letter.ciphertext);
  expect(stored).not.toContain(letter.proof);
  expect(await getSalt(db, id)).toBe(letter.salt);
  expect(await openLetter(db, id, letter.proof)).toEqual({
    status: "opened",
    letter: { iv: letter.iv, ciphertext: letter.ciphertext },
  });
});

test("unknown letters are missing", async () => {
  expect(await getSalt(db, token(16))).toBeNull();
  expect(await openLetter(db, token(16), token(32))).toEqual({ status: "missing" });
});

test("five wrong tries lock the letter for 15 minutes, then it opens again", async () => {
  const letter = makeLetter();
  const id = await createLetter(db, letter);
  const start = new Date("2026-12-24T10:00:00Z");
  const later = (minutes: number) => new Date(start.getTime() + minutes * 60_000);

  for (let left = MAX_TRIES - 1; left > 0; left--) {
    expect(await openLetter(db, id, token(32), start)).toEqual({ status: "wrong", triesLeft: left });
  }
  const locked = { status: "locked", until: later(LOCK_MINUTES) };
  expect(await openLetter(db, id, token(32), start)).toEqual(locked);
  expect(await openLetter(db, id, letter.proof, later(14))).toEqual(locked);
  expect((await openLetter(db, id, letter.proof, later(15))).status).toBe("opened");
});

test("the right passcode works on the last try and resets the count", async () => {
  const letter = makeLetter();
  const id = await createLetter(db, letter);
  for (let i = 1; i < MAX_TRIES; i++) await openLetter(db, id, token(32));
  expect((await openLetter(db, id, letter.proof)).status).toBe("opened");
  expect(await openLetter(db, id, token(32))).toEqual({ status: "wrong", triesLeft: MAX_TRIES - 1 });
});

test("a burst of guesses gets no more than five", async () => {
  const letter = makeLetter();
  const id = await createLetter(db, letter);
  const results = await Promise.all(
    Array.from({ length: 30 }, () => openLetter(db, id, token(32))),
  );
  expect(results.filter((result) => result.status === "wrong")).toHaveLength(MAX_TRIES - 1);
});
