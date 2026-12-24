"use client";

import { Fragment, useSyncExternalStore } from "react";
import { countdown } from "@/lib/countdown";

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

const CHRISTMAS = "christmas";

/** "09:26:41", with the days in front while there are any. */
function clock() {
  const left = countdown(new Date());
  if (!left) return CHRISTMAS;
  const { days, hours, minutes, seconds } = left;
  return [...(days ? [days] : []), hours, minutes, seconds]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");
}

export function Countdown() {
  const time = useSyncExternalStore(subscribe, clock, () => "");
  if (time === CHRISTMAS) {
    return <p className="mt-8 flex h-14 items-center text-xl text-fir">It’s Christmas Day</p>;
  }
  return (
    <div role="timer" aria-label="Time until Christmas" className="mt-8 flex h-14 items-center gap-2 text-fir">
      {time && time.split(":").map((part, index) => (
        <Fragment key={index}>
          {index > 0 && <span className="pb-1 text-2xl text-bronze">:</span>}
          <span className="grid h-14 min-w-14 place-items-center rounded-lg bg-paper px-2.5 text-3xl font-medium lining-nums tabular-nums shadow-[0_8px_18px_-8px_#6b451c66] ring-1 ring-gold">
            {part}
          </span>
        </Fragment>
      ))}
    </div>
  );
}
