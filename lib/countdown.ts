export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number };

/**
 * Time until 25 December in the visitor's own time zone. The two holidays go by
 * name, then there is nothing to show until the new year starts a fresh count.
 */
export function countdown(now: Date): TimeLeft | "Christmas Day" | "Boxing Day" | null {
  const date = now.getDate();
  if (now.getMonth() === 11 && date >= 25) {
    if (date === 25) return "Christmas Day";
    return date === 26 ? "Boxing Day" : null;
  }

  const seconds = Math.ceil((new Date(now.getFullYear(), 11, 25).getTime() - now.getTime()) / 1000);
  return {
    days: Math.floor(seconds / 86_400),
    hours: Math.floor(seconds / 3600) % 24,
    minutes: Math.floor(seconds / 60) % 60,
    seconds: seconds % 60,
  };
}
