"use client";

import Link from "next/link";
import { useId, useLayoutEffect, useState, type FormEvent } from "react";
import { chime, sparkle, stampSound } from "@/lib/client/audio";
import { loadProfile, rememberSent, saveProfile } from "@/lib/client/storage";
import { normalisePasscode, sealLetter } from "@/lib/crypto";
import { AVATARS, LIMITS, type AvatarId } from "@/lib/letter";
import { suggestPasscode } from "@/lib/passcode";
import { Avatar, avatarName } from "./avatar";
import { Envelope } from "./envelope";
import { useBrowserValue } from "./hooks";

type Step = "you" | "letter" | "seal" | "sent";

export function WriteLetter() {
  const ready = useBrowserValue(() => true, false);
  return ready ? <Desk /> : <div className="min-h-[28rem]" />;
}

function Desk() {
  const [saved] = useState(loadProfile);
  const [step, setStep] = useState<Step>(saved ? "letter" : "you");
  const [name, setName] = useState(saved?.name ?? "");
  const [avatar, setAvatar] = useState<AvatarId>(saved?.avatar ?? "snowman");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [passcode, setPasscode] = useState("");
  const [link, setLink] = useState("");

  // Next.js keeps this page alive after leaving. Drafts may stay; secrets don't.
  useLayoutEffect(
    () => () => {
      setPasscode("");
      setLink("");
      setStep((current) => (current === "seal" || current === "sent" ? "letter" : current));
    },
    [],
  );

  if (step === "you") {
    return (
      <AboutYou
        name={name}
        avatar={avatar}
        onName={setName}
        onAvatar={setAvatar}
        onDone={() => {
          const trimmed = name.trim();
          setName(trimmed);
          saveProfile({ name: trimmed, avatar });
          setStep("letter");
        }}
      />
    );
  }

  if (step === "letter") {
    return (
      <form
        className="rise"
        onSubmit={(event) => {
          event.preventDefault();
          if (to.trim() && message.trim()) setStep("seal");
        }}
      >
        <label className="flex items-baseline gap-3">
          <span className="font-display text-4xl text-ruby">Dear</span>
          <input
            className="field font-display !text-2xl"
            value={to}
            onChange={(event) => setTo(event.target.value)}
            maxLength={LIMITS.name}
            placeholder="their name"
            autoComplete="off"
            required
          />
        </label>
        <textarea
          aria-label="Your message"
          className="ruled mt-6 block h-64 w-full resize-none overflow-y-scroll pr-2 text-lg !leading-8 focus:outline-none"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          maxLength={LIMITS.message}
          placeholder="Write from the heart…"
          required
        />
        {message.length > LIMITS.message - 200 && (
          <p className="mt-2 text-right text-sm text-bark">{LIMITS.message - message.length} left</p>
        )}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-5">
          <button
            type="button"
            onClick={() => setStep("you")}
            aria-label={`Signed ${name}. Change your name or picture`}
            className="flex min-w-0 items-center gap-3 text-left"
          >
            <Avatar id={avatar} className="size-14 shrink-0 transition-transform hover:-rotate-6" />
            <span className="min-w-0">
              With love,
              <span className="block truncate font-script text-4xl leading-tight text-wine">{name}</span>
            </span>
          </button>
          <button className="btn">Fold it up</button>
        </div>
      </form>
    );
  }

  if (step === "seal") {
    return (
      <Seal
        to={to.trim()}
        passcode={passcode}
        onPasscode={setPasscode}
        onBack={() => setStep("letter")}
        onSeal={async () => {
          const sealed = await sealLetter(
            { to: to.trim(), from: name.trim(), avatar, message: message.trim() },
            passcode,
          );
          const response = await fetch("/api/letters", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(sealed),
          });
          if (!response.ok) return response.status;
          const { id } = (await response.json()) as { id: string };
          rememberSent(id, to.trim());
          setLink(`${window.location.origin}/l/${id}`);
          setStep("sent");
          stampSound();
          sparkle();
          return null;
        }}
      />
    );
  }

  return (
    <Sent
      to={to.trim()}
      link={link}
      passcode={normalisePasscode(passcode)}
      onAgain={() => {
        setTo("");
        setMessage("");
        setPasscode("");
        setLink("");
        setStep("letter");
      }}
    />
  );
}

function AboutYou({
  name,
  avatar,
  onName,
  onAvatar,
  onDone,
}: {
  name: string;
  avatar: AvatarId;
  onName: (name: string) => void;
  onAvatar: (avatar: AvatarId) => void;
  onDone: () => void;
}) {
  const group = useId();
  return (
    <form
      className="rise"
      onSubmit={(event) => {
        event.preventDefault();
        if (name.trim()) onDone();
      }}
    >
      <label className="block">
        <span className="block text-center font-display text-4xl text-ruby">Who’s writing?</span>
        <input
          className="field mt-6 text-center"
          value={name}
          onChange={(event) => onName(event.target.value)}
          maxLength={LIMITS.name}
          placeholder="Your name"
          autoComplete="given-name"
          required
        />
      </label>
      <fieldset className="mt-8">
        <legend className="sr-only">Choose your picture</legend>
        <div className="grid grid-cols-4 gap-3 sm:gap-5">
          {AVATARS.map((id, index) => (
            <label key={id}>
              <input
                type="radio"
                name={group}
                value={id}
                checked={avatar === id}
                onChange={() => {
                  onAvatar(id);
                  chime(index);
                }}
                aria-label={avatarName(id)}
                className="peer sr-only"
              />
              <Avatar
                id={id}
                className="w-full ring-gold ring-offset-4 ring-offset-paper transition duration-200 hover:-translate-y-1 hover:rotate-3 peer-checked:scale-105 peer-checked:ring-2 peer-focus-visible:outline-3 peer-focus-visible:outline-wine"
              />
            </label>
          ))}
        </div>
      </fieldset>
      <button className="btn mt-10 w-full">Pick up the pen</button>
    </form>
  );
}

