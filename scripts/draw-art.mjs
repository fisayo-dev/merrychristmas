// Draws the evergreen artwork in public/art. Run: node scripts/draw-art.mjs
// Everything is seeded, so the same script always gives the same picture.
import { mkdirSync, writeFileSync } from "node:fs";

let seed = 7;
const rand = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const between = (a, b) => a + rand() * (b - a);
const n = (value) => +value.toFixed(1);
const RAD = Math.PI / 180;

const TINTS = {
  back: ["#0f2a1c", "#173925", "#1c4a2f"],
  mid: ["#143522", "#22573a", "#3a7a4c"],
  front: ["#1a432c", "#2f6b45", "#6f9f66"],
  frost: ["#cfdde0", "#eef5f6", "#ffffff"],
};

/** One fir twig, 120 long, pointing along +x. */
function twig(id, tints) {
  const layers = tints.map((colour, layer) => {
    let d = "";
    const steps = [34, 30, 17][layer];
    for (let i = 0; i < steps; i++) {
      const t = i / (steps - 1);
      const x = t * 112;
      const y = Math.sin(t * 2.6) * 3;
      for (const side of [-1, 1]) {
        const angle = side * ((1 - t) * 26 + 24 + between(-9, 9)) * RAD;
        const length = (35 - t * 15 + between(-4, 4)) * [1, 0.96, 0.8][layer];
        const dx = Math.cos(angle) * length;
        const dy = Math.sin(angle) * length;
        d += `M${n(x)} ${n(y)}q${n(dx * 0.55)} ${n(dy * 0.4)} ${n(dx)} ${n(dy)}`;
      }
    }
    return `<path d="${d}" stroke="${colour}" stroke-width="${[2.1, 1.5, 0.95][layer]}"/>`;
  });
  return `<g id="${id}" fill="none" stroke-linecap="round">${layers[0]}<path d="M-6 0Q50 5 112 2" stroke="#4a3420" stroke-width="2.6"/>${layers[1]}${layers[2]}</g>`;
}

const DEFS = Object.entries(TINTS).flatMap(([name, tints]) =>
  [0, 1].map((i) => [name + i, twig(name + i, tints)]),
);

const FRUIT = `
  <radialGradient id="berry" cx=".36" cy=".3" r=".75"><stop stop-color="#ff7a68"/><stop offset=".3" stop-color="#dc1f2a"/><stop offset=".75" stop-color="#a50f1c"/><stop offset="1" stop-color="#6b0711"/></radialGradient>
  <linearGradient id="leafA" x2="0" y2="1"><stop stop-color="#4f8a55"/><stop offset="1" stop-color="#23573a"/></linearGradient>
  <linearGradient id="leafB" x2="0" y2="1"><stop stop-color="#1d4c32"/><stop offset="1" stop-color="#0f2f20"/></linearGradient>
  <g id="berry1"><circle r="9.5" fill="url(#berry)"/><ellipse cx="-3" cy="-3.6" rx="2.4" ry="1.7" fill="#fff" opacity=".75" transform="rotate(-35 -3 -3.6)"/><circle cx="3.4" cy="4" r="1.1" fill="#4d0510"/></g>
  <g id="holly">
    <path d="M0 0C7-11 13-10 16-19 22-13 31-14 38-23 43-15 52-14 60-20 64-11 74-7 90 0Z" fill="url(#leafA)"/>
    <path d="M0 0C7 11 13 10 16 19 22 13 31 14 38 23 43 15 52 14 60 20 64 11 74 7 90 0Z" fill="url(#leafB)"/>
    <path d="M2 0H86M18 0l5-9M38 0l6-11M58 0l6-9M18 0l5 9M38 0l6 11M58 0l6 9" fill="none" stroke="#a9c98f" stroke-width=".9" opacity=".6" stroke-linecap="round"/>
  </g>`;

const place = (id, x, y, turn = 0, scale = 1) =>
  `<use href="#${id}" transform="translate(${n(x)} ${n(y)})rotate(${n(turn)})scale(${+scale.toFixed(2)})"/>`;

