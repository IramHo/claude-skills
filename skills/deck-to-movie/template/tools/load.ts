import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import type {Manifest, Storyboard} from '../src/types.ts';

export const ROOT = join(import.meta.dirname, '..');
export const VO = join(ROOT, 'public/vo');
const read = (p: string) => JSON.parse(readFileSync(join(ROOT, p), 'utf8'));
export const loadStoryboard = () => read('storyboard.json') as Storyboard;
export const loadManifest = () => read('public/vo/manifest.json') as Manifest;
