"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Art } from "./art";
import { Bells } from "./bells";
import { Boughs } from "./boughs";
import { Countdown } from "./countdown";
import { Snowmen } from "./snowmen";

/** The front of the card. It stays put while the writing popup opens over it. */
export function Scene({ children }: { children: ReactNode }) {
  const writing = useSelectedLayoutSegment() === "write";
  const invite = useRef<HTMLAnchorElement>(null);
  const wasWriting = useRef(writing);

  useEffect(() => {
    if (wasWriting.current && !writing) invite.current?.focus({ preventScroll: true });
    wasWriting.current = writing;
  }, [writing]);

  return (
    <>
      <main
        inert={writing}
        className="relative flex min-h-dvh flex-col items-center overflow-hidden px-5"
      >
        <Bells className="!absolute left-[3%] top-[clamp(3rem,7vw,6.5rem)] w-[clamp(140px,25vw,370px)]" />
        <Boughs />
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center pb-6 pt-[clamp(15.5rem,30vh,20rem)] text-center lg:pt-[clamp(8rem,19vh,13rem)]">
          <h1>
            <span className="block font-script text-[clamp(2.6rem,min(5.2vw,8.5vh),4.6rem)] leading-none text-bronze">
              Wish someone a
            </span>{" "}
            <span className="mt-1 block font-display text-[clamp(4.2rem,min(11.5vw,18.5vh),10rem)] leading-[0.86] text-ruby">
              <span className="block text-[0.8em]">Merry</span> Christmas
            </span>
          </h1>
          <Countdown />
          <Link ref={invite} href="/write" scroll={false} className="btn mt-6 !min-h-14 !px-10 text-lg">
            Write a letter
          </Link>
        </div>
        <Art name="snowy" className="absolute bottom-0 right-0 w-[clamp(190px,min(33vw,50vh),500px)]" />
        <div className="relative z-10 -ml-[30%] w-[min(56vw,15rem)] lg:absolute lg:bottom-0 lg:left-[5%] lg:ml-0 lg:w-[clamp(200px,20vw,300px)]">
          <Snowmen />
        </div>
      </main>
      {children}
    </>
  );
}
