"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { crackSound, sparkle } from "@/lib/client/audio";
import { recipientOf } from "@/lib/client/storage";
import { prepareToOpen } from "@/lib/crypto";
import { LIMITS, type Letter, type OpenResult } from "@/lib/letter";
import { Envelope } from "./envelope";
import { useBrowserValue } from "./hooks";
import { LetterPaper } from "./letter-paper";
import { Fireplace } from "./scenery";

type Failure = { triesLeft?: number; minutes?: number };

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function explain(status: number, { triesLeft = 0, minutes = 15 }: Failure) {
  switch (status) {
    case 401:
      return `That’s not it. ${count(triesLeft, "try", "tries")} left.`;
    case 423:
      return `Too many tries. The seal is frozen for ${count(minutes, "minute", "minutes")}.`;
    case 429:
      return "Too many tries. Wait ten minutes and try again.";
    case 403:
      return "We couldn’t check that request. Try another browser.";
    default:
      return "Something went wrong. Please try again.";
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function OpenLetter({ id, salt }: { id: string; salt: string }) {
  const recipient = useBrowserValue(() => recipientOf(id), null);
  const [passcode, setPasscode] = useState("");
  const [stage, setStage] = useState<"sealed" | "checking" | "cracking">("sealed");
  const [error, setError] = useState({ text: "", count: 0 });
  const [letter, setLetter] = useState<Letter | null>(null);
  const hint = useId();
  const visit = useRef(0);

  // Next.js keeps this page alive after leaving, so seal it again on the way out.
  useLayoutEffect(
    () => () => {
      visit.current++;
      setPasscode("");
      setLetter(null);
      setStage("sealed");
      setError({ text: "", count: 0 });
    },
    [],
  );

  async function open(event: FormEvent) {
    event.preventDefault();
    if (stage !== "sealed") return;
    const current = visit.current;
    const fail = (text: string) => {
      if (visit.current !== current) return;
      setError((last) => ({ text, count: last.count + 1 }));
      setStage("sealed");
    };

    setStage("checking");
    try {
      const { proof, decrypt } = await prepareToOpen(passcode, salt);
      const response = await fetch(`/api/letters/${id}/open`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ proof }),
      });
      if (!response.ok) {
        return fail(explain(response.status, await response.json().catch(() => ({}))));
      }
      const opened = await decrypt((await response.json()) as OpenResult);
      if (visit.current !== current) return;
      setPasscode("");
      setStage("cracking");
      crackSound();
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      await pause(calm ? 0 : 1150);
      if (visit.current !== current) return;
      sparkle();
      setLetter(opened);
    } catch {
      fail("Something went wrong. Check your connection and try again.");
    }
  }

  if (letter) {
    return (
      <div className="mx-auto max-w-2xl">
        <div className="unfold relative z-10">
          <LetterPaper letter={letter} />
        </div>
        <Fireplace className="mx-auto -mt-3 w-full max-w-xl" />
        <div className="relative z-10 -mt-1 flex justify-center border-t-8 border-[#5b3626] pt-7">
          <Link href="/write" className="btn">Write one back</Link>
        </div>
      </div>
    );
  }

  return (
    <form className="mx-auto max-w-md" onSubmit={open}>
      <h1 className="mb-7 text-center font-display text-3xl">A letter is waiting</h1>
      <div key={error.count} className={error.count ? "nudge" : undefined}>
        <Envelope name={recipient ?? "xxx"} open={stage === "cracking"} />
      </div>
      <div className={`paper mt-7 px-6 py-7 transition-opacity ${stage === "cracking" ? "opacity-0" : ""}`}>
        <label className="block">
          <span className="font-display text-2xl text-berry">What’s the passcode?</span>
          <input
            className="field mt-3"
            value={passcode}
            onChange={(event) => setPasscode(event.target.value)}
            maxLength={LIMITS.passcodeMax}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={hint}
            required
          />
        </label>
        <p id={hint} role="alert" className="mt-3 min-h-6 text-berry">{error.text}</p>
        <button className="btn mt-3 w-full" disabled={stage !== "sealed"}>
          {stage === "sealed" ? "Break the seal" : "Opening…"}
        </button>
      </div>
    </form>
  );
}
