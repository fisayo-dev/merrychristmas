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
  { name: "Pip", scarf: "#d9a441", scarfDark: "#a8741f", hat: "bobble", size: "w-[23%]" },
  { name: "Mr Frost", scarf: "#c4161f", scarfDark: "#8d0f1a", hat: "top", size: "w-[38%]" },
  { name: "Juniper", scarf: "#2c6846", scarfDark: "#1c4630", hat: "bowler", size: "w-[31%]" },
];

const HATS = {
  top: (
    <>
      <path d="M72 2h56l-3 40H75z" fill="#2b2426" />
      <path d="M74 27h52l-1 12H75z" fill="#c4161f" />
      <rect x="56" y="37" width="88" height="9" rx="4.5" fill="#1f191b" />
      <path d="M116 30c8-10 16-8 17-6-3 6-9 9-17 6zM114 30c-2-10 4-15 7-15 2 6 0 12-7 15z" fill="#3a7a4c" />
      <circle cx="115" cy="31" r="3.4" fill="#dc1f2a" />
    </>
  ),
  bobble: (
    <>
      <path d="M62 44C62 12 84 4 100 4s38 8 38 40z" fill="#c4161f" />
      <path d="M66 28l9-8 9 8 9-8 9 8 9-8 9 8 9-8 6 7" fill="none" stroke="#fff6e4" strokeWidth="4" strokeLinejoin="round" />
      <rect x="57" y="36" width="86" height="13" rx="6.5" fill="#fff6e4" />
      <circle cx="100" cy="3" r="11" fill="#fff6e4" />
    </>
  ),
  bowler: (
    <>
      <path d="M68 42c0-26 14-34 32-34s32 8 32 34z" fill="#285c40" />
      <path d="M68 32h64v10H68z" fill="#d9a441" />
      <path d="M50 40c16 8 84 8 100 0 2 8-8 11-50 11s-52-3-50-11z" fill="#1c4630" />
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
      className={`snowman group relative -mx-[2%] ${look.size}`}
      style={{ animationDelay: `${index * -1.3}s` }}
    >
      <svg viewBox="0 0 200 300" className="block w-full overflow-visible">
        <ellipse cx="100" cy="290" rx="82" ry="10" fill="#8a6536" opacity=".28" />
        <g fill="none" stroke="#5b3b28" strokeWidth="5.5" strokeLinecap="round">
          <path d="M58 150C40 142 28 128 14 122M27 128l-3-15M22 125l-14 6" />
          <g key={tips} className={tips ? "wave" : undefined}>
            <path d="M142 150c18-8 30-22 44-32M175 126l1-16M181 121l14 2" />
          </g>
        </g>
        <circle cx="100" cy="228" r="64" fill="url(#snowball)" />
        <ellipse cx="100" cy="190" rx="38" ry="9" fill="#8ea6b0" opacity=".28" />
        <circle cx="100" cy="152" r="47" fill="url(#snowball)" />
        <circle cx="100" cy="80" r="40" fill="url(#snowball)" />
        <g fill="#2a2f36">
          <circle cx="100" cy="146" r="4.6" />
          <circle cx="100" cy="166" r="4.6" />
          <circle cx="100" cy="218" r="5" />
        </g>
        <g className="pupils" fill="#231a1a">
          <circle cx="86" cy="73" r="4.4" />
          <circle cx="114" cy="73" r="4.4" />
          <circle cx="87.4" cy="71.4" r="1.3" fill="#fff" />
          <circle cx="115.4" cy="71.4" r="1.3" fill="#fff" />
        </g>
        <g fill="#e06a5c" opacity=".3">
          <circle cx="73" cy="88" r="6" />
          <circle cx="127" cy="88" r="6" />
        </g>
        <path d="M97 80l31 8-30 5c-6-2-6-11-1-13z" fill="#e07a2c" />
        <path d="M96 88l32 0-30 5c-3-1-3-3-2-5z" fill="#b95a18" />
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
        for (const snowman of ref.current?.querySelectorAll<HTMLElement>(".snowman") ?? []) {
          const box = snowman.getBoundingClientRect();
          const dx = event.clientX - (box.left + box.width / 2);
          const dy = event.clientY - (box.top + box.height * 0.24);
          const distance = Math.hypot(dx, dy) || 1;
          const reach = Math.min(1, distance / 120) * 3.4;
          const { style } = snowman;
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
      <svg width="0" height="0" className="absolute" aria-hidden>
        <radialGradient id="snowball" cx=".36" cy=".28" r=".82">
          <stop stopColor="#fff" />
          <stop offset=".5" stopColor="#f6f8f8" />
          <stop offset=".82" stopColor="#d3dfe3" />
          <stop offset="1" stopColor="#aabfc7" />
        </radialGradient>
      </svg>
      {FAMILY.map((look, index) => (
        <Snowman key={look.name} look={look} index={index} />
      ))}
    </div>
  );
}
