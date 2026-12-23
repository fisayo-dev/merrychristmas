import "server-only";
import { randomBytes } from "node:crypto";
import { and, eq, isNull, lte, or, sql } from "drizzle-orm";
import type { OpenResult, SealedLetter } from "../letter";
import type { Database } from "./db";
import { letters } from "./schema";
import { checksMatch, passcodeCheck, unwrap, wrap } from "./vault";

export const MAX_TRIES = 5;
export const LOCK_MINUTES = 15;

export async function createLetter(db: Database, letter: SealedLetter) {
  const id = randomBytes(16).toString("base64url");
  await db.insert(letters).values({
    id,
    salt: letter.salt,
    sealed: wrap(id, letter),
    passcodeCheck: passcodeCheck(id, letter.proof),
  });
  return id;
}

export async function getSalt(db: Database, id: string) {
  const [row] = await db
    .select({ salt: letters.salt })
    .from(letters)
    .where(eq(letters.id, id));
  return row?.salt ?? null;
}

export type OpenOutcome =
  | { status: "opened"; letter: OpenResult }
  | { status: "missing" }
  | { status: "wrong"; triesLeft: number }
  | { status: "locked"; until: Date };

export async function openLetter(
  db: Database,
  id: string,
  proof: string,
  now = new Date(),
): Promise<OpenOutcome> {
  const lockUntil = new Date(now.getTime() + LOCK_MINUTES * 60_000);
  const isLastTry = sql`${letters.failedTries} + 1 >= ${MAX_TRIES}`;

  // Spend a try before checking the passcode. Doing it in one statement means
  // a burst of parallel guesses can't slip past the limit.
  const [row] = await db
    .update(letters)
    .set({
      failedTries: sql`case when ${isLastTry} then 0 else ${letters.failedTries} + 1 end`,
      lockedUntil: sql`case when ${isLastTry} then ${lockUntil.toISOString()}::timestamptz else null end`,
    })
    .where(
      and(
        eq(letters.id, id),
        or(isNull(letters.lockedUntil), lte(letters.lockedUntil, now)),
      ),
    )
    .returning();

  if (!row) {
    const [locked] = await db
      .select({ until: letters.lockedUntil })
      .from(letters)
      .where(eq(letters.id, id));
    if (!locked) return { status: "missing" };
    return { status: "locked", until: locked.until ?? lockUntil };
  }

  if (!checksMatch(row.passcodeCheck, passcodeCheck(id, proof))) {
    return row.lockedUntil
      ? { status: "locked", until: row.lockedUntil }
      : { status: "wrong", triesLeft: MAX_TRIES - row.failedTries };
  }

  await db
    .update(letters)
    .set({ failedTries: 0, lockedUntil: null })
    .where(eq(letters.id, id));
  return { status: "opened", letter: unwrap(id, row.sealed) };
}
