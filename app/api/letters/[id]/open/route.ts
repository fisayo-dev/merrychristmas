import { isLetterId, isProof } from "@/lib/letter";
import { guard, readJson, reply } from "@/lib/server/api";
import { getDb } from "@/lib/server/db";
import { openLetter } from "@/lib/server/letters";

const protect = guard(30);

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/letters/[id]/open">,
) {
  const denied = await protect(request);
  if (denied) return denied;

  const { id } = await params;
  const body = (await readJson(request)) as { proof?: unknown } | null;
  const proof = body?.proof;
  if (!isLetterId(id) || !isProof(proof)) return reply({ error: "invalid" }, 400);

  const outcome = await openLetter(getDb(), id, proof);
  switch (outcome.status) {
    case "opened":
      return reply(outcome.letter);
    case "missing":
      return reply({ error: "missing" }, 404);
    case "wrong":
      return reply({ error: "wrong", triesLeft: outcome.triesLeft }, 401);
    case "locked": {
      const seconds = Math.max(
        1,
        Math.ceil((outcome.until.getTime() - Date.now()) / 1000),
      );
      return reply({ error: "locked", minutes: Math.ceil(seconds / 60) }, 423, {
        "Retry-After": String(seconds),
      });
    }
  }
}
