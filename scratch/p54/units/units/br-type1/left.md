# What is left. Branch claude/br-type1, pushed. NO test was run: types, biome and Node's parser only

## Runs due, found/redaction alone
1. `pnpm -w once test/pdf-older.test.ts` (new, two cases), then `pnpm -w once test/pdf.test.ts` (one case changed: the fixture type1.pdf now carries a FontFile3).
2. Then the one `pnpm check packages/found/redaction`. `pdf-compact-names.test.ts` covers `packNamedGlyphs`, which was parted in two (`compactGlyphs`); its expectations are unchanged.
Packages above: contract unchanged, none of their tests has an embedded Type 1 font (searched: renditions, withholding, review-copies and all others), so no case of theirs changes. Main isn't merged in.

## To read first
`src/pdf/older.ts` (whole; flex in `callOwn`, accents in `drawTwo`), then `entryOf`, `compactGlyphs`, `packNamedGlyphs` in `compact.ts`, `simpleOf` in `font-table.ts`.

## Not done
- The notice's second paragraph: a compact (Type 1C) program that makes a letter of two others, has codes in a simple font, or uses an expert list is refused as before; it leaks nothing. The notice's "To mend" asks for Type 1 alone. Closing n8tz6fynh loses that remainder unless it is noticed anew. Not raised by me: the coordinator decides.
- No reader's program (a viewer) has drawn such a copy; the outlines are compared as numbers in the case.
- Length: see the report. Over the 250 lines asked.
