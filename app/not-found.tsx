import Link from "next/link";
import { Art } from "@/components/art";

export default function NotFound() {
  return (
    <main className="relative z-10 flex min-h-[80dvh] flex-col items-center justify-center px-6 pt-20 text-center">
      <Art name="sprig" className="w-72 drop-shadow-[0_8px_8px_#6b451c44]" />
      <h1 className="mt-6 font-display text-5xl text-ruby">Lost in the snow</h1>
      <p className="mt-3 text-bark">There’s no letter here. Check the link you were sent.</p>
      <Link href="/" className="btn mt-8">Back home</Link>
    </main>
  );
}