/** A bough curving from one point to another, with twigs fanning off it. */
function bough([x0, y0], [cx, cy], [x1, y1], { size = 1, tint = "mid", gap = 34 } = {}) {
  const length = Math.hypot(cx - x0, cy - y0) + Math.hypot(x1 - cx, y1 - cy);
  const steps = Math.max(3, Math.round(length / gap));
  const out = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    const x = u * u * x0 + 2 * u * t * cx + t * t * x1;
    const y = u * u * y0 + 2 * u * t * cy + t * t * y1;
    const turn = Math.atan2(u * (cy - y0) + t * (y1 - cy), u * (cx - x0) + t * (x1 - cx)) / RAD;
    const scale = size * (1.12 - t * 0.42);
    if (i === steps) out.push(place(tint + 0, x, y, turn, scale));
    else {
      const side = i % 2 ? 1 : -1;
      out.push(place(tint + (i % 2), x, y, turn + side * between(32, 50), scale));
      out.push(place(tint + ((i + 1) % 2), x, y, turn - side * between(8, 20), scale * 0.9));
    }
  }
  return out.join("");
}

function holly(x, y, turn, scale = 1, berries = 3) {
  const leaves = [-62, 58, 178].map((a) => place("holly", x, y, turn + a, scale)).join("");
  return leaves + cluster(x, y, scale, berries);
}

function cluster(x, y, scale = 1, count = 3) {
  const spots = [[-8, 4], [9, 5], [0, -9], [17, -7], [-16, -9], [3, 18]].slice(0, count);
  return spots.map(([dx, dy]) => place("berry1", x + dx * scale, y + dy * scale, 0, scale)).join("");
}

/** Berries on fine stems, reaching out past the needles. */
function berrySpray(x, y, turn, scale = 1) {
  let stems = "";
  let fruit = "";
  for (const [a, l] of [[-34, 44], [-14, 64], [6, 48], [24, 66], [42, 42]]) {
    const angle = (turn + a) * RAD;
    const ex = x + Math.cos(angle) * l * scale;
    const ey = y + Math.sin(angle) * l * scale;
    stems += `M${n(x)} ${n(y)}Q${n((x + ex) / 2 + 4)} ${n((y + ey) / 2 - 5)} ${n(ex)} ${n(ey)}`;
    fruit += place("berry1", ex, ey, 0, scale * 0.82);
  }
  return `<path d="${stems}" fill="none" stroke="#5c3a22" stroke-width="${n(2 * scale)}"/>${fruit}`;
}

