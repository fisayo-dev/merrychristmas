import { drawing, shareImage, shareSize } from "@/lib/share-art";

export const alt = "A ruby envelope sealed with gold wax, under the words A letter is waiting for you";
export const size = shareSize;
export const contentType = "image/png";

/** One picture for every letter, so a preview never gives anything away. */
export default async function Image() {
  return shareImage(
    <>
      {await drawing("garland", 560, 398, { left: 640, top: 0 })}
      {await drawing("cluster", 400, 232, { left: 0, top: 0 })}
      {await drawing("snowy", 330, 217, { left: 870, top: 413 })}
      {await drawing("envelope", 480, 320, { left: 90, top: 206, transform: "rotate(-6deg)" })}
      <div style={{ position: "absolute", left: 620, top: 246, display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: 100, lineHeight: 1 }}>A letter</div>
        <div style={{ fontSize: 100, lineHeight: 1 }}>is waiting</div>
        <div style={{ fontFamily: "Whisper", fontSize: 76, lineHeight: 1.1, color: "#8f5f17" }}>for you</div>
      </div>
    </>,
  );
}
