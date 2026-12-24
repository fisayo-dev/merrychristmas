"use client";

import { useSyncExternalStore } from "react";
import { countdown } from "@/lib/countdown";

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}

const plural = (count: number, unit: string) => `${count} ${unit}${count === 1 ? "" : "s"}`;

function text() {
  const left = countdown(new Date());
  if (left.season === "christmas") return "It’s Christmas Day";
  const parts = [plural(left.hours, "hour"), plural(left.minutes, "minute")];
  if (left.season === "waiting" && left.days > 0) {
    parts.unshift(plural(left.days, "day"));
    if (left.days > 6) parts.length = 1;
  }
  return `${parts.join(", ")} to Christmas`;
}

export function Countdown() {
  const label = useSyncExternalStore(subscribe, text, () => "");
  return <p className="mt-8 min-h-7 text-lg tabular-nums text-fir">{label}</p>;
}
