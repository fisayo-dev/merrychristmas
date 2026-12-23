import { parseSealedLetter } from "@/lib/letter";
import { guard, readJson, reply } from "@/lib/server/api";
import { getDb } from "@/lib/server/db";
import { createLetter } from "@/lib/server/letters";

const protect = guard(15);

export async function POST(request: Request) {
  const denied = await protect(request);
  if (denied) return denied;

  const letter = parseSealedLetter(await readJson(request));
  if (!letter) return reply({ error: "invalid" }, 400);

  return reply({ id: await createLetter(getDb(), letter) }, 201);
}
