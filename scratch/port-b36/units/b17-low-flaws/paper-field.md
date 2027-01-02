# A form's field on a covered copy of a PDF (the second half of najfz6f92)

On paper only, 30 December 2026, by reading `claude/sm-b17-low-flaws` (218305d88). Nothing was run. Paths are in `packages/found/redaction/src/pdf/`. Canon: ebkgzt, vdyj3p, vkn739, 8ghvb1.

**It isn't built, since the mend that the notice names gives something away.** This paper says what, and proposes another.

## 1. What goes wrong

A field (`/Subtype /Widget`, `/FT /Tx` or `/Ch`) may state a value (`V`) and no drawing of its own (`AP`), or the form may ask that all be drawn anew (`NeedAppearances`). The reader's program then draws the value itself, in the font that the field's `DA` names, looked up in the form's `DR`.

- `walkPage` (`redact.ts:203-225`) notes a font's codes for what pages and annotations *draw* (`drawnBy`). A value drawn by nobody is noted nowhere.
- `cutFonts` (`font-cut.ts:70-139`) goes by those codes: `held.before` and `held.after` (`FontUse`, `content.ts:172-179`). A font that lost a letter, or whose glyphs stand in the order in which each came, is cut to `after`, its codes perhaps numbered anew. One with nothing left in `after` goes whole (`:97-99`).
- `Kept` keeps `V`, `DA`, `DR`, `NeedAppearances` (`kept.ts:414-445`, `:581`), so `DR` leads to the cut font.

So of "Zebra puck" only the letters show that stand on a page too. No refusal, nothing in `unread` or `leftOut`: the copy says something else than the paper, and nobody is told. A field that lies in a covered area goes whole (`dropAnnotations`, `redact.ts:529`) and isn't meant here.

## 2. Why the letters of the value may not simply be counted

The notice proposes that they count among those that the font still shows, or that the copy draws the field before the font is cut. Both keep in the font a letter that no page shows any more **where the font had it**, and leave it out where it hadn't.

- A font carried in a file mostly holds only the letters that the file used. Its program may have cut it to the pages' words alone, without the field.
- Two originals, alike but for the covered name: "Zoe Marsh" in one, "Joe Marsh" in the other; an uncovered field says "Zebra". No other Z is on a page.
- Counted, the copy of the first holds a Z and draws "Zebra" whole; that of the second holds none and draws "ebra". The copy so tells that the covered name has a Z.

That is what the package's rule forbids: two originals that differ in the covered words alone give the same bytes, or the place is listed (`CLAUDE.md`, "How wide words were"; `font-cut.ts:1-3`). Drawing the field ourselves tells the same by its drawing. Refusing where the font lacks a letter tells it by the refusal.

As it stands, nothing leaks: `after` says only what is left.

## 3. The rule

> **A value that a reader's program is to draw is drawn in a font that every reader carries, wherever the font that it names was cut and doesn't show, by what is left on the pages, every letter of it.**

Whether that is so hangs on two things alone, both seen in the copy anyway: that the font was cut, and which letters are left. So no two originals are told apart by it.

In order, after the pages are walked and before `cutFonts`' result is written:

1. **Which values.** Every widget left on a page, and every field above it, with `FT` `Tx` or `Ch`, whose value is a text (or a list of texts), and which has no `AP`/`N`, or whose form says `NeedAppearances true`. `V`, `FT`, `DA` are inherited through `Parent`, then `DA` from the form (as `dropAnnotations` walks up, at most 64 steps). A button shows no value. An empty value asks for nothing.
2. **Which font.** The name before `Tf` in `DA`, read by `operations`, looked up in the widget's own `DR`, then the form's. If its object isn't one that `cutFonts` changed or let go of, nothing is done: it shows what it showed.
3. **Is every letter left?** The letters of the codes in `use.after`, by `font.told` (`fonts.ts`), against the value's, as code points, line ends apart. If all are there, nothing is done.
4. **Else another font,** one for each cut font and not for each field: `/Type /Font /Subtype /Type1 /Encoding /WinAnsiEncoding` with no program and no widths, `BaseFont` the family that `carriedFont` (`carried.ts`) finds in the old name; where it finds none, `Courier` for a font whose descriptor's `Flags` say fixed width, `Times-Roman` where they say serif, else `Helvetica`, with bold by name. It stands in `DR` under **a new name**, and the field's `DA` names that, since the old name may be shared with a field that needs no change.
5. **A letter that this encoding hasn't** (Greek, Chinese) can't be shown surely by any program: the copy is refused with `font_tells`, as where any other font can't be cut. Whether it is refused hangs on the value and on what is left, not on what went.

`leftOut` gets `fonts`, which says already that fonts were cut.

## 4. What it doesn't do

- It draws nothing itself. A drawing made by us would have to fit the field's height, its comb, its breaks; every program does that for itself.
- It doesn't look at a field that has a drawing of its own where `NeedAppearances` isn't said. That drawing's codes count already. Typed into later, a program may miss letters; the copy is for reading.
- It doesn't keep the exact look of the value's letters. The words are the paper's, the typeface is near it.

## 5. What to look at, for the blind reader

1. **`DR` and the names.** `Names` renames keys that tell something (`kept.ts:830`, `withFonts`), `DA` with them. The new name must be one that it leaves alone, and must be put in before `Kept` runs.
2. **The proof.** `proveHidden` (`redact.ts`, from "Every string, name and stream the copy holds") goes through every object: the new font holds no stream and no covered word. `proveReading` reads pages, not values: nothing in it changes.
3. **Fonts met through the page alone.** A `DR` font that is an object of its own but named by no page isn't in `walk.fonts` and stays whole. Could it tell of a covered word? Only if a page showed it, and then it is in `walk.fonts`. I found no hole; please try.
4. **Is refusing right in step 5?** The other way is to keep the copy and put the page in `unread`. I chose the refusal, since a wrong word on a copy is worse than none, and the case is rare: a form with such a value, no drawing, a carried font shared with a page, and a letter covered there.
5. **Rich values (`RV`)** name fonts by family in their own markup, not by `DR`: no cut font is reached by them.

## 6. Cases, in a small file of their own

| Original | Copy |
|---|---|
| "Zebra puck" in `/F1`, shared with a page that loses "Zoe" | the value stands; `DR` leads its `DA` to a font without a program |
| the same, every letter of the value left on the page | `DA` and `DR` lead to the cut font, unchanged |
| the same pair with "Zoe" and "Joe" covered | the same bytes, both ways |
| the font let go of whole (`gone`) | as the first |
| the value and `DA` stated by the field above, `DA` by the form | as the first |
| a drawing of its own; the same with `NeedAppearances true` | unchanged; as the first |
| a value in Greek | refused, `font_tells` |
| the field in a font that nothing was covered in | unchanged |

**Contract:** `redactFile`'s comment gets one sentence: "A field's value that a reader draws itself stays whole, in a plain font of the reader's where its own was cut." No type, no code changes. The other half of the notice (`program_data`: "the cells it kept of other workbooks" is true of XLSX only) is one clause in the same comment and goes with it.

**Size:** about 90 lines in a new `src/pdf/fields.ts`, 5 in `redact.ts`, 120 of tests.
