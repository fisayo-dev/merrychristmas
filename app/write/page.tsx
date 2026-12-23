import type { Metadata } from "next";
import { WriteLetter } from "@/components/write-letter";

export const metadata: Metadata = {
  title: "Write a letter",
  alternates: { canonical: "/write" },
};

export default function WritePage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-28 pt-24">
      <WriteLetter />
    </main>
  );
}
