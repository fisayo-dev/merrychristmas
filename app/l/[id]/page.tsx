import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Envelope } from "@/components/envelope";
import { OpenLetter } from "@/components/open-letter";
import { isLetterId } from "@/lib/letter";
import { getDb } from "@/lib/server/db";
import { getSalt } from "@/lib/server/letters";

// The same for every letter, so previews never give anything away.
export const metadata: Metadata = {
  title: "A letter is waiting",
  description: "Someone wrote you a Christmas letter. You’ll need their passcode to open it.",
  openGraph: {
    title: "A letter is waiting for you",
    // Setting openGraph here drops the inherited image, so name it again.
    images: { url: "/opengraph-image", width: 1200, height: 630 },
    description: "Someone wrote you a Christmas letter. You’ll need their passcode to open it.",
  },
  robots: { index: false, follow: false },
};

export default function LetterPage({ params }: PageProps<"/l/[id]">) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-28 pt-24">
      <Suspense
        fallback={
          <div className="mx-auto max-w-md pt-16">
            <Envelope name="xxx" />
          </div>
        }
      >
        <SealedLetter params={params} />
      </Suspense>
    </main>
  );
}

async function SealedLetter({ params }: Pick<PageProps<"/l/[id]">, "params">) {
  const { id } = await params;
  const salt = isLetterId(id) ? await getSalt(getDb(), id) : null;
  if (!salt) notFound();
  return <OpenLetter id={id} salt={salt} />;
}
