import type { Metadata } from "next";
import { Popup } from "@/components/popup";
import { WriteLetter } from "@/components/write-letter";

export const metadata: Metadata = {
  title: "Write a letter",
  alternates: { canonical: "/write" },
};

export default function WritePage() {
  return (
    <Popup label="Write a letter">
      <WriteLetter />
    </Popup>
  );
}
