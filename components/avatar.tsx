import type { ReactNode } from "react";
import type { AvatarId } from "@/lib/letter";

const INK = "#2b1a17";

const Eyes = ({ y = 50, gap = 11, r = 3 }) => (
  <g fill={INK}>
    <circle cx={50 - gap} cy={y} r={r} />
    <circle cx={50 + gap} cy={y} r={r} />
    <circle cx={51 - gap} cy={y - 1} r={r * 0.32} fill="#fff" />
    <circle cx={51 + gap} cy={y - 1} r={r * 0.32} fill="#fff" />
  </g>
);

const Cheeks = ({ y = 58, gap = 18, fill = "#e8746a" }) => (
  <g fill={fill} opacity=".55">
    <circle cx={50 - gap} cy={y} r="4.5" />
    <circle cx={50 + gap} cy={y} r="4.5" />
  </g>
);

const Smile = ({ y = 62, w = 6 }) => (
  <path
    d={`M${50 - w} ${y}q${w} ${w} ${w * 2} 0`}
    fill="none"
    stroke={INK}
    strokeWidth="2.2"
    strokeLinecap="round"
  />
);

const ART: Record<AvatarId, { name: string; sky: string; art: ReactNode }> = {
  santa: {
    name: "Santa",
    sky: "#2c6152",
    art: (
      <>
        <path d="M14 104c2-20 16-28 36-28s34 8 36 28z" fill="#b3263c" />
        <circle cx="50" cy="52" r="25" fill="#f3c6a5" />
        <path d="M24 50c-4 30 10 44 26 44s30-14 26-44c-5 9-13 10-18 8-5-3-11-3-16 0-5 2-13 1-18-8z" fill="#fffaf0" />
        <path d="M50 62c-5-6-15-4-18 3 7 3 14 2 18-1 4 3 11 4 18 1-3-7-13-9-18-3z" fill="#efe5d5" />
        <circle cx="50" cy="58" r="4" fill="#e08a72" />
        <Eyes y={49} gap={10} r={2.6} />
        <path d="M24 38C28 14 52 6 70 14c12 5 16 16 15 26-5-8-10-11-15-10l5 9z" fill="#c42b42" />
        <rect x="20" y="33" width="60" height="11" rx="5.5" fill="#fffaf0" />
        <circle cx="85" cy="43" r="6.5" fill="#fffaf0" />
      </>
    ),
  },
  snowman: {
    name: "Snowman",
    sky: "#315f7d",
    art: (
      <>
        <circle cx="50" cy="100" r="30" fill="#e6eff3" />
        <circle cx="50" cy="54" r="26" fill="#fbfdff" />
        <path d="M28 72c12 8 32 8 44 0l3 8c-15 9-35 9-50 0z" fill="#b3263c" />
        <path d="M62 78l12-2 2 18-10 2z" fill="#93203a" />
        <Eyes y={49} gap={9} r={3.2} />
        <path d="M50 54l20 5-20 3z" fill="#ec8a3c" />
        <Cheeks y={60} gap={16} />
        <g fill={INK}>
          <circle cx="41" cy="65" r="1.5" />
          <circle cx="46" cy="68" r="1.5" />
          <circle cx="52" cy="68.5" r="1.5" />
          <circle cx="58" cy="66.5" r="1.5" />
        </g>
        <path d="M33 10h34v22H33z" fill="#26313a" />
        <path d="M33 25h34v6H33z" fill="#c42b42" />
        <rect x="24" y="30" width="52" height="5.5" rx="2.7" fill="#26313a" />
      </>
    ),
  },
  reindeer: {
    name: "Reindeer",
    sky: "#7a2638",
    art: (
      <>
        <g fill="none" stroke="#d9b48a" strokeWidth="4.5" strokeLinecap="round">
          <path d="M36 32C28 26 24 18 25 8M28 22l-11-4M26 14l7-5" />
          <path d="M64 32c8-6 12-14 11-24M72 22l11-4M74 14l-7-5" />
        </g>
        <path d="M30 40c-10-6-18-3-20 3 5 6 13 8 20 4zM70 40c10-6 18-3 20 3-5 6-13 8-20 4z" fill="#8a5636" />
        <path d="M50 26c18 0 24 12 22 28-2 20-10 34-22 34S30 74 28 54c-2-16 4-28 22-28z" fill="#a66a42" />
        <ellipse cx="50" cy="72" rx="17" ry="15" fill="#d7a77c" />
        <Eyes y={49} gap={11} r={3.4} />
        <circle cx="50" cy="65" r="7" fill="#d6293f" />
        <circle cx="47.6" cy="62.6" r="2" fill="#ff9d9d" />
        <Smile y={77} w={5} />
      </>
    ),
  },
  elf: {
    name: "Elf",
    sky: "#a8632b",
    art: (
      <>
        <path d="M20 104c2-18 14-24 30-24s28 6 30 24z" fill="#2c6b4c" />
        <path d="M32 80l6 9 6-7 6 9 6-9 6 7 6-9c-10-5-26-5-36 0z" fill="#c42b42" />
        <path d="M30 50C18 44 11 45 8 38c1 14 10 24 23 23zM70 50c12-6 19-5 22-12-1 14-10 24-23 23z" fill="#eab58f" />
        <circle cx="50" cy="55" r="24" fill="#f5c9a5" />
        <path d="M28 46c5-6 9-4 12-8 7 6 24 6 32 8l-3-12H31z" fill="#8a4a22" />
        <Eyes y={55} gap={9} />
        <Cheeks y={63} gap={15} />
        <Smile y={66} />
        <path d="M27 40C32 20 44 10 66 6c-6 8 4 20 8 34z" fill="#2c6b4c" />
        <path d="M25 36h50l-4 9-6-5-7 6-8-6-8 6-7-6-6 5z" fill="#c42b42" />
        <circle cx="67" cy="7" r="5" fill="#f0b95b" />
      </>
    ),
  },
  gingerbread: {
    name: "Gingerbread",
    sky: "#3b5a78",
    art: (
      <>
        <path d="M16 104c-2-14 6-24 34-24s36 10 34 24z" fill="#b06a35" />
        <circle cx="50" cy="48" r="32" fill="#bf7840" />
        <path
          d="M25 36c4-3 6 3 10 0s6-8 10-5 5 1 9-2 7 4 11 3 6 4 10 5"
          fill="none"
          stroke="#fff6e6"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <Eyes y={48} gap={12} r={3.4} />
        <Cheeks y={57} gap={20} />
        <path d="M38 59q12 12 24 0" fill="none" stroke="#fff6e6" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M50 82l-12-6v12zM50 82l12-6v12z" fill="#c42b42" />
        <circle cx="50" cy="82" r="3.4" fill="#f0b95b" />
      </>
    ),
  },
  penguin: {
    name: "Penguin",
    sky: "#6fa3b5",
    art: (
      <>
        <path d="M14 106C12 60 24 22 50 22s38 38 36 84z" fill="#22303a" />
        <path d="M50 44c-8-10-22-5-22 9 0 9 5 13 5 20-4 9-5 20-5 33h44c0-13-1-24-5-33 0-7 5-11 5-20 0-14-14-19-22-9z" fill="#fbf7ee" />
        <Eyes y={52} gap={10} r={3.2} />
        <path d="M43 58c4-3 10-3 14 0l-7 8z" fill="#f0a03c" />
        <Cheeks y={62} gap={17} />
        <path d="M24 74c16 8 36 8 52 0l2 9c-17 8-39 8-56 0z" fill="#c42b42" />
        <path d="M30 80l12 3-3 19-11-3z" fill="#a02338" />
        <path d="M22 34a28 26 0 0156 0" fill="none" stroke="#f0b95b" strokeWidth="4" />
        <rect x="16" y="33" width="11" height="19" rx="5.5" fill="#f0b95b" />
        <rect x="73" y="33" width="11" height="19" rx="5.5" fill="#f0b95b" />
      </>
    ),
  },
  bear: {
    name: "Polar bear",
    sky: "#24494f",
    art: (
      <>
        <path d="M16 106c0-20 14-28 34-28s34 8 34 28z" fill="#2c6b4c" />
        <path d="M30 80h40v9H30z" fill="#f0b95b" />
        <circle cx="26" cy="29" r="10" fill="#f2ece0" />
        <circle cx="74" cy="29" r="10" fill="#f2ece0" />
        <circle cx="26" cy="29" r="5" fill="#dcb9ab" />
        <circle cx="74" cy="29" r="5" fill="#dcb9ab" />
        <ellipse cx="50" cy="51" rx="33" ry="30" fill="#fbf7ee" />
        <ellipse cx="50" cy="62" rx="15" ry="12" fill="#ece3d3" />
        <Eyes y={48} gap={13} r={3.2} />
        <ellipse cx="50" cy="57" rx="5.5" ry="4" fill={INK} />
        <path d="M50 61v4M44 66q3 3 6-1 3 4 6 1" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        <Cheeks y={60} gap={23} />
      </>
    ),
  },
  angel: {
    name: "Angel",
    sky: "#5b4a7c",
    art: (
      <>
        <path d="M34 78C18 56 4 58 3 70c-1 14 14 24 33 22zM66 78c16-22 30-20 31-8 1 14-14 24-33 22z" fill="#fbf7ee" />
        <path d="M24 106c2-20 12-28 26-28s24 8 26 28z" fill="#f6ead2" />
        <path d="M26 74c-6-30 4-46 24-46s30 16 24 46c-14 6-34 6-48 0z" fill="#5a3220" />
        <circle cx="50" cy="55" r="21" fill="#a9694a" />
        <path d="M29 52c2-15 12-20 21-20s19 5 21 20c-10-1-18-5-22-11-4 6-11 10-20 11z" fill="#5a3220" />
        <Eyes y={56} gap={8.5} r={2.8} />
        <Cheeks y={63} gap={14} fill="#d8604f" />
        <Smile y={66} w={5} />
        <ellipse cx="50" cy="17" rx="18" ry="5" fill="none" stroke="#f6cd6b" strokeWidth="3.6" />
      </>
    ),
  },
};

export const avatarName = (id: AvatarId) => ART[id].name;

export function Avatar({ id, className }: { id: AvatarId; className?: string }) {
  const { sky, art } = ART[id];
  return (
    <svg viewBox="0 0 100 100" className={`rounded-full ${className ?? ""}`} aria-hidden>
      <rect width="100" height="100" fill={sky} />
      <g fill="#fff" opacity=".5">
        <circle cx="14" cy="24" r="1.6" />
        <circle cx="86" cy="58" r="1.4" />
        <circle cx="10" cy="64" r="1.3" />
        <circle cx="90" cy="16" r="1.7" />
      </g>
      {art}
    </svg>
  );
}
