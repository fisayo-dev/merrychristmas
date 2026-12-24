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
  expect(countdown(new Date(2026, 11, 23, 21, 30))).toEqual({ days: 1, hours: 2, minutes: 30, seconds: 0 });
  expect(countdown(new Date(2026, 11, 24, 23, 58, 45))).toEqual({ days: 0, hours: 0, minutes: 1, seconds: 15 });
  expect(countdown(new Date(2026, 11, 25))).toBe("Christmas Day");
  expect(countdown(new Date(2026, 11, 26))).toBe("Boxing Day");
  expect(countdown(new Date(2026, 11, 27))).toBeNull();
  expect(countdown(new Date(2026, 11, 31, 23, 59))).toBeNull();
  expect(countdown(new Date(2027, 0, 1))).toMatchObject({ days: 358 });
});