function svg(name, width, height, body, extra = "") {
  // Leave out the twigs this picture doesn't use.
  const defs = DEFS.map(([id, art]) => (body.includes(`#${id}"`) ? art : "")).join("") + (body.includes("#holly") || body.includes("#berry1") ? FRUIT : "");
  const picture = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs>${defs}${extra}</defs>${body}</svg>`;
  writeFileSync(`public/art/${name}.svg`, picture.replace(/\n\s*/g, ""));
  console.log(name, `${Math.round(picture.length / 1024)}KB`);
}

mkdirSync("public/art", { recursive: true });

// Top right: sweeps left along the top edge and down the right side.
svg("garland", 900, 640,
  bough([920, -20], [560, 10], [210, 80], { tint: "back", size: 1.1 }) +
  bough([920, 0], [860, 260], [850, 500], { tint: "back", size: 1.1 }) +
  bough([900, -10], [700, 70], [520, 190], { tint: "back", size: 1.1 }) +
  bough([900, 20], [780, 170], [690, 330], { tint: "back", size: 1.05 }) +
  bough([900, -30], [500, -20], [130, 40], { tint: "mid" }) +
  bough([760, -10], [560, 60], [350, 130], { tint: "mid" }) +
  bough([930, 60], [850, 200], [780, 400], { tint: "mid" }) +
  bough([930, 200], [890, 380], [880, 560], { tint: "mid", size: 0.95 }) +
  bough([880, -10], [740, 40], [620, 130], { tint: "front", size: 0.95 }) +
  bough([920, 40], [840, 120], [770, 250], { tint: "front", size: 0.95 }) +
  bough([620, -30], [480, 0], [290, 60], { tint: "front", size: 0.85 }) +
  bough([930, 260], [870, 330], [850, 440], { tint: "front", size: 0.85 }) +
  berrySpray(330, 66, 120, 1.05) + berrySpray(690, 210, 130, 1) + berrySpray(850, 450, 110, 0.95) +
  holly(520, 66, 12, 1.15, 5) + holly(822, 300, 70, 1.15, 5) + holly(236, 36, 0, 0.75, 3),
);

// Top left: a fuller cluster for the bells to hang from.
svg("cluster", 620, 360,
  bough([-20, -10], [260, 10], [500, 70], { tint: "back", size: 1.1 }) +
  bough([-20, 0], [60, 140], [70, 250], { tint: "back", size: 1.05 }) +
  bough([-20, -10], [180, 60], [330, 150], { tint: "back", size: 1.1 }) +
  bough([-20, -30], [250, -20], [520, 14], { tint: "mid" }) +
  bough([-30, 30], [60, 90], [150, 170], { tint: "mid" }) +
  bough([0, -20], [160, 20], [290, 90], { tint: "front", size: 0.95 }) +
  bough([-30, 60], [10, 120], [30, 190], { tint: "front", size: 0.85 }) +
  berrySpray(380, 40, 30, 0.9) + holly(216, 62, 20, 1.15, 5) + holly(40, 60, 80, 0.8, 3),
);

// Bottom right: heavy with snow, softened like something close to the lens.
svg("snowy", 640, 420,
  `<g filter="url(#lens)">${
    bough([660, 420], [440, 330], [150, 360], { tint: "back", size: 1.2 }) +
    bough([660, 330], [570, 200], [430, 150], { tint: "back", size: 1.2 }) +
    bough([660, 400], [480, 290], [270, 250], { tint: "mid", size: 1.15 }) +
    bough([660, 300], [610, 220], [548, 140], { tint: "mid", size: 1.1 }) +
    bough([660, 430], [560, 340], [410, 330], { tint: "front", size: 1.1 }) +
    bough([660, 412], [470, 268], [280, 238], { tint: "frost", size: 0.62, gap: 40 }) +
    bough([660, 316], [580, 200], [440, 150], { tint: "frost", size: 0.62, gap: 40 }) +
    bough([660, 440], [560, 330], [330, 336], { tint: "frost", size: 0.62, gap: 40 }) +
    cluster(500, 224, 1.7, 5) + cluster(390, 372, 1.4, 3)
  }</g>`,
  `<filter id="lens" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="1.8"/></filter>`,
);

// A small sprig for paper corners and quiet pages.
svg("sprig", 400, 200,
  bough([200, 80], [130, 66], [96, 92], { tint: "back", size: 0.72, gap: 26 }) +
  bough([200, 80], [270, 66], [304, 92], { tint: "back", size: 0.72, gap: 26 }) +
  bough([200, 86], [140, 90], [118, 112], { tint: "front", size: 0.62, gap: 26 }) +
  bough([200, 86], [260, 90], [282, 112], { tint: "front", size: 0.62, gap: 26 }) +
  holly(200, 90, 0, 0.9, 5),
);

const stops = (list) => list.map(([at, colour]) => `<stop offset="${at}" stop-color="${colour}"/>`).join("");
const METAL = [[0, "#6d420d"], [0.14, "#b87d25"], [0.32, "#fbe3a0"], [0.42, "#eec468"], [0.62, "#bd822a"], [0.86, "#6f430f"], [1, "#a06a20"]];

// ---- Bell -----------------------------------------------------------------
{
  // Scrollwork that follows the curve of the bell.
  const scroll = (y, half, sag, count) =>
    Array.from({ length: count }, (_, i) => {
      const t = (i + 0.5) / count;
      const angle = (t - 0.5) * 2.5;
      const x = 120 + Math.sin(angle) * half * 1.05;
      const drop = y + Math.cos(angle) * sag;
      const squash = Math.max(0.35, Math.cos(angle));
      return `<g transform="translate(${n(x)} ${n(drop)})rotate(${n(-angle * 9)})scale(${n(squash)} ${i % 2 ? -1 : 1})"><path d="M-9 3C-5-7 5-7 6 0 6 4 1 5 0 1M6 0C8 5 11 4 12 1"/></g>`;
    }).join("");
  const arc = (y, half, sag) => `M${120 - half} ${y}Q120 ${y + sag * 2} ${120 + half} ${y}`;
  const bands = arc(84, 57, 9) + arc(108, 61, 10) + arc(192, 79, 13) + arc(220, 93, 15);
  const leaf = "M0 0C5-10 11-9 14-17 19-11 26-12 31-19 36-12 43-11 54 0 43 10 36 11 31 17 26 11 19 11 14 16 11 9 5 9 0 0Z";
  const emblem = [[-1, 200], [-1, 152], [1, -20], [1, 28], [0, 90]]
    .map(([, turn]) => `<g transform="translate(120 152)rotate(${turn})scale(.8)translate(6 0)"><path d="${leaf}" fill="url(#relief)" stroke="#7d4e13" stroke-width="1.6"/><path d="M4 0H46M16 0l5-7M30 0l5-7M16 0l5 7M30 0l5 7" fill="none" stroke="#8a5817" stroke-width="1.3"/></g>`)
    .join("");
  svg("bell", 240, 290,
    `<path d="M120 4a15 15 0 1 1-.1 0ZM120 12a7 7 0 1 0 .1 0Z" fill="url(#metal)" fill-rule="evenodd"/>
     <path d="M102 42C102 30 138 30 138 42Z" fill="url(#metal)"/>
     <path id="body" d="M120 36C78 36 64 62 62 100 60 148 48 196 18 232 12 242 20 248 30 250H210C220 248 228 242 222 232 192 196 180 148 178 100 176 62 162 36 120 36Z" fill="url(#metal)"/>
     <path d="M120 36C78 36 64 62 62 100 60 148 48 196 18 232 12 242 20 248 30 250H210C220 248 228 242 222 232 192 196 180 148 178 100 176 62 162 36 120 36Z" fill="url(#shade)"/>
     <path d="${bands}" fill="none" stroke="#6f430f" stroke-width="3.4" opacity=".75"/>
     <path d="${bands}" fill="none" stroke="#ffe9b0" stroke-width="1.3" transform="translate(0 -2)" opacity=".85"/>
     <g fill="none" stroke="#6f430f" stroke-width="2.6" stroke-linecap="round" opacity=".8">${scroll(88, 52, 14, 9)}${scroll(192, 76, 23, 13)}</g>
     <g fill="none" stroke="#ffeab5" stroke-width="1.1" stroke-linecap="round" opacity=".9" transform="translate(-.8 -1.2)">${scroll(88, 52, 14, 9)}${scroll(192, 76, 23, 13)}</g>
     ${emblem}
     <g fill="url(#bead)" stroke="#7d4e13" stroke-width="1"><circle cx="112" cy="154" r="6.5"/><circle cx="128" cy="154" r="6.5"/><circle cx="120" cy="142" r="6.5"/></g>
     <ellipse cx="120" cy="243" rx="104" ry="25" fill="url(#metal)"/>
     <ellipse cx="120" cy="241" rx="104" ry="24" fill="none" stroke="#ffedbd" stroke-width="1.4" opacity=".7"/>
     <ellipse cx="120" cy="246" rx="91" ry="17.5" fill="url(#hollow)"/>
     <path d="M120 236V262" stroke="#8a5817" stroke-width="5"/>
     <circle cx="120" cy="268" r="14" fill="url(#bead)"/>`,
    `<linearGradient id="metal">${stops(METAL)}</linearGradient>
     <linearGradient id="shade" x2="0" y2="1"><stop stop-color="#fff3cf" stop-opacity=".38"/><stop offset=".3" stop-color="#fff3cf" stop-opacity="0"/><stop offset=".72" stop-color="#5a3308" stop-opacity="0"/><stop offset="1" stop-color="#5a3308" stop-opacity=".42"/></linearGradient>
     <linearGradient id="relief" x2="0" y2="1"><stop stop-color="#ffe9ae"/><stop offset="1" stop-color="#c58a30"/></linearGradient>
     <radialGradient id="bead" cx=".36" cy=".3" r=".8"><stop stop-color="#fff3cc"/><stop offset=".4" stop-color="#e2ab49"/><stop offset="1" stop-color="#7a4b10"/></radialGradient>
     <radialGradient id="hollow" cx=".5" cy=".1" r=".8"><stop stop-color="#2a1404"/><stop offset="1" stop-color="#7d4c12"/></radialGradient>`);
}

// ---- Baubles --------------------------------------------------------------
{
  const arm = "M0 0V-40M0-14l-9-8M0-14l9-8M0-25l-8-7M0-25l8-7";
  const flake = [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="${arm}"/>`).join("");
  const dots = Array.from({ length: 12 }, (_, i) => `<circle cx="${n(Math.sin((i * Math.PI) / 6) * 51)}" cy="${n(Math.cos((i * Math.PI) / 6) * 51)}" r="2.3"/>`).join("");
  const bauble = (name, colours, trim, pattern) =>
    svg(name, 160, 190,
      `<path d="M80 3a9 9 0 1 1-.1 0ZM80 7a5 5 0 1 0 .1 0Z" fill="#a8741f" fill-rule="evenodd"/>
       <circle cx="80" cy="112" r="74" fill="url(#ball)"/>
       ${pattern}
       <circle cx="80" cy="112" r="74" fill="url(#rim)"/>
       <ellipse cx="54" cy="76" rx="20" ry="12" transform="rotate(-42 54 76)" fill="#fff" opacity=".5" filter="url(#soft)"/>
       <path d="M64 24C64 19 96 19 96 24V42C90 46 70 46 64 42Z" fill="url(#cap)"/><path d="M70 23V43M77 22V44M84 22V44M91 23V43" stroke="#7a4b10" stroke-width="1" opacity=".6"/>`,
      `<radialGradient id="ball" cx=".36" cy=".3" r=".78">${stops(colours)}</radialGradient>
       <radialGradient id="rim" cx=".5" cy=".5" r=".5"><stop offset=".78" stop-color="${trim}" stop-opacity="0"/><stop offset="1" stop-color="${trim}" stop-opacity=".55"/></radialGradient>
       <linearGradient id="cap">${stops(METAL)}</linearGradient>
       <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5"/></filter>`);
  const engraved = `<g transform="translate(80 114)"><g fill="none" stroke="#8a5817" stroke-width="3.6" stroke-linecap="round" opacity=".55">${flake}</g><g fill="none" stroke="#fff2c8" stroke-width="1.7" stroke-linecap="round" transform="translate(-.8 -1)">${flake}</g><g fill="#fff2c8" opacity=".9">${dots}</g></g>`;
  bauble("bauble-gold", [[0, "#fff2c4"], [0.3, "#eebf5e"], [0.68, "#bd7f26"], [1, "#6e430e"]], "#5a3308", engraved);
  bauble("bauble-ruby", [[0, "#ff9a88"], [0.25, "#d9222d"], [0.68, "#9c0f1c"], [1, "#52060f"]], "#38030a",
    `<g fill="none" stroke="#f0c469" stroke-linecap="round"><path d="M9 94Q80 124 151 94M9 130Q80 160 151 130" stroke-width="2.4"/><path d="M14 112${Array.from({ length: 11 }, (_, i) => `L${n(20 + i * 12)} ${n(112 + Math.sin(((i + 0.5) / 11) * Math.PI) * 15 + (i % 2 ? 8 : -8))}`).join("")}L146 112" stroke-width="1.8" stroke-linejoin="round"/></g>`);
}

