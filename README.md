# Claude skills

Two Claude Code plugins. Install either one or both.

| Plugin | What it does |
|---|---|
| `deck-to-movie` | Turns a slide deck into an animated, narrated movie |
| `product-spec` | Writes and iterates a product spec: what to deliver, not how |

**deck-to-movie** reads a `.pptx`, rebuilds the slides as moving scenes with Remotion, records the voice-over with HeyGen, and times each point to the voice. Hebrew and other right-to-left languages are supported.

**product-spec** grounds the spec in the real product, with screenshots of today's screens, numbered open questions and a final review. It writes the spec as a Claude Doc unless you name another format.

## Install

In Claude Code:

```
/plugin marketplace add IramHo/claude-skills
/plugin install deck-to-movie@iramho-skills
/plugin install product-spec@iramho-skills
```

Then ask, for example:

- "Turn this deck into a movie with a Hebrew voice-over", with the path to the file
- "Write a product spec for this feature"

Without the plugin system, copy a folder from `skills/` into `~/.claude/skills/`.

## Requirements for deck-to-movie

`product-spec` needs no setup.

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
| `skills/product-spec/SKILL.md` | The product spec workflow |
| `skills/deck-to-movie/SKILL.md` | The deck-to-movie workflow |
| `skills/deck-to-movie/scripts/extract_deck.py` | Reads text, notes and images from a `.pptx` |
| `skills/deck-to-movie/template/` | The movie project: scenes, narration, checks, HeyGen client |
| `skills/deck-to-movie/references/` | Storyboard format and HeyGen notes |

## License

[MIT](LICENSE). This covers the code in this repository, not Remotion, which has its own license. Remotion is free for individuals and small companies; larger companies need a paid license. Check [remotion.dev/license](https://www.remotion.dev/license) before company use.
