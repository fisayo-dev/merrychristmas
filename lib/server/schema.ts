import { integer, pgTable, text, timestamp } from "drizzle-orm/pg-core";

export const letters = pgTable("letters", {
  id: text("id").primaryKey(),
  salt: text("salt").notNull(),
  /** The browser's ciphertext, encrypted again with the server key. */
  sealed: text("sealed").notNull(),
  passcodeCheck: text("passcode_check").notNull(),
  failedTries: integer("failed_tries").notNull().default(0),
  lockedUntil: timestamp("locked_until", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});