// ---- Satin bows -----------------------------------------------------------
const bow = (name, [light, main, deep]) =>
  svg(name, 300, 260,
    `<path d="M140 92C120 140 92 176 44 236L72 230 82 256C122 204 146 156 156 100Z" fill="url(#tail)"/>
     <path d="M160 92C178 140 208 176 254 230L226 228 218 256C178 206 156 156 144 100Z" fill="url(#tail)"/>
     <path d="M150 84C124 28 62 2 26 18 4 30 8 92 28 116 60 132 122 118 150 84Z" fill="url(#loopL)"/>
     <path d="M150 84C176 28 238 2 274 18 296 30 292 92 272 116 240 132 178 118 150 84Z" fill="url(#loopR)"/>
     <path d="M150 84C116 62 66 46 36 58 28 76 30 94 40 102 74 106 120 98 150 84Z" fill="${deep}" opacity=".72"/>
     <path d="M150 84C184 62 234 46 264 58 272 76 270 94 260 102 226 106 180 98 150 84Z" fill="${deep}" opacity=".72"/>
     <path d="M150 84C122 46 78 22 40 24M150 84C178 46 222 22 260 24M140 104C124 146 104 178 74 220M160 104C176 146 196 178 226 218" fill="none" stroke="${light}" stroke-width="2.4" stroke-linecap="round" opacity=".6"/>
     <path d="M132 66C142 58 158 58 168 66 174 80 174 94 168 106 158 113 142 113 132 106 126 94 126 80 132 66Z" fill="url(#knot)"/>
     <path d="M141 68C138 82 138 94 142 106M158 68C162 82 161 94 157 106" fill="none" stroke="${deep}" stroke-width="2" opacity=".6" stroke-linecap="round"/>`,
    `<linearGradient id="loopL" x2="1" y2=".6">${stops([[0, deep], [0.3, main], [0.55, light], [0.78, main], [1, deep]])}</linearGradient>
     <linearGradient id="loopR" x1="1" x2="0" y2=".6">${stops([[0, deep], [0.3, main], [0.55, light], [0.78, main], [1, deep]])}</linearGradient>
     <linearGradient id="tail" x2="0" y2="1">${stops([[0, deep], [0.35, main], [0.6, light], [1, main]])}</linearGradient>
     <linearGradient id="knot">${stops([[0, deep], [0.4, light], [0.65, main], [1, deep]])}</linearGradient>`);
