---
name: product-spec
description: Write and iterate a product specification (what to deliver, not how) as a living Claude Doc, grounded in the real system, with screenshots of today's screens, a numbered open-questions loop, and a final full review. Use when the user asks for a product spec, release spec, PRD, feature spec, or to turn a technical spec into a product spec.
---

# Product spec

A product spec says **what** people can do once each item ships and **which screens change**. It never says how to build it — that is the delivery team's call. Keep it straightforward and simple.

## 1. Set up

- Write it as a **Claude Doc** (living doc), not a repo file, unless the user names a format. Create the outline first (title, byline, one pending block per section), open it, then fill one section per call.
- If the user points to an existing release/requirements doc, read it fully first and keep its item labels (P0, P1, …).
- **Ground it in the real system:** before writing, check the codebase for what exists today (screens, data, flows) so every "today" statement is true. Translate findings into product words.

## 2. Structure

1. Title + byline (as-of date chip · author).
2. One-line lead: what this spec covers, and that the "how" is left to the delivery team.
3. **At a glance** table: `Order | Item | For whom | When it ships`. Items with the same order number ship together. No sizes/estimates unless the user asks.
4. **Ground rules for all items** — cross-cutting rules (permissions/scope, data retention, privacy, refresh/consistency, audit, field use & language, backward compatibility, setup locking). Keep the heading count-neutral ("all items").
5. One section per item, **in delivery order**:
   - One-sentence outcome.
   - **What each person can do** — per actor, as a table or bullets.
   - **Rules already decided** (when there are any).
   - **Screens that change** — short text + screenshots.
   - **Done when** — observable acceptance criteria.
   - **Not in this release.**
6. **Later** — decided future direction that is out of scope now.
7. **Open questions** — checkbox list, or "None. Every question raised so far is answered and built into the sections above."

## 3. Writing rules

- Product terms only: no code, endpoints, tables, entity or field names, libraries.
- Short plain sentences; specifics over adjectives; UI labels exactly as they appear in the app (including non-English labels).
- State decisions as facts in the relevant section, not as Q&A history.
- Never invent requirements. Anything unknown becomes an open question.

## 4. Screenshots

- Capture **today's** screens wherever the UI will change; caption "Today: …" (or "First version: …" for work in review, "Stays as it is: …" for screens that must not change).
- Run the app locally (check run docs for ports; a port may belong to another project — confirm the page before logging in). Use a browser automation tool (e.g. Playwright): mobile at phone size (iPhone 13), desktop admin at 1440 wide, cropped to the relevant section.
- Only read-only or device-local actions; never submit or mutate server data. Don't change config files — pass overrides via environment variables. Stop every server you started afterwards.
- Upload images to the doc and place each under the paragraph it illustrates. New screens that don't exist yet need no screenshot — say they're new.

## 5. The Q&A loop

- Keep open questions numbered. When the user asks, consolidate **all** open questions in chat, numbered and grouped by item, so they can answer by number.
- For each answer: update every affected place (item section, overview row, ground rules, other items that reference it), remove the answered question, and raise any new questions the answer creates.
- If an answer is ambiguous or a counter-question, explain/clarify (with a concrete example) instead of guessing; record your interpretation and flag it.
- After each round, reply briefly: the doc link, what changed per item, and the remaining/new questions.

## 6. Final review (when asked, or before calling it ready)

Reread the whole doc and fix:
- counts and labels that no longer match ("all three" with five items, renamed items),
- contradictions between sections (placements, scope, who sees what),
- stale "today" statements and out-of-scope lines that no longer apply,
- overview rows that don't match their sections, duplicated lists,
- doubled punctuation from edits.

Then list what changed and raise new questions.

## 7. Don'ts

- Don't change code while doing spec work unless asked.
- Don't publish estimates the user removed.
- Don't keep answered questions in the doc.
