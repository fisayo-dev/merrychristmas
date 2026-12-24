import { drawing, shareImage, shareSize } from "@/lib/share-art";

export const alt = "Golden bells and evergreen around the words Wish someone a Merry Christmas";
export const size = shareSize;
export const contentType = "image/png";

export default async function Image() {
  return shareImage(
    <>
      {await drawing("bell", 172, 208, { left: 178, top: 100, transform: "rotate(-20deg)" })}
      {await drawing("bell", 192, 232, { left: 44, top: 124, transform: "rotate(11deg)" })}
      {await drawing("bow-ruby", 190, 165, { left: 104, top: 52 })}
      <div style={{ position: "absolute", left: 861, top: 60, width: 1, height: 92, background: "#a8701c" }} />
      <div style={{ position: "absolute", left: 1021, top: 100, width: 1, height: 118, background: "#a8701c" }} />
      {await drawing("bauble-ruby", 72, 86, { left: 826, top: 148 })}
      {await drawing("bauble-gold", 116, 138, { left: 964, top: 214 })}
      {await drawing("garland", 640, 455, { left: 560, top: 0 })}
      {await drawing("bow-gold", 156, 135, { left: 1006, top: 12, transform: "rotate(12deg)" })}
      {await drawing("cluster", 420, 244, { left: 0, top: 0 })}
      {await drawing("snowy", 280, 184, { left: 920, top: 446 })}
      <div style={{ position: "absolute", left: 0, top: 176, width: 1200, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ fontFamily: "Whisper", fontSize: 76, lineHeight: 1, color: "#8f5f17" }}>Wish someone a</div>
        <div style={{ fontSize: 126, lineHeight: 0.95, marginTop: 6 }}>Merry</div>
        <div style={{ fontSize: 158, lineHeight: 0.9 }}>Christmas</div>
      </div>
    </>,
  );
}