bow("bow-ruby", ["#ee4a50", "#c4161f", "#780a14"]);
bow("bow-gold", ["#fff0bf", "#dba545", "#8a5817"]);

// ---- Envelope and wax seal ------------------------------------------------
const WAX = "M50 4c9-3 15 5 22 8s15 4 18 12-2 14 0 22 5 15 0 22-13 8-18 14-11 14-20 13-13-6-21-7-17-1-22-8 1-15-2-23-7-14-3-22 13-8 19-14S41 7 50 4z";
const TREE = "M50 27l9 12h-5l9 12h-6l11 15H53v8h-6v-8H32l11-15h-6l9-12h-5z";
const seal = `<path d="${WAX}" fill="url(#wax)"/><path d="${WAX}" fill="none" stroke="#fff0bf" stroke-width="1.2" opacity=".6" transform="translate(2.5 2)scale(.95)"/><circle cx="50" cy="50" r="31" fill="#9a6419"/><circle cx="50.8" cy="51" r="30" fill="url(#dish)"/><path d="${TREE}" fill="#8a5817"/><path d="${TREE}" fill="#ffe9ae" transform="translate(-1 -1.4)"/>`;
const sealDefs = `<linearGradient id="wax" x2="1" y2="1">${stops([[0, "#f6d07c"], [0.5, "#cf9434"], [1, "#8d5b18"]])}</linearGradient><linearGradient id="dish" x2="1" y2="1">${stops([[0, "#bd8027"], [1, "#e9b95c"]])}</linearGradient>`;
svg("seal", 100, 100, seal, sealDefs);

