# HeyGen voice

Set `HEYGEN_API_KEY` in the environment, or in `.env` inside the movie project (ignored by git). Create the key in HeyGen → Settings → API.

| Command | Cost |
|---|---|
| `npm run heygen -- credits` | free |
| `npm run heygen -- voices --public --query lamia` | free |
| `npm run heygen -- voices` (own and cloned voices) | free |
| `npm run heygen -- tts "text" --voice ID --lang he --out sample.mp3 --yes` | credits |
| `npm run narrate -- --voice ID --yes` | credits |
| `npm run heygen -- video --avatar LOOK_ID --script "text" --voice ID --ratio 16:9 --out clip.mp4 --yes` | credits |

`npm run heygen -- help` lists the rest. Commands that cost credits do nothing without `--yes`.

## What we learned

- **API credit is separate from a HeyGen app subscription.** A paid plan can still answer "insufficient credit". Check the balance first.
- **No public voice was recorded in Hebrew** (all 2,878 checked, December 2026). The speech model does read Hebrew text in its other voices, sometimes with an accent, so choose by ear.
- **Lamia** (`033e70e372284077883e538608b65b69`, female) was chosen for a Hebrew product guide after comparing samples.
- **Scale:** 87 Hebrew lines, about 4,900 characters, gave a movie of roughly 7 minutes. Recording took minutes because requests are limited to about 30 a minute.
- **Free alternative on macOS:** Carmit. The Premium version sounds much better: System Settings → Accessibility → Spoken Content → System voice → Manage Voices.
- **If a run stops midway**, run the same command again. Finished lines are kept.
- **Pronunciation:** fix a misread Hebrew word by adding vowel marks or rephrasing that line, then record again. Only that line is charged.
- The claude.ai HeyGen and HyperFrames connectors do not add a voice to this movie; this skill uses HeyGen's developer API.

API paths follow developers.heygen.com, checked 13 December 2026. If a call returns 404, compare `template/tools/heygen/client.ts` with the current docs.
