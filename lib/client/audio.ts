import { parseChords, parseMelody, SONGS, songBeats } from "../songs";

/*
 * A small music box. Every sound on the site is synthesised here, so there are
 * no recordings to license or download.
 */
type AudioState = { playing: boolean; title: string };

const MUTE_KEY = "carols-muted";
// Background tabs only wake about once a second, so stay ahead of that.
const LOOKAHEAD = 2.2;
const GAP = 2;

let context: AudioContext | null = null;
let output: GainNode;
let reverb: ConvolverNode;
let songBus: GainNode | null = null;

let state: AudioState = { playing: false, title: SONGS[0].title };
const listeners = new Set<() => void>();

let songIndex = 0;
let songStart = 0;
let queue: { at: number; midi: number; volume: number; length: number }[] = [];
let timer: ReturnType<typeof setInterval> | undefined;

function setState(next: Partial<AudioState>) {
  state = { ...state, ...next };
  listeners.forEach((listener) => listener());
}

export const audioStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  get: () => state,
};

function readMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
}

function saveMuted(muted: boolean) {
  try {
    localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
  } catch {
    // Private browsing: the choice just isn't remembered.
  }
}

function getContext() {
  if (context) return context;
  context = new AudioContext();
  output = context.createGain();
  output.gain.value = 0.5;
  const limiter = context.createDynamicsCompressor();
  output.connect(limiter).connect(context.destination);

  const seconds = 2.4;
  const room = context.createBuffer(2, context.sampleRate * seconds, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const data = room.getChannelData(channel);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    }
  }
  reverb = context.createConvolver();
  reverb.buffer = room;
  const wet = context.createGain();
  wet.gain.value = 0.22;
  reverb.connect(wet).connect(output);
  return context;
}

/** One plucked tine: a pure tone with two quick, bright overtones. */
function pluck(at: number, midi: number, volume: number, length: number, bus: AudioNode) {
  const audio = getContext();
  const frequency = 440 * 2 ** ((midi - 69) / 12);
  for (const [ratio, level, decay] of [
    [1, 1, length],
    [3, 0.16, length * 0.4],
    [6.2, 0.07, 0.12],
  ]) {
    const tone = audio.createOscillator();
    const envelope = audio.createGain();
    tone.frequency.value = frequency * ratio;
    envelope.gain.setValueAtTime(0, at);
    envelope.gain.linearRampToValueAtTime(volume * level, at + 0.004);
    envelope.gain.exponentialRampToValueAtTime(0.0001, at + decay);
    tone.connect(envelope).connect(bus);
    tone.start(at);
    tone.stop(at + decay + 0.05);
  }
}

function loadSong(index: number, startAt: number) {
  const audio = getContext();
  songIndex = index % SONGS.length;
  songStart = startAt;
  const song = SONGS[songIndex];
  const beat = 60 / song.bpm;

  // Each song has its own bus so skipping can silence notes already queued.
  songBus?.gain.setTargetAtTime(0, audio.currentTime, 0.08);
  songBus = audio.createGain();
  songBus.connect(output);
  songBus.connect(reverb);

  const tune = parseMelody(song).flatMap(({ midi, start, beats }) =>
    midi === null
      ? []
      : [{ at: start * beat, midi: midi + 12, volume: 0.3, length: Math.max(1.1, beats * beat * 1.6) }],
  );
  const backing = parseChords(song).flatMap(({ notes, start, beats }) =>
    Array.from({ length: Math.floor(beats) }, (_, i) => ({
      at: (start + i) * beat,
      midi: notes[(start + i) % song.beatsPerBar === 0 ? 0 : 1 + (i % 2)] + 12,
      volume: 0.1,
      length: 1.4,
    })),
  );
  queue = [...tune, ...backing].sort((a, b) => a.at - b.at);
  setState({ title: song.title });
}

function schedule() {
  if (!context || !songBus) return;
  const horizon = context.currentTime + LOOKAHEAD;
  while (queue.length && songStart + queue[0].at < horizon) {
    const note = queue.shift()!;
    const at = Math.max(context.currentTime, songStart + note.at);
    pluck(at, note.midi, note.volume, note.length, songBus);
  }
  const song = SONGS[songIndex];
  const end = songStart + (songBeats(song) * 60) / song.bpm + GAP;
  if (!queue.length && context.currentTime > end) {
    loadSong(songIndex + 1, context.currentTime + 0.1);
  }
}

async function play() {
  const audio = getContext();
  await audio.resume();
  if (!songBus) loadSong(songIndex, audio.currentTime + 0.15);
  clearInterval(timer);
  timer = setInterval(schedule, 250);
  schedule();
  setState({ playing: true });
}

async function pause() {
  clearInterval(timer);
  setState({ playing: false });
  await context?.suspend();
}

/** Browsers only allow sound after a tap, so this runs on the first one. */
export function playUnlessMuted() {
  if (!state.playing && !readMuted()) void play();
}

export function toggleMusic() {
  saveMuted(state.playing);
  void (state.playing ? pause() : play());
}

export function skipSong() {
  saveMuted(false);
  if (!state.playing) void play();
  loadSong(songIndex + 1, getContext().currentTime + 0.15);
  schedule();
}

/** Sound effects follow the music: if it's off, everything is quiet. */
function effect(run: (audio: AudioContext, now: number) => void) {
  if (context && state.playing) run(context, context.currentTime);
}

const PENTATONIC = [72, 74, 76, 79, 81, 84, 86, 88];

export const chime = (step = 0) =>
  effect((_, now) => pluck(now, PENTATONIC[step % PENTATONIC.length] + 12, 0.3, 1.2, output));

export const sparkle = () =>
  effect((_, now) =>
    [72, 76, 79, 84, 88, 91].forEach((midi, i) =>
      pluck(now + i * 0.07, midi + 12, 0.24, 1.8, reverb),
    ),
  );

function noise(frequency: number, length: number, volume: number) {
  effect((audio, now) => {
    const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 4;
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = frequency;
    const gain = audio.createGain();
    gain.gain.value = volume;
    source.connect(filter).connect(gain).connect(output);
    source.start(now);
  });
}

export const stampSound = () => noise(180, 0.16, 2.4);
export const crackSound = () => noise(2400, 0.12, 1.6);
