// Finds storyboard mistakes before a long render. --final also requires recorded narration.
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {FPS, itemCount, plan, totalFrames} from '../src/timing.ts';
import {ROOT, VO, loadManifest, loadStoryboard} from './load.ts';

const sb = loadStoryboard();
const vo = loadManifest();
const errors: string[] = [];
const warnings: string[] = [];
const KINDS = ['title', 'toc', 'feature', 'steps', 'stats'];
let unrecorded = 0;

sb.beats.forEach((b, i) => {
  const at = `scene ${i} "${b.title}"`;
  if (!KINDS.includes(b.kind)) errors.push(`${at}: unknown kind "${b.kind}"`);
  if (b.section !== undefined && !sb.sections[b.section]) errors.push(`${at}: section ${b.section} does not exist`);
  for (const f of [b.icon, ...(b.shots ?? []).map((s) => s.file)]) {
    if (f && !existsSync(join(ROOT, 'public/assets', f))) errors.push(`${at}: missing public/assets/${f}`);
  }
  const lines = b.narration ?? [];
  const items = itemCount(b, sb.sections.length);
  if (lines.length && items && lines.length !== items + 1) {
    warnings.push(`${at}: ${lines.length} narration lines for ${items} items; ${items + 1} lines would sync each item to its line`);
  }
  for (const l of lines) {
    const rec = vo.lines[l];
    if (!rec || !existsSync(join(VO, rec.file))) unrecorded++;
  }
});
if (unrecorded) {
  const msg = `${unrecorded} narration lines have no recording: run "npm run narrate"`;
  if (process.argv.includes('--final')) errors.push(msg); else warnings.push(`${msg} (timing is estimated until then)`);
}
warnings.forEach((w) => console.log(`warning: ${w}`));
errors.forEach((e) => console.error(`error: ${e}`));
if (errors.length) process.exit(1);
console.log(`${sb.beats.length} scenes, ${(totalFrames(plan(sb, vo)) / FPS).toFixed(1)} s${vo.engine ? `, voice: ${vo.engine} ${vo.voice}` : ''}`);
