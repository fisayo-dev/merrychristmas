import type { Letter } from "@/lib/letter";
import { Art } from "./art";
import { Avatar } from "./avatar";

export function LetterPaper({ letter }: { letter: Letter }) {
  return (
    <article className="paper px-8 pb-10 pt-20 sm:px-16 sm:pb-14 sm:pt-24">
      <Art name="sprig" className="absolute left-1/2 top-0 w-72 max-w-none -translate-x-1/2 -translate-y-[45%] drop-shadow-[0_8px_8px_#6b451c55]" />
      <h1 className="font-display text-4xl text-ruby [overflow-wrap:anywhere]">Dear {letter.to},</h1>
      <p className="mt-5 whitespace-pre-wrap text-lg leading-8 [overflow-wrap:anywhere]">{letter.message}</p>
      <footer className="mt-8 flex items-center gap-4">
        <Avatar id={letter.avatar} className="size-16 shrink-0" />
        <p>
          With love,
          <span className="block font-script text-5xl leading-tight text-wine [overflow-wrap:anywhere]">{letter.from}</span>
        </p>
      </footer>
    </article>
  );
}
