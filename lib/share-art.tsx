import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { CSSProperties, ReactNode } from "react";
import { ImageResponse } from "next/og";

export const shareSize = { width: 1200, height: 630 };

async function art(name: string) {
  const file = await readFile(join(process.cwd(), "public/art", `${name}.svg`), "base64");
  return `data:image/svg+xml;base64,${file}`;
}

/** Places a drawing from public/art on a share image. */
export async function drawing(name: string, width: number, height: number, style: CSSProperties) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={name + style.left} src={await art(name)} width={width} height={height} alt="" style={{ position: "absolute", ...style }} />
  );
}

/** Ivory paper framed in evergreen, matching the site. */
export async function shareImage(children: ReactNode) {
  const [elsie, whisper] = await Promise.all(
    ["Elsie", "Whisper"].map((font) => readFile(join(process.cwd(), "assets", `${font}-Regular.ttf`))),
  );
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          position: "relative",
          fontFamily: "Elsie",
          color: "#c4161f",
          backgroundColor: "#fbf7f1",
          backgroundImage: "radial-gradient(circle at 50% 50%, #fffdfa, #fbf7f1 52%, #f3ebe0)",
        }}
      >
        {children}
      </div>
    ),
    {
      ...shareSize,
      fonts: [
        { name: "Elsie", data: elsie, weight: 400, style: "normal" },
        { name: "Whisper", data: whisper, weight: 400, style: "normal" },
      ],
    },
  );
}
