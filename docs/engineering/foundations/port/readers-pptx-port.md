# Unit D, the PowerPoint reader: port report

22 December 2026, branch `claude/readers-pptx`. Package `found/formats`. `openDocument` reads `pptx` and its macro-enabled and template twins; no other package changed.

## What was done

`src/pptx/`: `deck.ts` (the slides in declared order, the parts beside them, what each hangs on), `slide.ts` (a slide's text; its shapes and links), `comments.ts` (new: no old code read them), `side.ts` (places outside a slide's body), `structure.ts`, `index.ts` (the sections). `pptxRenumbering` is dropped, as the plan says. Every read goes through the spine's bounded scanner; nothing was added to `found/runtime-limits`.

Element strings are the old ones exactly: `slide 1` for notes, `slide 1 shape 2` for a text box, a master by its part. `ref` alone differs: `slide 1 (notes)`, so a reader is told which text is cited (`3jttbw`).

## Tests: `test/pptx.test.ts`, 24; the package passes, 158 of 158, type check and Biome clean

- **Old tests that read a deck: 58.** Kept, rewritten to the contract and merged into the 24: 32 (order, hidden slides, notes, text boxes, masters, pictures, one branch of `mc:AlternateContent`, links, limits, damaged parts, macros, title).
- **Dropped: 26.** Detection, links' schemes, active parts in detail and scanner costs (the spine's tests prove them), builders and argument checks, the renumbering map, memory children, the old answer's own shape.
- **Added:** pieces against the whole under three budgets and by ranges; a source lost at every read; every place judged by `checkExtentBounds` with the deck's own facts; both forms of comments; damaged order in four ways; repeated and missing slots; sections in extensions; shared and orphan notes; charts, diagrams and embedded files; part names by case and escape.
- `pptx` is out of `ABSENT` in `test/open.test.ts`. No old test was run.

## Contract changes (comments only; users: `found/reading`, `substrate/analysis`; no code of either is affected)

1. `openDocument`, decks: the comments made on slides are units too (`bqenb8` names comments), and the text boxes come after all slides, as `UnitsPiece` already said.
2. `slide-order-unread` and `Unit`: a slide with no number is placed by its part (`doc-part`). The old words, "their text no places", could not be kept: `Unit.place` is never null.
3. `master-text`: notes and handout masters too, or their text would go unstated.

## Notices on `found/formats`

- `nydctk4qt` (`bqenb8`): taken for decks, and cited in `src/pptx/index.ts`. It stays open for the other office readers.
- `n7p3d0qab` (`2nan1z`) is unit T's; `nyyfqfv9s` (`xycnc7`) has no unit.

## Changes other units must make

- **O (ODP):** change 1 covers `odp` as well: slide annotations as `comment` units, after the notes. Use the same order: all slides, all text boxes, notes, comments, masters.
- **S, or whoever integrates:** `CLAUDE.md` of `found/formats` should name the deck's element strings above, and say that `Gathered` is one a section when a deck is read in pieces (decision 1). `sameName` in `src/office/active.ts` is copied in `deck.ts`; export it once. `spine.test.ts` keeps its cases while Word and sheets still rest on them.

## Decisions

1. **The office limits count one section at a time, and the structure once.** One count for the deck would refuse it in one opening and pass it when each piece is a new opening, and would refuse a deck within its size limit for having many slides (`63h1kb`). *Cost:* no ceiling on the paragraphs of a whole deck but its 100 MB of declared text.
2. **A slide with text boxes is scanned twice**, since boxes come after all slides. The boxes are not kept between, so memory is one slide's. A slide with none is scanned once in an opening.
3. **A part is read once.** A slot that repeats a slide is stated `part-malformed` and keeps its number; notes two slides share hang on neither. *Why:* a small file could otherwise name one large part thousands of times.
4. **A slide the order does not reach is read, placed by its part**, with no statement: nothing of it is unread. `hidden` stays what the file declares.
5. **An order list cut short is no order.** Its numbers would be right, but its length would refuse true citations of later slides.
6. **`facts.shapes` leaves out a slide read in part**, and `facts.parts` is `null` when the images could not be hashed, for the same reason. `facts.parts` holds part names and images' hashes, since `checkExtentBounds` looks for both there.
7. **`tables` is `null`:** a deck's tables are in its slides' text and are not listed.
8. **Comments are named by their order in their part**, not by the file's ids, which are GUIDs in the newer form.
9. **Links made on hover are links**, and one naming a relationship the slide lacks is `target-absent`; the old code dropped both. A link with an empty relationship is an action of the show and is not listed, as before.
10. **An embedded file's link names the chart's shape** when a chart leads to it; the old code gave no place.
11. **An empty `mc:Choice` yields to the fallback**, as the spine settled; the old deck reader took the empty branch.

## Questions (technical; none for Bob)

1. `x48v7a`: a SmartArt diagram's words are text a slide shows, and the contract states the part `part-not-opened`. Recommend a later change that reads `ppt/diagrams/data*.xml` into the slide's unit, or as its own kind; charts' titles and labels likewise. Followed meanwhile: stated, at the slide.
2. `3jttbw`: a notes page's slide-number and date fields are read with the notes, as the old reader did, so notes may end in a bare number. Recommend keeping it, since the text is snapshotted in imported citations.
