// HeyGen from the terminal. Reads HEYGEN_API_KEY from the environment or from .env in the movie project.
//   npm run heygen -- <command> [options]
// Commands that spend credits (tts, video) do nothing without --yes.
import { readFileSync, writeFileSync } from "node:fs";
import { basename, extname } from "node:path";
import { HeyGen, HeyGenError } from "./client.ts";
import type { CreateVideo, Speech } from "./client.ts";
import { apiKey } from "./key.ts";

const HELP = `HeyGen connector

Free (read-only):
  credits                          remaining balance
  usage [days]                     API spend per day (default 30, max 90)
  voices [--public] [--lang he] [--gender male|female] [--query text]
  avatars [--public]               avatar groups
  looks [--group ID] [--public]    avatar looks (their id is the avatar_id for videos)
  status VIDEO_ID                  render status
  wait VIDEO_ID [--out file.mp4]   wait for a render, then download it

Spends credits (add --yes to really run):
  tts "text" --voice VOICE_ID [--lang he] [--out file.mp3]
  video --avatar LOOK_ID (--script "text" [--voice VOICE_ID] | --audio URL) [--ratio 9:16] [--res 1080p] [--title T] [--out file.mp4]
  video --image path.png|URL (--script "text" --voice VOICE_ID | --audio URL) [--motion "prompt"] [...same options]
`;

// --- tiny argument parser: positional words + --flags (value or boolean) ---
const argv = process.argv.slice(2);
const pos: string[] = [];
const flags: Record<string, string | true> = {};
for (let i = 0; i < argv.length; i++) {
  const a = argv[i];
  if (a.startsWith("--")) {
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith("--")) (flags[a.slice(2)] = next), i++;
    else flags[a.slice(2)] = true;
  } else pos.push(a);
}
const flag = (k: string) => (typeof flags[k] === "string" ? (flags[k] as string) : undefined);
const cmd = pos[0];

if (!cmd || cmd === "help" || flags.help) {
  console.log(HELP);
  process.exit(0);
}

const hg = new HeyGen({ apiKey: apiKey() });

const table = (rows: Record<string, unknown>[]) => (rows.length ? console.table(rows) : console.log("(none)"));
const MIME: Record<string, string> = { ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".wav": "audio/wav" };

function paid(what: string) {
  if (flags.yes) return;
  console.log(`This ${what} spends HeyGen credits. Run again with --yes to do it.`);
  process.exit(0);
}

async function save(url: string, out: string) {
  writeFileSync(out, await hg.download(url));
  console.log(`saved ${out}`);
}

function speech(): Speech {
  const script = flag("script"), audio = flag("audio"), voice = flag("voice");
  if (audio) return { audio_url: audio };
  if (script) return { script, ...(voice ? { voice_id: voice } : {}) };
  throw new Error("give --script \"text\" (with --voice) or --audio URL");
}

async function main() {
  switch (cmd) {
    case "credits": {
      const c = await hg.credits();
      console.log(`${c.remaining} ${c.unit} left  (billing: ${c.billingType}${c.plan ? `, plan ${c.plan}` : ""}${c.resetsAt ? `, resets ${c.resetsAt}` : ""})`);
      if (c.capUsd != null) console.log(`spent $${c.spentUsd} of $${c.capUsd} cap`);
      break;
    }
    case "usage": {
      const rows = await hg.usage(Number(pos[1] ?? 30));
      table(rows.flatMap((r) => r.pools.map((p) => ({ day: r.day, key: r.label ?? r.api_key, pool: p.pool, unit: p.unit, charged: p.charged, refunded: p.refunded, calls: p.charge_count }))));
      break;
    }
    case "voices": {
      const v = await hg.voices({ type: flags.public ? "public" : "private", language: flag("lang"), gender: flag("gender") as "male" | "female" | undefined, query: flag("query") });
      table(v.map((x) => ({ voice_id: x.voice_id, name: x.name, language: x.language, gender: x.gender, mode: x.mode, status: x.status })));
      break;
    }
    case "avatars": {
      const a = await hg.avatars(flags.public ? "public" : "private");
      table(a.map((x) => ({ id: x.id, name: x.name, looks: x.looks_count, gender: x.gender, default_voice: x.default_voice_id })));
      break;
    }
    case "looks": {
      const l = await hg.looks({ groupId: flag("group"), ownership: flags.public ? "public" : "private" });
      table(l.map((x) => ({ avatar_id: x.id, name: x.name, type: x.avatar_type, orientation: x.preferred_orientation, default_voice: x.default_voice_id })));
      break;
    }
    case "status": {
      if (!pos[1]) throw new Error("status VIDEO_ID");
      const v = await hg.getVideo(pos[1]);
      console.log(`${v.status}${v.duration ? `, ${v.duration}s` : ""}${v.failure_message ? `: ${v.failure_message}` : ""}`);
      if (v.video_page_url) console.log(v.video_page_url);
      break;
    }
    case "wait": {
      if (!pos[1]) throw new Error("wait VIDEO_ID");
      const v = await hg.waitForVideo(pos[1], { onStatus: (x) => console.log(`… ${x.status}`) });
      console.log(`done, ${v.duration}s`);
      await save(v.video_url!, flag("out") ?? `${pos[1]}.mp4`);
      break;
    }
    case "tts": {
      const text = pos[1], voice = flag("voice");
      if (!text || !voice) throw new Error('tts "text" --voice VOICE_ID');
      paid("speech");
      const r = await hg.tts({ text, voiceId: voice, language: flag("lang") });
      console.log(`${r.duration}s of audio`);
      await save(r.audio_url, flag("out") ?? "speech.mp3");
      break;
    }
    case "video": {
      const common = { title: flag("title"), aspect_ratio: (flag("ratio") ?? "9:16") as CreateVideo["aspect_ratio"], resolution: (flag("res") ?? "1080p") as "720p" | "1080p" };
      let req: CreateVideo;
      const sp = speech();
      if (flag("avatar")) req = { type: "avatar", avatar_id: flag("avatar")!, ...common, ...sp };
      else if (flag("image")) {
        paid("video");
        const img = flag("image")!;
        const image = /^https?:\/\//.test(img)
          ? { type: "url" as const, url: img }
          : { type: "asset_id" as const, asset_id: (await hg.uploadAsset(readFileSync(img), basename(img), MIME[extname(img).toLowerCase()] ?? "application/octet-stream")).asset_id };
        req = { type: "image", image, ...(flag("motion") ? { motion_prompt: flag("motion") } : {}), ...common, ...sp };
      } else throw new Error("video needs --avatar LOOK_ID or --image path|URL");
      paid("video");
      const { video_id } = await hg.createVideo(req);
      console.log(`started ${video_id}`);
      const v = await hg.waitForVideo(video_id, { onStatus: (x) => console.log(`… ${x.status}`) });
      await save(v.video_url!, flag("out") ?? `${video_id}.mp4`);
      break;
    }
    default:
      console.log(HELP);
      process.exit(1);
  }
}

main().catch((e) => {
  console.error(e instanceof HeyGenError ? e.message : String(e));
  process.exit(1);
});
