// Records every narration line in storyboard.json. Each line is cached, so a rerun records only new or edited lines.
//   npm run narrate -- --engine say                       free draft voice (macOS)
//   npm run narrate -- --engine heygen --voice VOICE_ID   shows what would be recorded
//   ... --yes                                             records it (spends HeyGen credits)
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import type {Manifest} from '../src/types.ts';
import {HeyGen, HeyGenError} from './heygen/client.ts';
import {apiKey} from './heygen/key.ts';
import {VO, loadStoryboard} from './load.ts';

const {values: o} = parseArgs({options: {
  engine: {type: 'string', default: 'heygen'}, voice: {type: 'string'}, speed: {type: 'string', default: '1'}, yes: {type: 'boolean', default: false},
}});
const fail = (msg: string): never => { console.error(msg); process.exit(1); };
const sb = loadStoryboard();
const speed = Number(o.speed);
if (!(speed > 0)) fail('--speed must be a positive number');
if (o.engine !== 'say' && o.engine !== 'heygen') fail('--engine must be say or heygen');
const voice = o.voice ?? (o.engine === 'say' ? (sb.lang === 'he' ? 'Carmit' : 'Samantha') : fail('--voice VOICE_ID is required. List voices: npm run heygen -- voices --public'));

type Rec = {file: string; sec: number};
const cachePath = join(VO, 'cache.json');
const cache: Record<string, Rec> = existsSync(cachePath) ? JSON.parse(readFileSync(cachePath, 'utf8')) : {};
const key = (text: string) => createHash('sha256').update(JSON.stringify([o.engine, voice, sb.lang, speed, text])).digest('hex').slice(0, 16);
const lines = [...new Set(sb.beats.flatMap((b) => b.narration ?? []))];
const todo = lines.filter((t) => { const r = cache[key(t)]; return !r || !existsSync(join(VO, r.file)); });
console.log(`${lines.length} lines, ${todo.length} to record (${todo.reduce((a, t) => a + t.length, 0)} characters)`);

const hg = o.engine === 'heygen' && todo.length ? new HeyGen({apiKey: apiKey()}) : null;
const tmp = mkdtempSync(join(tmpdir(), 'narrate-'));
process.on('exit', () => rmSync(tmp, {recursive: true, force: true}));

const speak = async (text: string): Promise<string> => {
  const raw = join(tmp, 'line.aiff');
  if (!hg) {
    execFileSync('say', ['-v', voice, '-r', String(Math.round(175 * speed)), '-o', raw, '-f', '-'], {input: text});
    return raw;
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await hg.tts({text, voiceId: voice, language: sb.lang, speed});
      writeFileSync(raw, await hg.download(r.audio_url));
      await new Promise((d) => setTimeout(d, 2100)); // HeyGen allows about 30 requests a minute
      return raw;
    } catch (e) {
      if (!(e instanceof HeyGenError) || e.status !== 429 || attempt === 5) throw e;
      await new Promise((d) => setTimeout(d, 5000 * attempt));
    }
  }
};

const TRIM = 'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse';
try {
  if (hg) {
    const c = await hg.credits();
    console.log(`HeyGen balance: ${c.remaining} ${c.unit}`);
    if (!o.yes) { console.log('Nothing recorded. Add --yes to record these lines; it spends HeyGen credits.'); process.exit(0); }
  }
  for (const text of todo) {
    const file = `${key(text)}.m4a`;
    const out = join(VO, file);
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', await speak(text), '-af', TRIM, '-c:a', 'aac', '-b:a', '160k', out]);
    const sec = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out], {encoding: 'utf8'}));
    if (!(sec > 0.1)) fail(`the recording of "${text}" is empty`);
    cache[key(text)] = {file, sec};
    writeFileSync(cachePath, JSON.stringify(cache, null, 1)); // saved per line, so a stop never loses paid recordings
    console.log(`${sec.toFixed(1)}s  ${text}`);
  }
  const manifest: Manifest = {engine: o.engine, voice, lines: Object.fromEntries(lines.map((t) => [t, cache[key(t)]]))};
  writeFileSync(join(VO, 'manifest.json'), JSON.stringify(manifest, null, 1) + '\n');
  console.log(`done: ${lines.reduce((a, t) => a + cache[key(t)].sec, 0).toFixed(1)} s of speech`);
} catch (e) {
  fail(`${e instanceof Error ? e.message : e}\nFinished lines are kept. Run the same command again to continue.`);
}
