import Link from "next/link";
import { Countdown } from "@/components/countdown";
import { Hills } from "@/components/scenery";
import { Snowmen } from "@/components/snowmen";

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-col overflow-hidden">
      <div aria-hidden className="absolute right-[9%] top-[4.25rem] sm:right-[12%] sm:top-[13%] size-[clamp(52px,8vw,104px)] rounded-full bg-[#fdf3d3] shadow-[0_0_70px_18px_#fdf3d340]" />
      <Hills />
      <div className="relative z-10 px-6 pt-[clamp(6rem,17vh,10rem)] text-center">
        <Countdown />
        <h1 className="mx-auto mt-3 max-w-4xl text-balance font-display text-[clamp(2.7rem,8.5vw,5.75rem)] leading-[1.05] drop-shadow-lg">
          Someone’s hoping to hear from you
        </h1>
        <Link href="/write" className="btn mt-8 !min-h-14 !px-9 text-lg">
          Write a letter
        </Link>
      </div>
      <div className="relative z-10 mx-auto mt-auto w-[min(92vw,33rem)] pb-[clamp(1.5rem,5vh,3rem)] pt-10 [@media(max-height:760px)]:w-[min(80vw,24rem)]">
        <Snowmen />
      </div>
    </main>
  );
}
