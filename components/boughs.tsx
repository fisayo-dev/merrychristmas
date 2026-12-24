"use client";

import { useState } from "react";
import { chime } from "@/lib/client/audio";
import { Art } from "./art";

function Bauble({
  colour,
  note,
  className,
  delay,
}: {
  colour: "gold" | "ruby";
  note: number;
  className: string;
  delay: string;
}) {
  const [taps, setTaps] = useState(0);
  return (
    <div className={`hang absolute top-0 flex flex-col items-center ${className}`} style={{ animationDelay: delay }}>
      <span className="gilt w-px flex-1" />
      {/* A small surprise for the curious, so it stays out of the tab order. */}
      <button
        key={taps}
        type="button"
        tabIndex={-1}
        aria-hidden
        className={`-mt-1 block w-full origin-top rounded-full ${taps ? "jingle" : ""}`}
        onClick={() => {
          setTaps(taps + 1);
          chime(note + taps);
        }}
      >
        <Art name={`bauble-${colour}`} className="w-full drop-shadow-[0_12px_10px_#6b451c44]" />
      </button>
    </div>
  );
}

/** The evergreen that frames every page. */
export function Boughs({ quiet = false }: { quiet?: boolean }) {
  return (
    <>
      <div className={`absolute right-0 top-0 aspect-[900/640] ${quiet ? "w-[clamp(230px,40vw,600px)]" : "w-[clamp(290px,54vw,840px)]"}`}>
        <Bauble colour="gold" note={0} delay="-1s" className="left-[52%] h-[74%] w-[15%]" />
        <Bauble colour="ruby" note={2} delay="-3.4s" className="left-[35%] h-[47%] w-[9%]" />
        <Bauble colour="gold" note={4} delay="-4.6s" className="left-[73%] h-[92%] w-[10%]" />
        <Art name="garland" className="bough absolute inset-0 w-full" />
        <Art name="bow-gold" className="absolute left-[69%] top-[3%] w-[25%] rotate-12 drop-shadow-[0_8px_6px_#0f2f2066]" />
      </div>
      <Art
        name="cluster"
        className={`bough absolute left-0 top-0 ${quiet ? "w-[clamp(150px,24vw,360px)]" : "w-[clamp(190px,36vw,540px)]"}`}
      />
    </>
  );
}
