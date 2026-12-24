export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };

/** Time until 25 December in the visitor's own time zone, or null on the day itself. */
export function countdown(now: Date): TimeLeft | null {
  const month = now.getMonth();
  const date = now.getDate();
  if (month === 11 && date === 25) return null;

  const year = now.getFullYear() + (month === 11 && date > 25 ? 1 : 0);
  const seconds = Math.ceil((new Date(year, 11, 25).getTime() - now.getTime()) / 1000);
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
