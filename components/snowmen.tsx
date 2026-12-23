"use client";

import { useEffect, useRef, useState } from "react";
import { chime } from "@/lib/client/audio";

type Look = {
  name: string;
  scarf: string;
  scarfDark: string;
  hat: "top" | "bobble" | "bowler";
  size: string;
};

const FAMILY: Look[] = [
  { name: "Pip", scarf: "#f0b95b", scarfDark: "#cf9336", hat: "bobble", size: "w-[23%]" },
  { name: "Mr Frost", scarf: "#b3263c", scarfDark: "#8d1c30", hat: "top", size: "w-[38%]" },
  { name: "Juniper", scarf: "#3a7d5c", scarfDark: "#286046", hat: "bowler", size: "w-[31%]" },
];

const HATS = {
  top: (
    <>
      <path d="M72 2h56l-3 40H75z" fill="#232d36" />
      <path d="M74 27h52l-1 12H75z" fill="#b3263c" />
      <rect x="56" y="37" width="88" height="9" rx="4.5" fill="#1a232b" />
      <path d="M116 30c8-10 16-8 17-6-3 6-9 9-17 6zM114 30c-2-10 4-15 7-15 2 6 0 12-7 15z" fill="#3a7d5c" />
      <circle cx="115" cy="31" r="3.4" fill="#e2495c" />
    </>
  ),
  bobble: (
    <>
      <path d="M62 44C62 12 84 4 100 4s38 8 38 40z" fill="#b3263c" />
      <path d="M66 28l9-8 9 8 9-8 9 8 9-8 9 8 9-8 6 7" fill="none" stroke="#fbf3e2" strokeWidth="4" strokeLinejoin="round" />
      <rect x="57" y="36" width="86" height="13" rx="6.5" fill="#fbf3e2" />
      <circle cx="100" cy="3" r="11" fill="#fbf3e2" />
    </>
  ),
  bowler: (
    <>
      <path d="M68 42c0-26 14-34 32-34s32 8 32 34z" fill="#5a3a2a" />
      <path d="M68 32h64v10H68z" fill="#f0b95b" />
      <path d="M50 40c16 8 84 8 100 0 2 8-8 11-50 11s-52-3-50-11z" fill="#452b1f" />
    </>
  ),
};

function Snowman({ look, index }: { look: Look; index: number }) {
  const [tips, setTips] = useState(0);
  const greet = () => {
    setTips((count) => count + 1);
    chime(index * 2 + tips);
  };

  return (
    <button
      type="button"
      onClick={greet}
      aria-label={`Say hello to ${look.name}`}
      className={`snowman group relative -mx-[2%] cursor-pointer ${look.size}`}
      style={{ animationDelay: `${index * -1.3}s` }}
    >
      <svg viewBox="0 0 200 300" className="block w-full overflow-visible">
        <ellipse cx="100" cy="290" rx="82" ry="10" fill="#8fb0b8" opacity=".5" />
        <g fill="none" stroke="#5b3b28" strokeWidth="5.5" strokeLinecap="round">
          <path d="M58 150C40 142 28 128 14 122M27 128l-3-15M22 125l-14 6" />
          <g key={tips} className={tips ? "wave" : undefined}>
            <path d="M142 150c18-8 30-22 44-32M175 126l1-16M181 121l14 2" />
          </g>
        </g>
        <circle cx="100" cy="228" r="64" fill="#eef5f7" />
        <path d="M100 292a64 64 0 0060-86 64 64 0 01-116 54 64 64 0 0056 32z" fill="#cfe0e6" />
        <circle cx="100" cy="152" r="47" fill="#f7fbfc" />
        <path d="M100 199a47 47 0 0044-63 47 47 0 01-85 39 47 47 0 0041 24z" fill="#d9e7ec" />
        <circle cx="100" cy="80" r="40" fill="#fdfefe" />
        <path d="M100 120a40 40 0 0038-53 40 40 0 01-72 33 40 40 0 0034 20z" fill="#e1ecf0" />
        <g fill="#2a2f36">
          <circle cx="100" cy="146" r="4.6" />
          <circle cx="100" cy="166" r="4.6" />
          <circle cx="100" cy="218" r="5" />
        </g>
        <g>
          <ellipse cx="85" cy="72" rx="8" ry="9" fill="#fff" stroke="#c3d3da" strokeWidth="1.5" />
          <ellipse cx="115" cy="72" rx="8" ry="9" fill="#fff" stroke="#c3d3da" strokeWidth="1.5" />
          <g className="pupils" fill="#1d2329">
            <circle cx="85" cy="72" r="4.8" />
            <circle cx="115" cy="72" r="4.8" />
            <circle cx="86.6" cy="70.2" r="1.5" fill="#fff" />
            <circle cx="116.6" cy="70.2" r="1.5" fill="#fff" />
          </g>
        </g>
        <g fill="#e8746a" opacity=".4">
          <circle cx="73" cy="88" r="7" />
          <circle cx="127" cy="88" r="7" />
        </g>
        <path d="M97 80l30 8-29 5c-6-2-6-11-1-13z" fill="#ea8437" />
        <g fill="#2a2f36">
          <circle cx="82" cy="98" r="2.4" />
          <circle cx="90" cy="103" r="2.4" />
          <circle cx="100" cy="105" r="2.4" />
          <circle cx="110" cy="103" r="2.4" />
          <circle cx="118" cy="98" r="2.4" />
        </g>
        <path d="M122 118l22-3 7 50-20 4z" fill={look.scarfDark} />
        <path d="M133 157l3 11M141 156l3 11M148 155l2 10" stroke={look.scarf} strokeWidth="3" />
        <path d="M62 107c20 14 56 14 76 0 6 6 7 13 5 18-24 14-62 14-86 0-2-5-1-12 5-18z" fill={look.scarf} />
        <g key={`hat-${tips}`} className={tips ? "hat-tip" : undefined}>
          {HATS[look.hat]}
        </g>
      </svg>
    </button>
  );
}

export function Snowmen() {
  const ref = useRef<HTMLDivElement>(null);

  // One listener moves every pair of eyes, straight through CSS variables.
  useEffect(() => {
    let frame = 0;
    const look = (event: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const snowman of ref.current?.children ?? []) {
          const box = snowman.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height * 0.24);
          const distance = Math.hypot(dx, dy) || 1;
          const reach = Math.min(1, distance / 120) * 3.4;
          const { style } = snowman as HTMLElement;
          style.setProperty("--look-x", `${(dx / distance) * reach}px`);
          style.setProperty("--look-y", `${(dy / distance) * reach}px`);
        }
      });
    };
    window.addEventListener("pointermove", look, { passive: true });
    window.addEventListener("pointerdown", look, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", look);
      window.removeEventListener("pointerdown", look);
    };
  }, []);

  return (
    <div ref={ref} className="flex items-end justify-center">
      {FAMILY.map((look, index) => (
        <Snowman key={look.name} look={look} index={index} />
      ))}
    </div>
  );
}
