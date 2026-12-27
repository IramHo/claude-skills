// Makes a smaller copy (720p, 30 fps) for sending: out/movie-small.mp4
import {execFileSync} from 'node:child_process';
import {statSync} from 'node:fs';
import {join} from 'node:path';
import {ROOT} from './load.ts';

const out = join(ROOT, 'out/movie-small.mp4');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', join(ROOT, 'out/movie.mp4'), '-vf', 'scale=1280:-2', '-r', '30', '-c:v', 'libx264',
  '-crf', '28', '-preset', 'slow', '-c:a', 'aac', '-b:a', '112k', '-movflags', '+faststart', out], {stdio: 'inherit'});
console.log(`out/movie-small.mp4  ${(statSync(out).size / 2 ** 20).toFixed(1)} MB`);
