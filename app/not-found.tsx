import Link from "next/link";
import { Tree } from "@/components/scenery";

export default function NotFound() {
  return (
    <main className="flex min-h-[80dvh] flex-col items-center justify-center px-6 pt-20 text-center">
      <Tree className="w-44" />
      <h1 className="mt-6 font-display text-4xl">Lost in the snow</h1>
      <p className="mt-3 text-cream/85">There’s no letter here. Check the link you were sent.</p>
      <Link href="/" className="btn mt-8">Back home</Link>
    </main>
  );
}
