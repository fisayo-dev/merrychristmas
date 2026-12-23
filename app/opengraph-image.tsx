import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { shareScene } from "@/lib/share-art";

export const alt = "Three snowmen on a snowy night, under the words Merry Christmas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const font = await readFile(join(process.cwd(), "assets/BerkshireSwash-Regular.ttf"));
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", justifyContent: "center" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shareScene} width={1200} height={630} alt="" style={{ position: "absolute", inset: 0 }} />
        <div style={{ marginTop: 70, fontSize: 132, fontFamily: "Berkshire", color: "#fbf3e2" }}>
          Merry Christmas
        </div>
      </div>
    ),
    { ...size, fonts: [{ name: "Berkshire", data: font, weight: 400, style: "normal" }] },
  );
}
