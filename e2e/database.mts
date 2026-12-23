// A throwaway in-memory Postgres, so tests never touch the real database.
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";

const db = new PGlite();
await migrate(drizzle(db), { migrationsFolder: "./drizzle" });
const server = new PGLiteSocketServer({ db, port: 54329, host: "127.0.0.1", maxConnections: 20 });
await server.start();
console.log("Test database ready");
