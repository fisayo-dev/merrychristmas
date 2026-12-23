"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[80dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="font-display text-4xl">The sleigh got stuck</h1>
      <p className="mt-3 text-cream/85">Give it a moment, then try again.</p>
      <button type="button" className="btn mt-8" onClick={reset}>Try again</button>
    </main>
  );
}