const SEND_ERRORS: Record<number, string> = {
  403: "We couldn’t check that request. Try another browser.",
  429: "That’s a lot of letters! Try again in ten minutes.",
};

function Seal({
  to,
  passcode,
  onPasscode,
  onBack,
  onSeal,
}: {
  to: string;
  passcode: string;
  onPasscode: (passcode: string) => void;
  onBack: () => void;
  onSeal: () => Promise<number | null>;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const hint = useId();

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (normalisePasscode(passcode).length < LIMITS.passcodeMin) {
      setError(`Use at least ${LIMITS.passcodeMin} characters.`);
      return;
    }
    setBusy(true);
    setError("");
    try {
      const status = await onSeal();
      if (status !== null) {
        setError(SEND_ERRORS[status] ?? "It didn’t send. Your letter is safe here, so try again.");
      }
    } catch {
      setError("It didn’t send. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="rise mx-auto max-w-md" onSubmit={submit}>
      <Envelope name={to} />
      <div className="mt-8 grid justify-center ">
        <label className="grid justify-center text-center">
          <span className="font-display text-2xl text-ruby">Choose a passcode</span>
          <input
            className="text-center field mt-3"
            value={passcode}
            onChange={(event) => onPasscode(event.target.value)}
            maxLength={LIMITS.passcodeMax}
            placeholder="holly-sleigh-42"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            aria-describedby={hint}
            required
          />
        </label>
        <button
          // type="button"
          className="link mt-3"
          onClick={() => {
            onPasscode(suggestPasscode());
            chime(3);
          }}
        >
          Suggest one
        </button>
        <p role="alert" className="mt-2 text-wine empty:hidden">{error}</p>
        <div className="mt-6 flex gap-3">
          <button type="button" className="btn btn-quiet" onClick={onBack} disabled={busy}>
            Back
          </button>
          <button className="btn flex-1" disabled={busy}>
            {busy ? "Sealing…" : "Seal and send"}
          </button>
        </div>
      </div>
    </form>
  );
}

function CopyButton({ text, label, className }: { text: string; label: string; className: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      className={className}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          chime(5);
          setTimeout(() => setCopied(false), 1800);
        } catch {
          window.prompt("Copy this:", text);
        }
      }}
    >
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}

function Sent({
  to,
  link,
  passcode,
  onAgain,
}: {
  to: string;
  link: string;
  passcode: string;
  onAgain: () => void;
}) {
  const invite = "I wrote you a Christmas letter. I’ll send you the passcode separately.";
  return (
    <section className="rise mx-auto max-w-md">
      <Envelope name={to}>
        <svg viewBox="0 0 90 90" className="stamp absolute right-[5%] top-[7%] w-[21%]" aria-hidden>
          <g fill="none" stroke="#f3cf86" strokeWidth="3">
            <circle cx="45" cy="45" r="40" />
            <circle cx="45" cy="45" r="32" strokeWidth="1.5" />
          </g>
          <path d="M45 20l8 13h-5l8 12h-6l9 13H49v9h-8v-9H31l9-13h-6l8-12h-5z" fill="#f3cf86" />
        </svg>
      </Envelope>
      <div className="mt-8">
        <h1 className="text-center font-display text-3xl text-ruby">Sealed. Now send it.</h1>
        <p className="mt-4 truncate rounded-full bg-[#f8e9cc] px-5 py-2.5 text-sm" data-testid="link">{link}</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <CopyButton text={link} label="Copy link" className="btn" />
          <a
            className="btn btn-fir"
            href={`https://wa.me/?text=${encodeURIComponent(`${invite} ${link}`)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp
          </a>
          {"share" in navigator && (
            <button
              type="button"
              className="btn btn-quiet col-span-2"
              onClick={() => navigator.share({ text: invite, url: link }).catch(() => {})}
            >
              More ways to share
            </button>
          )}
        </div>
        <p className="mt-8 text-center text-sm text-bark">seend the passcode directly</p>
        <div className="gift-tag mt-3">
          <div className="gift-tag-face flex min-h-20 items-center justify-between gap-3 py-3 pl-16 pr-4">
            <strong
              className="min-w-0 text-xl font-medium tracking-wide text-wine [overflow-wrap:anywhere]"
              data-testid="passcode"
            >
              {passcode}
            </strong>
            <CopyButton text={passcode} label="Copy" className="link min-h-11 shrink-0 px-2" />
          </div>
        </div>
      </div>
      <div className="mt-6 flex justify-center gap-7">
        <button type="button" className="link min-h-11" onClick={onAgain}>
          Write another
        </button>
        <Link href="/" className="link inline-flex min-h-11 items-center">
          Home
        </Link>
      </div>
    </section>
  );
}
