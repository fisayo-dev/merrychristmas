export type Countdown =
  | { season: "waiting"; days: number; hours: number; minutes: number }
  | { season: "eve"; hours: number; minutes: number }
  | { season: "christmas" };

/** Counts to midnight on 25 December, in the visitor's own time zone. */
export function countdown(now: Date): Countdown {
  const month = now.getMonth();
  const date = now.getDate();
  if (month === 11 && date === 25) return { season: "christmas" };

  const year = now.getFullYear() + (month === 11 && date > 25 ? 1 : 0);
  const left = new Date(year, 11, 25).getTime() - now.getTime();
  const minutes = Math.ceil(left / 60_000);
  const parts = { hours: Math.floor(minutes / 60) % 24, minutes: minutes % 60 };
  const days = Math.floor(minutes / 1440);
  return month === 11 && date === 24
    ? { season: "eve", ...parts }
    : { season: "waiting", days, ...parts };
}
