"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { crackSound, sparkle } from "@/lib/client/audio";
import { recipientOf } from "@/lib/client/storage";
import { prepareToOpen } from "@/lib/crypto";
import { LIMITS, type Letter, type OpenResult } from "@/lib/letter";
import { Envelope } from "./envelope";
import { useBrowserValue } from "./hooks";
import { LetterPaper } from "./letter-paper";

type Failure = { triesLeft?: number; minutes?: number };

const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

function explain(status: number, { triesLeft = 0, minutes = 15 }: Failure) {
  switch (status) {
    case 401:
      return `Incorrect passcode. ${count(triesLeft, "try", "tries")} left.`;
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
  const [error, setError] = useState("");
  const [shaking, setShaking] = useState(false);
  const [letter, setLetter] = useState<Letter | null>(null);
  const title = useId();
  const hint = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const visit = useRef(0);

  // Next.js keeps this page alive after leaving, so seal it again on the way out.
  useLayoutEffect(() => {
    const popup = dialog.current;
    return () => popup?.close();
  }, []);
  useLayoutEffect(
    () => () => {
      visit.current++;
      setPasscode("");
      setLetter(null);
      setStage("sealed");
      setError("");
      setShaking(false);
    },
    [],
  );

  /** Closing also abandons a passcode that is still being checked. */
  function dismiss() {
    visit.current++;
    dialog.current?.close();
    setPasscode("");
    setError("");
    setStage("sealed");
  }

  async function open(event: FormEvent) {
    event.preventDefault();
    if (stage !== "sealed") return;
    const current = visit.current;
    const fail = (text: string) => {
      if (visit.current !== current) return;
      setError(text);
      setShaking(true);
      setStage("sealed");
      input.current?.select();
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
      dialog.current?.close();
      crackSound();
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      await pause(calm ? 0 : 1900);
      if (visit.current !== current) return;
      sparkle();
      // The sheet leaving the envelope grows into the letter itself.
      if (calm || !document.startViewTransition) setLetter(opened);
      else document.startViewTransition(() => flushSync(() => setLetter(opened)));
    } catch {
      fail("Something went wrong. Check your connection and try again.");
    }
  }

  if (letter) {
    return (
      <div className="mx-auto max-w-2xl">
        <div
          ref={(node) => node?.focus({ preventScroll: true })}
          tabIndex={-1}
          className="unfold relative z-10 !outline-none"
        >
          <LetterPaper letter={letter} />
        </div>
        <div className="mt-10 flex justify-center">
          <Link href="/write" className="btn">Write one back</Link>
        </div>
      </div>
    );
  }

  const cracking = stage === "cracking";
  return (
    <div className="mx-auto max-w-md">
      <h1
        className={`mb-8 text-center font-display text-[clamp(2.2rem,6vw,3.25rem)] leading-tight text-ruby transition-opacity duration-300 ${cracking ? "opacity-0" : ""}`}
      >
        A letter is waiting
      </h1>
      <div className={cracking ? undefined : "transition-transform duration-300 hover:-translate-y-1.5 hover:-rotate-1"}>
        <Envelope name={recipient ?? "xxx"} open={cracking}>
          <button
            type="button"
            aria-label="Open the letter"
            aria-haspopup="dialog"
            className="absolute inset-0 rounded-md"
            disabled={cracking}
            onClick={() => dialog.current?.showModal()}
          />
        </Envelope>
      </div>
      <p className={`mt-9 text-center text-lg text-bark transition-opacity duration-300 ${cracking ? "opacity-0" : ""}`}>
        Tap the letter to open it
      </p>

      <dialog ref={dialog} aria-labelledby={title} onCancel={dismiss} className="passcode-dialog">
        <div
          className="flex min-h-full items-center justify-center px-4 py-16"
          onClick={(event) => event.target === event.currentTarget && dismiss()}
        >
          <div className={`w-full max-w-md ${shaking ? "nudge" : ""}`} onAnimationEnd={() => setShaking(false)}>
            <form className="paper px-9 pb-10 pt-14" onSubmit={open}>
              <label className="block">
                <span id={title} className="block text-center font-display text-3xl text-ruby">
                  What’s the passcode?
                </span>
                <input
                  ref={input}
                  className="field mt-6 text-center aria-invalid:border-ruby"
                  value={passcode}
                  onChange={(event) => {
                    setPasscode(event.target.value);
                    setError("");
                  }}
                  readOnly={stage !== "sealed"}
                  maxLength={LIMITS.passcodeMax}
                  autoComplete="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  aria-invalid={!!error}
                  aria-describedby={hint}
                  required
                />
              </label>
              <p id={hint} role="alert" className="mt-3 min-h-6 text-center text-wine">{error}</p>
              <button className="btn mt-4 w-full" disabled={stage !== "sealed"}>
                {stage === "sealed" ? "Break the seal" : "Opening…"}
              </button>
              <button
                type="button"
                aria-label="Close"
                onClick={dismiss}
                className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-wine transition-transform duration-300 hover:rotate-90"
              >
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              </button>
            </form>
          </div>
        </div>
      </dialog>
    </div>
  );
}
