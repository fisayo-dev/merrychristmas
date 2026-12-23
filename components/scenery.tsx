const BAUBLES = [
  [100, 74, "#f0b95b"],
  [80, 104, "#c9304a"],
  [118, 112, "#7fb7c9"],
  [98, 132, "#c9304a"],
  [66, 150, "#f0b95b"],
  [132, 156, "#f0b95b"],
  [104, 172, "#7fb7c9"],
  [52, 202, "#c9304a"],
  [84, 208, "#f0b95b"],
  [122, 206, "#c9304a"],
  [152, 208, "#7fb7c9"],
] as const;

export function Tree({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 270" className={`overflow-visible ${className ?? ""}`} aria-hidden>
      <radialGradient id="tree-glow">
        <stop stopColor="#f0b95b" stopOpacity=".34" />
        <stop offset="1" stopColor="#f0b95b" stopOpacity="0" />
      </radialGradient>
      <circle cx="100" cy="140" r="130" fill="url(#tree-glow)" />
      <path d="M88 226h24v34H88z" fill="#5b3b28" />
      <path d="M100 118l74 112c-44 12-104 12-148 0z" fill="#17513f" />
      <path d="M100 74l60 96c-36 11-84 11-120 0z" fill="#1d614b" />
      <path d="M100 30l44 82c-28 9-60 9-88 0z" fill="#257157" />
      <g fill="none" stroke="#f6dd9d" strokeWidth="2.4" strokeLinecap="round" opacity=".75">
        <path d="M72 92c18 12 40 10 60-6M54 140c30 18 66 14 92-6M38 196c42 20 88 16 124-6" />
      </g>
      {BAUBLES.map(([x, y, fill], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="5.6"
          fill={fill}
          className="twinkle"
          style={{ animationDelay: `${(i % 5) * -0.7}s` }}
        />
      ))}
      <path d="M100 6l6.6 14.4 15.4 1.8-11.4 10.6 3 15.2L100 40.4 86.4 48l3-15.2L78 22.2l15.4-1.8z" fill="#ffd97a" />
    </svg>
  );
}

function Cabin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 130" className={className} aria-hidden>
      <g fill="#dfe9ea" opacity=".35">
        <circle className="smoke" cx="116" cy="22" r="6" />
        <circle className="smoke" cx="116" cy="22" r="8" style={{ animationDelay: "-1.6s" }} />
        <circle className="smoke" cx="116" cy="22" r="7" style={{ animationDelay: "-3.2s" }} />
      </g>
      <path d="M107 28h18v36h-18z" fill="#6e3b32" />
      <path d="M104 24h24v7h-24z" fill="#f4f9fa" />
      <path d="M28 66h104v62H28z" fill="#5b3626" />
      <path d="M28 80h104M28 96h104M28 112h104" stroke="#482a1d" strokeWidth="2.5" />
      <path d="M80 18l68 52H12z" fill="#eaf2f4" />
      <path d="M80 34l46 36H34z" fill="#6b412e" />
      <g fill="#ffd07a" className="window-glow">
        <path d="M40 82h22v22H40zM98 82h22v22H98z" />
        <circle cx="80" cy="56" r="6.5" />
      </g>
      <path d="M51 82v22M40 93h22M109 82v22M98 93h22" stroke="#482a1d" strokeWidth="2.5" />
      <path d="M71 90h18v38H71z" fill="#8d1c30" />
      <circle cx="80" cy="99" r="5" fill="none" stroke="#3a7d5c" strokeWidth="3" />
    </svg>
  );
}

/** Snowy hills, a lit cabin and the tree. Purely decorative. */
export function Hills() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]">
      <svg viewBox="0 0 1200 400" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d="M0 190c160-90 330-70 520 0s420 40 680-60v270H0z" fill="#25525a" />
        <path d="M0 260c220-80 400-30 620-10s380-60 580-40v190H0z" fill="#6b98a2" />
      </svg>
      <Cabin className="absolute bottom-[34%] left-[6%] w-[clamp(76px,12vw,170px)]" />
      <Tree className="absolute bottom-[14%] right-[3%] w-[clamp(110px,21vw,310px)]" />
      <svg viewBox="0 0 1200 160" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-[36%] w-full">
        <path d="M0 50C200 0 420 10 640 34s380 10 560-20v146H0z" fill="#dcebee" />
        <path d="M0 96c260-34 520-10 760-4s320-20 440-22v90H0z" fill="#f3f9fa" />
      </svg>
    </div>
  );
}

const Stocking = ({ x, fill }: { x: number; fill: string }) => (
  <g transform={`translate(${x} 34)`}>
    <path d="M4 10h24v34c12 2 20 8 18 18-2 8-14 8-24 6S4 60 4 50z" fill={fill} />
    <rect y="0" width="32" height="14" rx="6" fill="#fbf3e2" />
  </g>
);

export function Fireplace({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 260" className={className} aria-hidden>
      <path d="M50 40h380v220H50z" fill="#6e3430" />
      <g stroke="#55241f" strokeWidth="3">
        <path d="M50 76h380M50 112h380M50 148h380M50 184h380M50 220h380" />
        <path d="M100 40v36M380 40v36M76 76v36M404 76v36M100 112v36M380 112v36M76 148v36M404 148v36M100 184v36M380 184v36M76 220v40M404 220v40" />
      </g>
      <path d="M130 260V150c0-44 50-64 110-64s110 20 110 64v110z" fill="#1c0d0b" />
      <ellipse cx="240" cy="250" rx="100" ry="70" fill="#e4672b" opacity=".28" className="window-glow" />
      <g className="flames">
        <path className="flame" d="M240 110c34 42 56 66 48 104-6 26-24 34-48 34s-42-8-48-34c-8-36 26-52 48-104z" fill="#e2562b" />
        <path className="flame" style={{ animationDelay: "-.5s" }} d="M196 160c18 26 26 40 20 62-4 16-12 24-26 24s-24-8-26-24c-2-22 20-32 32-62zM290 156c-18 28-30 42-22 66 4 16 14 24 28 24s22-10 24-24c4-24-20-34-30-66z" fill="#ef7f32" />
        <path className="flame" style={{ animationDelay: "-.9s" }} d="M240 156c20 28 32 42 26 64-4 18-14 26-26 26s-22-8-26-26c-6-22 16-34 26-64z" fill="#ffc65c" />
      </g>
      <g strokeLinecap="round" strokeWidth="17">
        <path d="M176 250l128-12" stroke="#5b3626" />
        <path d="M178 238l126 14" stroke="#744732" />
      </g>
      <rect x="24" y="22" width="432" height="22" rx="5" fill="#8a5636" />
      <rect x="24" y="38" width="432" height="7" rx="3" fill="#643a24" />
      <path d="M30 24c40 22 80 22 120 2 40 22 80 22 120 0 50 22 120 20 180-2" fill="none" stroke="#2c6b4c" strokeWidth="13" strokeLinecap="round" />
      <g fill="#c9304a">
        <circle cx="90" cy="38" r="5" />
        <circle cx="150" cy="27" r="5" />
        <circle cx="210" cy="40" r="5" />
        <circle cx="270" cy="27" r="5" />
        <circle cx="350" cy="39" r="5" />
      </g>
      <Stocking x={62} fill="#b3263c" />
      <Stocking x={372} fill="#2c6b4c" />
    </svg>
  );
}
