/** Drawn as plain SVG because share images can't run the page's components. */
const snowman = (x: number, y: number, scale: number, scarf: string) => `
  <g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M58 150C40 142 28 128 14 122M142 150c18-8 30-22 44-32" fill="none" stroke="#5b3b28" stroke-width="6" stroke-linecap="round"/>
    <circle cx="100" cy="228" r="64" fill="#e4eff3"/><circle cx="100" cy="152" r="47" fill="#f1f8fa"/><circle cx="100" cy="80" r="40" fill="#fdfefe"/>
    <circle cx="86" cy="72" r="5" fill="#1d2329"/><circle cx="114" cy="72" r="5" fill="#1d2329"/>
    <path d="M97 80l30 8-29 5c-6-2-6-11-1-13z" fill="#ea8437"/>
    <path d="M122 118l22-3 7 50-20 4zM62 107c20 14 56 14 76 0 6 6 7 13 5 18-24 14-62 14-86 0-2-5-1-12 5-18z" fill="${scarf}"/>
    <path d="M72 2h56l-3 40H75z" fill="#232d36"/><rect x="56" y="37" width="88" height="9" rx="4" fill="#1a232b"/>
  </g>`;

const flakes = Array.from({ length: 60 }, (_, i) => {
  const x = (i * 197) % 1200;
  const y = (i * 131) % 600;
  return `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 4)}" fill="#fff" opacity="${0.35 + (i % 3) * 0.2}"/>`;
}).join("");

export const shareScene = `data:image/svg+xml;base64,${Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0a1f24"/><stop offset="1" stop-color="#1d555c"/></linearGradient></defs>
    <rect width="1200" height="630" fill="url(#sky)"/>
    <circle cx="190" cy="318" r="46" fill="#fdf3d3"/>
    <path d="M0 440c220-90 420-40 640-20s380-70 560-40v250H0z" fill="#6b98a2"/>
    <path d="M0 540c260-50 520-10 760 0s320-30 440-30v120H0z" fill="#f3f9fa"/>
    ${snowman(400, 330, 0.86, "#f0b95b")}${snowman(500, 270, 1.08, "#a8233a")}${snowman(655, 322, 0.9, "#3a7d5c")}
    ${flakes}
  </svg>`,
).toString("base64")}`;
