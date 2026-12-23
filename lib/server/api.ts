import "server-only";
import arcjet, { detectBot, shield, slidingWindow } from "@arcjet/next";

const MAX_BODY = 32_000;

function createGuard(max: number) {
  const key = process.env.ARCJET_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("ARCJET_KEY is not set");
    }
    console.warn("ARCJET_KEY is not set: rate limits and bot checks are off");
    return null;
  }
  return arcjet({
    key,
    characteristics: ["ip.src"],
    rules: [
      shield({ mode: "LIVE" }),
      detectBot({ mode: "LIVE", allow: [] }),
      slidingWindow({ mode: "LIVE", interval: "10m", max }),
    ],
  });
}

/** Returns a response when the request should be turned away. */
export function guard(max: number) {
  let instance: ReturnType<typeof createGuard> | undefined;
  return async (request: Request): Promise<Response | null> => {
    if (instance === undefined) instance = createGuard(max);
    if (!instance) return null;
    const decision = await instance.protect(request);
    if (decision.isErrored()) {
      // Arcjet being down shouldn't stop letters; the passcode lock still holds.
      console.error("Arcjet error", decision.reason);
      return null;
    }
    if (!decision.isDenied()) return null;
    return decision.reason.isRateLimit()
      ? reply({ error: "busy" }, 429)
      : reply({ error: "blocked" }, 403);
  };
}

export const reply = (body: unknown, status = 200, headers?: HeadersInit) =>
  Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });

export async function readJson(request: Request): Promise<unknown> {
  // Requiring JSON makes browsers ask permission before cross-site posts.
  if (!request.headers.get("content-type")?.startsWith("application/json")) {
    return null;
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BODY) return null;
  const text = await request.text();
  if (text.length > MAX_BODY) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