svg("envelope", 600, 400,
  `<rect width="600" height="400" rx="12" fill="url(#front)"/>
   <path d="M4 396L250 190M596 396L350 190" stroke="#6d0a13" stroke-width="2" opacity=".55"/>
   <path d="M0 12Q0 0 12 0H588Q600 0 600 12L318 226Q300 240 282 226Z" fill="#5c0710" opacity=".35" transform="translate(0 7)"/>
   <path d="M0 12Q0 0 12 0H588Q600 0 600 12L318 226Q300 240 282 226Z" fill="url(#flap)"/>
   <path d="M20 14H580L312 216Q300 225 288 216Z" fill="none" stroke="#e5b860" stroke-width="1.6"/>
   <g transform="translate(240 168)scale(1.2)">${seal}</g>`,
  `${sealDefs}<linearGradient id="front" x2="0" y2="1">${stops([[0, "#a81420"], [1, "#8d0f1a"]])}</linearGradient><linearGradient id="flap" x2="0" y2="1">${stops([[0, "#cf2430"], [1, "#a81420"]])}</linearGradient>`);

// ---- Cursors --------------------------------------------------------------
svg("cursor", 32, 32,
  `<path d="M4 3V24.5L9.6 19.6 13 27.6 17.4 25.7 14 17.9 21.4 17.4Z" fill="url(#ruby)" stroke="#fff8ea" stroke-width="3.4" stroke-linejoin="round"/><path d="M4 3V24.5L9.6 19.6 13 27.6 17.4 25.7 14 17.9 21.4 17.4Z" fill="url(#ruby)" stroke="#b07a22" stroke-width="1.3" stroke-linejoin="round"/>`,
  `<linearGradient id="ruby" x2="1" y2="1">${stops([[0, "#e5303a"], [1, "#8d0f1a"]])}</linearGradient>`);
