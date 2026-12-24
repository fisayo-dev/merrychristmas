"use client";

import { useRouter } from "next/navigation";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { Art } from "./art";

/**
 * The page behind is inert rather than this being a native modal, so the
 * music button outside both stays within reach.
 */
export function Popup({ label, children }: { label: string; children: ReactNode }) {
  const router = useRouter();
  const card = useRef<HTMLDivElement>(null);

  // Next.js keeps this alive after closing, so put the page back on the way out.
  useLayoutEffect(() => {
    const { style } = document.documentElement;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.isComposing) router.replace("/", { scroll: false });
    };
    style.overflow = "hidden";
    card.current?.focus({ preventScroll: true });
    window.addEventListener("keydown", close);
    return () => {
      style.overflow = "";
      window.removeEventListener("keydown", close);
    };
  }, [router]);

  return (
    <div className="veil fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-[#4a1c12]/45">
      <div className="flex min-h-full items-center justify-center px-3 pb-20 pt-16 sm:px-6">
        <div
          ref={card}
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          className="paper settle w-full max-w-xl px-7 pb-10 pt-16 !outline-none sm:px-14 sm:pb-12 sm:pt-20"
        >
          <Art name="sprig" className="absolute left-1/2 top-0 w-60 max-w-none -translate-x-1/2 -translate-y-[45%] drop-shadow-[0_8px_8px_#6b451c55] sm:w-72" />
          <button
            type="button"
            aria-label="Close"
            onClick={() => router.replace("/", { scroll: false })}
            className="absolute right-4 top-4 grid size-11 place-items-center rounded-full text-wine transition-transform duration-300 hover:rotate-90"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden>
              <path d="M5 5l14 14M19 5L5 19" />
            </svg>
          </button>
          {children}
        </div>
      </div>
    </div>
  );
}
