import { expect, test } from "vitest";
import { countdown } from "@/lib/countdown";
import { parseChords, parseMelody, SONGS, songBeats } from "@/lib/songs";

test.each(SONGS)("$title has full bars and matching chords", (song) => {
  const bars = song.melody.split(/[|\n]/).map((bar) => bar.trim()).filter(Boolean);
  for (const bar of bars) {
    const beats = bar.split(/\s+/).reduce((sum, note) => sum + Number(note.split(":")[1]), 0);
    expect(beats, bar).toBe(song.beatsPerBar);
  }
  const chords = parseChords(song).reduce((sum, chord) => sum + chord.beats, 0);
  expect(chords).toBe(songBeats(song));
  for (const { midi } of parseMelody(song)) {
    if (midi !== null) expect(midi).toBeGreaterThanOrEqual(60);
  }
});

test("countdown", () => {
  expect(countdown(new Date(2026, 11, 23, 21, 30))).toEqual({ season: "waiting", days: 1, hours: 2, minutes: 30 });
  expect(countdown(new Date(2026, 11, 24, 23, 59))).toEqual({ season: "eve", hours: 0, minutes: 1 });
  expect(countdown(new Date(2026, 11, 25, 12))).toEqual({ season: "christmas" });
  expect(countdown(new Date(2026, 11, 26))).toMatchObject({ season: "waiting", days: 364 });
});
