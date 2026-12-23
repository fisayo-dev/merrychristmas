"use client";

import { useEffect, useSyncExternalStore } from "react";
import { audioStore, playUnlessMuted, skipSong, toggleMusic } from "@/lib/client/audio";

export function MusicPlayer() {
  const { playing, title } = useSyncExternalStore(
    audioStore.subscribe,
    audioStore.get,
    audioStore.get,
  );

  useEffect(() => {
    const start = (event: Event) => {
      // The player's own buttons decide for themselves.
      if ((event.target as Element).closest?.("[data-player]")) return;
      playUnlessMuted();
      window.removeEventListener("click", start);
    };
    window.addEventListener("click", start);
    return () => window.removeEventListener("click", start);
  }, []);

  return (
    <div
      data-player
      className="fixed bottom-4 right-4 z-40 flex items-center rounded-full bg-night/85 text-sm text-cream shadow-lg ring-1 ring-gold/40 backdrop-blur"
    >
      <button
        type="button"
        onClick={toggleMusic}
        aria-pressed={playing}
        aria-label="Christmas music"
        className="grid size-11 place-items-center rounded-full transition-transform hover:scale-110"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M9 18V6l10-2v12" />
          <circle cx="6.5" cy="18" r="2.5" fill="currentColor" />
          <circle cx="16.5" cy="16" r="2.5" fill="currentColor" />
          {!playing && <path d="M3 3l18 18" stroke="#f0b95b" strokeWidth="2.2" />}
        </svg>
      </button>
      {playing && (
        <>
          <span className="hidden sm:inline">{title}</span>
          <button
            type="button"
            onClick={skipSong}
            aria-label={`Next song. Now playing ${title}`}
            className="grid size-11 place-items-center rounded-full transition-transform hover:translate-x-0.5"
          >
            <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
              <path d="M5 5.5v13l9-6.5zM16 5.5h2.6v13H16z" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
