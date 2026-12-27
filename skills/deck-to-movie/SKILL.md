---
name: deck-to-movie
description: Turns a presentation (PPTX or PDF, with speaker notes and screenshots) into an animated 1080p 60fps movie with a voice-over synced to every scene and point, using Remotion and HeyGen speech. Use when the user asks for a deck, slides or presentation as a video or movie, for narration or a HeyGen voice on a deck, or to update a movie made this way. Works in Hebrew and other right-to-left languages.
---

# Deck to movie

A deck goes in; a narrated MP4 comes out. One file, `storyboard.json`, holds both what appears on screen and what is said. The recorded voice sets the timing: each point appears when its line is spoken.

Needs Node 22.18+, Python 3.9+ and ffmpeg. The HeyGen voice also needs `HEYGEN_API_KEY`. The free draft voice needs macOS.

## 1. Set up the movie project

`SKILL_DIR` is the folder holding this file. Use a lasting folder for the project, not a temporary one, so the movie can be edited later.

```sh
cp -R "SKILL_DIR/template" ~/Movies/my-movie && cd ~/Movies/my-movie && npm ci
python3 "SKILL_DIR/scripts/extract_deck.py" deck.pptx .
```

This writes `deck.json` (title, text, notes and images of each slide) and copies the images to `public/assets/`. For a PDF, use `pdftotext -layout` and `pdfimages -png` instead. Look at the images before placing them.

Rebuild slides as scenes. Never use a picture of a whole slide as a background.

## 2. Write the storyboard

Replace the sample `storyboard.json`. All fields: [references/storyboard.md](references/storyboard.md).

- Usual order: title, contents, one scene per idea, closing. Merge slides that say one thing.
- Keep the deck's facts and on-screen terms. Shorten the text; never add claims. Speaker notes are the best source for narration.
- Write narration to be heard: short sentences, numbers as words, no symbols or brackets. Line 0 introduces the scene, then one line per point.
- Take the colors from the deck.

Run `npm run check`, fix what it reports, then show the user the narration text. Changing words is free now and costs credits later.

## 3. Draft with a free voice

```sh
npm run narrate -- --engine say    # macOS; Hebrew uses Carmit
npm run stills                     # one frame per scene, in out/stills
```

Look at every still. Fix overflow, tiny screenshots and text over text, then rerun `npm run stills -- 2 5` for the changed scenes. Without macOS, skip `narrate`: timing is estimated from the text.

## 4. Record the HeyGen voice

HeyGen speech costs money. Read [references/heygen.md](references/heygen.md) before the first recording.

1. `npm run heygen -- credits` shows the balance.
2. The user picks the voice by ear, from one sample line in two or three voices.
3. `npm run narrate -- --voice VOICE_ID` prints how many lines and characters would be recorded. Tell the user, and get a yes.
4. Run it again with `--yes`.

Recordings are kept per line. After an edit, only new or changed lines are recorded and paid for.

Never write the API key into a file that is committed, a command, or a reply. If the user pastes a key in the chat, suggest replacing it afterwards.

## 5. Render and deliver

```sh
npm run render    # out/movie.mp4; stops if a line has no recording
npm run share     # out/movie-small.mp4, 720p, for sending
```

A full render takes minutes, so run it in the background. Then check the result: compare the length with `npm run check`, look at a few frames, and confirm there is sound with `ffmpeg -i out/movie.mp4 -af volumedetect -vn -f null -`.

Tell the user the length, the voice used, which slides were merged or shortened, and where the project folder is.
