import storyboard from '../storyboard.json';
import manifest from '../public/vo/manifest.json';
import {plan} from './timing.ts';
import type {Manifest, Storyboard, Theme} from './types.ts';

export const SB = storyboard as Storyboard;
export const PLAN = plan(SB, manifest as Manifest);
export const C: Theme = {
  bg: '#F2F2F2', card: '#FFFFFF', accent: '#2F80ED', accentDark: '#1B5FBF', highlight: '#F45D04', ink: '#0B0F1F', muted: '#4A5160',
  // Arial first: "Arial Hebrew" alone draws an en dash as a raised bar.
  font: 'Arial, "Arial Hebrew", sans-serif',
  ...SB.theme,
};
export const PAD = 96;
