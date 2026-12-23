/*
 * Traditional carols, all in the public domain, written out by hand.
 * Melody: "note:beats", "-" is a rest. Chords: "name:beats".
 */
export type Song = {
  title: string;
  bpm: number;
  beatsPerBar: 3 | 4;
  melody: string;
  chords: string;
};

export type Note = { midi: number | null; start: number; beats: number };
export type Chord = { notes: number[]; start: number; beats: number };

export const SONGS: Song[] = [
  {
    title: "Jingle Bells",
    bpm: 168,
    beatsPerBar: 4,
    melody: `
      B4:1 B4:1 B4:2 | B4:1 B4:1 B4:2 | B4:1 D5:1 G4:1.5 A4:.5 | B4:4
      C5:1 C5:1 C5:1.5 C5:.5 | C5:1 B4:1 B4:1 B4:.5 B4:.5 | B4:1 A4:1 A4:1 B4:1 | A4:2 D5:2
      B4:1 B4:1 B4:2 | B4:1 B4:1 B4:2 | B4:1 D5:1 G4:1.5 A4:.5 | B4:4
      C5:1 C5:1 C5:1.5 C5:.5 | C5:1 B4:1 B4:1 B4:.5 B4:.5 | D5:1 D5:1 C5:1 A4:1 | G4:4`,
    chords: "G:16 C:4 G:4 A:4 D:4 G:16 C:4 G:4 D:4 G:4",
  },
  {
    title: "Silent Night",
    bpm: 92,
    beatsPerBar: 3,
    melody: `
      G4:1.5 A4:.5 G4:1 | E4:3 | G4:1.5 A4:.5 G4:1 | E4:3
      D5:2 D5:1 | B4:3 | C5:2 C5:1 | G4:3
      A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3
      A4:2 A4:1 | C5:1.5 B4:.5 A4:1 | G4:1.5 A4:.5 G4:1 | E4:3
      D5:2 D5:1 | F5:1.5 D5:.5 B4:1 | C5:3 | E5:3
      C5:1.5 G4:.5 E4:1 | G4:1.5 F4:.5 D4:1 | C4:3 | -:3`,
    chords: "C:12 G:6 C:6 F:6 C:6 F:6 C:6 G:6 C:6 C:3 G:3 C:6",
  },
  {
    title: "Deck the Halls",
    bpm: 138,
    beatsPerBar: 4,
    melody: `
      C5:1.5 Bb4:.5 A4:1 G4:1 | F4:1 G4:1 A4:1 F4:1 | G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 | F4:1 E4:1 F4:2
      C5:1.5 Bb4:.5 A4:1 G4:1 | F4:1 G4:1 A4:1 F4:1 | G4:.5 A4:.5 Bb4:.5 G4:.5 A4:1.5 G4:.5 | F4:1 E4:1 F4:2
      G4:1.5 A4:.5 Bb4:1 G4:1 | A4:1.5 Bb4:.5 C5:1 G4:1 | A4:.5 B4:.5 C5:1 D5:.5 E5:.5 F5:1 | E5:1 D5:1 C5:2
      C5:1.5 Bb4:.5 A4:1 G4:1 | F4:1 G4:1 A4:1 F4:1 | D5:.5 D5:.5 D5:.5 D5:.5 C5:1.5 Bb4:.5 | A4:1 G4:1 F4:2`,
    chords: `
      F:8 C:2 F:2 F:1 C:1 F:2
      F:8 C:2 F:2 F:1 C:1 F:2
      C:4 F:4 F:4 C:1 G:1 C:2
      F:8 Bb:2 F:2 F:1 C:1 F:2`,
  },
  {
    title: "Joy to the World",
    bpm: 132,
    beatsPerBar: 4,
    melody: `
      D5:2 C#5:1.5 B4:.5 | A4:3 G4:1 | F#4:2 E4:2 | D4:3 A4:1
      B4:3 B4:1 | C#5:3 C#5:1 | D5:3 D5:1
      D5:1 C#5:1 B4:1 A4:1 | A4:1.5 G4:.5 F#4:1 D5:1
      D5:1 C#5:1 B4:1 A4:1 | A4:1.5 G4:.5 F#4:1 F#4:1
      F#4:1 F#4:1 F#4:1 F#4:.5 G4:.5 | A4:3 G4:.5 F#4:.5
      E4:1 E4:1 E4:1 E4:.5 F#4:.5 | G4:3 F#4:.5 E4:.5
      D4:1 D5:2 B4:1 | A4:1.5 G4:.5 F#4:1 G4:1 | F#4:2 E4:2 | D4:4`,
    chords: "D:2 A:2 D:4 D:2 A:2 D:4 G:4 A:4 D:28 A:8 D:3 G:1 D:4 D:2 A:2 D:4",
  },
];

const STEPS: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function toMidi(name: string): number {
  const match = /^([A-G])([#b]?)(\d)$/.exec(name);
  if (!match) throw new Error(`Unknown note ${name}`);
  const [, letter, accidental, octave] = match;
  const shift = accidental === "#" ? 1 : accidental === "b" ? -1 : 0;
  return 12 * (Number(octave) + 1) + STEPS[letter] + shift;
}

function* timeline(text: string) {
  let start = 0;
  for (const token of text.split(/[\s|]+/).filter(Boolean)) {
    const [name, length] = token.split(":");
    const beats = Number(length);
    yield { name, start, beats };
    start += beats;
  }
}

export const parseMelody = (song: Song): Note[] =>
  [...timeline(song.melody)].map(({ name, start, beats }) => ({
    midi: name === "-" ? null : toMidi(name),
    start,
    beats,
  }));

export const parseChords = (song: Song): Chord[] =>
  [...timeline(song.chords)].map(({ name, start, beats }) => {
    const root = toMidi(`${name}3`);
    return { notes: [root, root + 4, root + 7], start, beats };
  });

export const songBeats = (song: Song) =>
  parseMelody(song).reduce((total, note) => total + note.beats, 0);
