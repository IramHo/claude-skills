import type {Beat, Manifest, Storyboard} from './types.ts';

export const FPS = 60;
export const TRANSITION = 24; // frames shared by two neighbouring scenes
const LEAD = 30; // before the first line
const GAP = 16; // between lines
const TAIL = 54; // after the last line; longer than TRANSITION, so voices never overlap

export type Line = {text: string; file?: string; sec: number; from: number};
export type PlannedBeat = {beat: Beat; lines: Line[]; frames: number; start: number; reveals: number[]};

export const itemCount = (b: Beat, sections: number) =>
  b.kind === 'toc' ? sections : b.kind === 'stats' ? (b.stats?.length ?? 0) : (b.points?.length ?? 0);

/** Rough speech length, used until a line is recorded. */
const estimate = (text: string) => Math.max(1, text.length / 14);

/** The whole movie's timing. The voice sets the pace: scenes last as long as their narration. */
export const plan = (sb: Storyboard, vo: Manifest): PlannedBeat[] => {
  let start = 0;
  return sb.beats.map((beat) => {
    let t = LEAD;
    const lines = (beat.narration ?? []).map((text) => {
      const rec = vo.lines[text];
      const line = {text, file: rec?.file, sec: rec?.sec ?? estimate(text), from: t};
      t += Math.ceil(line.sec * FPS) + GAP;
      return line;
    });
    const spoken = lines.length ? t - GAP + TAIL : 0;
    const frames = Math.max(spoken, Math.round((beat.seconds ?? (lines.length ? 0 : 6)) * FPS));
    const n = itemCount(beat, sb.sections.length);
    const gap = Math.max(10, Math.min(55, (frames - 190) / Math.max(1, n)));
    const reveals = Array.from({length: n}, (_, i) => (lines.length === n + 1 ? lines[i + 1].from : Math.round(90 + i * gap)));
    const planned = {beat, lines, frames, start, reveals};
    start += frames - TRANSITION;
    return planned;
  });
};

export const totalFrames = (p: PlannedBeat[]) => p.reduce((a, b) => a + b.frames, 0) - TRANSITION * (p.length - 1);
