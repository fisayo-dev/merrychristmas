import type { Letter } from "@/lib/letter";
import { Avatar } from "./avatar";

export function LetterPaper({ letter }: { letter: Letter }) {
  return (
    <article className="paper px-7 py-9 sm:px-12 sm:py-12">
      <h1 className="font-display text-3xl text-berry [overflow-wrap:anywhere]">Dear {letter.to},</h1>
      <p className="mt-5 whitespace-pre-wrap text-lg leading-8 [overflow-wrap:anywhere]">{letter.message}</p>
      <footer className="mt-8 flex items-center gap-4">
        <Avatar id={letter.avatar} className="size-16 shrink-0" />
        <p>
          With love,
          <span className="block font-display text-2xl text-berry [overflow-wrap:anywhere]">{letter.from}</span>
        </p>
      </footer>
    </article>
  );
}