const GLOVE = "M9 5a2.5 2.5 0 0 1 5 0V12.6a2.3 2.3 0 0 1 3.7 1 2.3 2.3 0 0 1 3.7.8 2.2 2.2 0 0 1 3.6 1.7V20c0 2.6-.8 4-2 5.6H11.4C9 22.8 7 20 5.2 17.2c-1.2-2 1.2-3.9 2.9-2.3L9 15.7Z";
svg("pointer", 32, 32,
  `<path d="${GLOVE}" fill="none" stroke="#fff8ea" stroke-width="3.2" stroke-linejoin="round"/><path d="${GLOVE}" fill="url(#ruby)" stroke="#7d0a14" stroke-width="1.1" stroke-linejoin="round"/><path d="M14 12.6V17M17.7 13.6V17.5M21.4 14.4V18" stroke="#7d0a14" stroke-width="1" stroke-linecap="round"/><rect x="9.5" y="24.5" width="15" height="6" rx="3" fill="#fff8ea" stroke="#b07a22" stroke-width="1.1"/>`,
  `<linearGradient id="ruby" x2="1" y2="1">${stops([[0, "#e5303a"], [1, "#a81420"]])}</linearGradient>`);

// ---- Logo: a letter sealed with holly --------------------------------------
{
  const leaf = "M0 0C1.6-3 3.2-2.6 4-5 5.8-3.2 8-3.8 9.6-6 11-3.6 13.4-3.2 17 0 13.4 3.2 11 3.6 9.6 6 8 3.8 5.8 3.2 4 5 3.2 2.6 1.6 3 0 0Z";
  const logo = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#b3131e"/><rect x="6" y="13" width="52" height="38" rx="5" fill="#fff6e4"/><path d="M8 15.5L32 35 56 15.5" fill="none" stroke="#d29a3c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><g transform="translate(32 34)scale(1.3)translate(-32 -35.5)"><g fill="#1f5236"><path transform="translate(31 34)rotate(196)" d="${leaf}"/><path transform="translate(33 34)rotate(-16)" d="${leaf}"/></g><g fill="#cf1a26" stroke="#fff6e4" stroke-width="1.2"><circle cx="28.3" cy="35" r="4.3"/><circle cx="35.7" cy="35" r="4.3"/><circle cx="32" cy="41" r="4.3"/></g></g></svg>`;
  writeFileSync("app/icon.svg", logo);
}
