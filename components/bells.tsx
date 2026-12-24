"use client";

import { useState } from "react";
import { chime } from "@/lib/client/audio";
import { Art } from "./art";

export function Bells({ className = "" }: { className?: string }) {
  const [rings, setRings] = useState(0);
  const swing = rings ? "jingle" : "";
  return (
    <button
      type="button"
      aria-label="Ring the bells"
      onClick={() => {
        setRings(rings + 1);
        chime(4);
        setTimeout(() => chime(2), 190);
        setTimeout(() => chime(0), 380);
      }}
      className={`relative block aspect-[10/9] ${className}`}
    >
      <span className="absolute left-[41%] top-[6%] block w-[52%] -rotate-[24deg]">
        <span className="hang block" style={{ animationDelay: "-2.5s" }}>
          <span key={rings} className={`block origin-top ${swing}`}>
            <Art name="bell" className="w-full drop-shadow-[0_18px_14px_#6b451c55]" />
          </span>
        </span>
      </span>
      <span className="absolute left-[2%] top-[14%] block w-[58%] rotate-[11deg]">
        <span className="hang block">
          <span key={rings} className={`block origin-top ${swing}`}>
            <Art name="bell" className="w-full drop-shadow-[0_18px_14px_#6b451c66]" />
          </span>
        </span>
      </span>
      <Art name="bow-ruby" className="absolute left-[20%] top-[-10%] w-[56%] drop-shadow-[0_8px_8px_#4d051055]" />
    </button>
  );
}
