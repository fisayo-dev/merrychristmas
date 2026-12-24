import Image from "next/image";

/** Everything scripts/draw-art.mjs draws, with its natural size. */
const ART = {
  garland: [900, 640],
  cluster: [620, 360],
  snowy: [640, 420],
  sprig: [400, 200],
  bell: [240, 290],
  "bauble-gold": [160, 190],
  "bauble-ruby": [160, 190],
  "bow-ruby": [300, 260],
  "bow-gold": [300, 260],
  seal: [100, 100],
} as const;

/** Decorative, so it never speaks to screen readers or gets in the way of a click. */
export function Art({ name, className = "" }: { name: keyof typeof ART; className?: string }) {
  const [width, height] = ART[name];
  return (
    <Image
      src={`/art/${name}.svg`}
      width={width}
      height={height}
      alt=""
      loading="eager"
      unoptimized
      draggable={false}
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
