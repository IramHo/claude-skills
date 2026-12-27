export type Point = {text: string; strong?: boolean};
export type Shot = {file: string; caption?: string};
export type Stat = {value: number; label: string; prefix?: string; suffix?: string};
export type Beat = {
  kind: 'title' | 'toc' | 'feature' | 'steps' | 'stats';
  title: string;
  subtitle?: string;
  /** Index into `sections`. */
  section?: number;
  /** One sentence: what this part is about. */
  about?: string;
  isNew?: boolean;
  /** Image in public/assets shown in the corner. */
  icon?: string;
  points?: Point[];
  shots?: Shot[];
  stats?: Stat[];
  /** Line 0 introduces the scene; line k reveals item k (point, stat or section). */
  narration?: string[];
  /** Length without narration; with narration, the minimum length. */
  seconds?: number;
};
export type Theme = {bg: string; card: string; accent: string; accentDark: string; highlight: string; ink: string; muted: string; font: string};
export type Storyboard = {
  title: string;
  lang: string;
  dir: 'rtl' | 'ltr';
  labels: {section: string; about: string; new: string};
  sections: string[];
  theme?: Partial<Theme>;
  beats: Beat[];
};
/** Keyed by the spoken text, so an edited line can never play its old recording. */
export type Manifest = {engine?: string; voice?: string; lines: Record<string, {file: string; sec: number}>};
