# storyboard.json

| Field | Meaning |
|---|---|
| `title` | Name of the movie |
| `lang` | Speech language, base code only: `he`, not `he-IL` |
| `dir` | `rtl` or `ltr`; mirrors the whole layout |
| `labels` | On-screen words: `section`, `about`, `new`. Hebrew: `פרק`, `בחלק הזה`, `חדש` |
| `sections` | Chapter names, used by the contents scene and the chapter tag |
| `theme` | Optional: `accent`, `accentDark`, `highlight`, `bg`, `card`, `ink`, `muted`, `font` |
| `beats` | The scenes, in order |

## Scenes

| `kind` | Shows | Items revealed one by one |
|---|---|---|
| `title` | Opening or closing: large title, subtitle, optional points and images | `points` |
| `toc` | One card per section, listing its scenes | `sections` |
| `feature` | Points beside up to four screenshots | `points` |
| `steps` | Numbered cards in a row; best with 2 to 4 | `points` |
| `stats` | Numbers that count up; best with 1 to 3 | `stats` |

Fields for any scene: `title`, `subtitle`, `section` (index, from 0), `narration`, and `seconds` (length without narration; with narration, the minimum).

All but `title` and `toc` also take `about` (one sentence on what the part covers), `isNew` and `icon` (a file in `public/assets`).

- `points`: `{"text": "…", "strong": true}`. `strong` marks the one key point.
- `shots`: `{"file": "s02-1.png", "caption": "…"}`. With three or four phone screenshots the small text is unreadable; crop to the part that matters.
- `stats`: `{"value": 80, "prefix": "", "suffix": "%", "label": "…"}`.

## Narration and timing

With exactly one line more than there are items, line 0 introduces the scene and line *k* reveals item *k*. With any other count the items spread evenly over the scene, and `npm run check` warns.

A recording is matched by its exact text, so an edited line cannot play old audio.

## Changing the look

Scenes are in `src/scenes/`, shared parts in `src/components.tsx`, timing in `src/timing.ts`. To add a scene kind: create the component, add it to `SCENES` in `src/Composition.tsx`, to `kind` in `src/types.ts`, and to `KINDS` in `tools/check.ts`.
