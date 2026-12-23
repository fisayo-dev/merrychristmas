"use client";

import { useState } from "react";
import { chime } from "@/lib/client/audio";

const COLOURS = ["#f0b95b", "#e2495c", "#7fc4a0", "#8cc7de"];
const COUNT = 14;

/** Decorative, so it stays out of the way of keyboards and screen readers. */
export function StringLights() {
  const [off, setOff] = useState<ReadonlySet<number>>(new Set());

  const toggle = (index: number) => {
    const next = new Set(off);
    if (!next.delete(index)) next.add(index);
    setOff(next);
    chime(index);
  };

  return (
    <div aria-hidden className="absolute inset-x-0 top-0 z-20 flex h-14 overflow-hidden">
      {Array.from({ length: COUNT }, (_, index) => {
        const colour = COLOURS[index % COLOURS.length];
        const lit = !off.has(index);
        return (
          <button
            key={index}
            type="button"
            tabIndex={-1}
            onClick={() => toggle(index)}
            className={`relative h-full flex-1 ${index > 7 ? "hidden sm:block" : ""}`}
          >
            <svg viewBox="0 0 100 20" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-5 w-full">
              <path d="M0 2q50 30 100 0" fill="none" stroke="#0c2f2b" strokeWidth="3" vectorEffect="non-scaling-stroke" />
            </svg>
            <svg viewBox="0 0 20 34" className="absolute left-1/2 top-[13px] w-[18px] -translate-x-1/2 overflow-visible">
              <path d="M6 0h8v8H6z" fill="#0c2f2b" />
              <path
                d="M10 32C3 25 2 19 3 14c1-4 3-6 7-6s6 2 7 6c1 5 0 11-7 18z"
                fill={lit ? colour : "#41605f"}
                className={lit ? "twinkle" : undefined}
                style={{
                  animationDelay: `${(index % 4) * -0.8}s`,
                  filter: lit ? `drop-shadow(0 0 7px ${colour})` : undefined,
                }}
              />
            </svg>
          </button>
        );
      })}
    </div>
  );
}
