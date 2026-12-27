# deck-to-movie

A Claude Code plugin that turns a slide deck into an animated, narrated movie. It reads a `.pptx`, rebuilds the slides as moving scenes with Remotion, records the voice-over with HeyGen, and times each point to the voice. Hebrew and other right-to-left languages are supported.

## Install

In Claude Code:

```
/plugin marketplace add IramHo/claude-skills
/plugin install deck-to-movie@iramho-skills
```

Then ask: "Turn this deck into a movie with a Hebrew voice-over", with the path to the file.

Without the plugin system, copy `skills/deck-to-movie` into `~/.claude/skills/`.

## Requirements

- Node 22.18 or later, Python 3.9 or later, and ffmpeg (`brew install node python ffmpeg`)
- macOS for the free draft voice; everything else also runs elsewhere

## Environment variables

| Variable | Needed for | Where to get it |
|---|---|---|
| `HEYGEN_API_KEY` | HeyGen voices and videos | HeyGen → Settings → API |

Export it, or put it in `.env` inside the movie project. Never commit it. HeyGen charges for speech and video, and those commands do nothing without `--yes`.

## What's inside

| Path | What it is |
|---|---|
| `skills/deck-to-movie/SKILL.md` | The workflow Claude follows |
| `skills/deck-to-movie/scripts/extract_deck.py` | Reads text, notes and images from a `.pptx` |
| `skills/deck-to-movie/template/` | The movie project: scenes, narration, checks, HeyGen client |
| `skills/deck-to-movie/references/` | Storyboard format and HeyGen notes |

## License

[MIT](LICENSE). This covers the code in this repository, not Remotion, which has its own license. Remotion is free for individuals and small companies; larger companies need a paid license. Check [remotion.dev/license](https://www.remotion.dev/license) before company use.
