// Renders one late frame per scene to out/stills, to review the layout before the full render.
//   npm run stills            all scenes
//   npm run stills -- 2 5     only scenes 2 and 5
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {TRANSITION, plan} from '../src/timing.ts';
import {ROOT, loadManifest, loadStoryboard} from './load.ts';

const p = plan(loadStoryboard(), loadManifest());
const only = process.argv.slice(2).map(Number);
const remotion = (...args: string[]) => execFileSync(join(ROOT, 'node_modules/.bin/remotion'), args, {cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit']});
remotion('bundle', 'src/index.ts', '--out-dir=out/bundle', '--log=error');
for (const [i, b] of p.entries()) {
  if (only.length && !only.includes(i)) continue;
  const file = `out/stills/${String(i).padStart(2, '0')}.jpeg`;
  remotion('still', 'out/bundle', 'MainComposition', file, `--frame=${b.start + b.frames - TRANSITION - 2}`, '--scale=0.5', '--image-format=jpeg', '--log=error');
  console.log(file, b.beat.title);
}
