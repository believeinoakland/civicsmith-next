# dd8aa6b3c, 0d637c431, f80e237e0, read 30 December 2026: SOUND with the mends below

## Which font a field gets (`isLacking`, `withFont`): sound
All that decides is the value, which fonts a covered word stood in, and what is left (`Left`). `gone` is `after` empty; `isFontKept` goes by whether a font was shown at all; fonts numbered anew are always `null`. Names `Fn1..` count up; the plain fonts' order is that of the annotations. The refusal hangs on the same, so tells nothing. I found no pair that parts there.

## Pairs that did part (Zoe/Joe), in what the copy still holds: MENDED
1. A shared `Encoding` with `Differences`, or `Widths`: `alsoCut` knew the program and `ToUnicode` only. pdfTeX writes one list of the names used for all fonts of an encoding, so the bold font still named the Z of the regular one. Such a font keeps its program and only its own letters there (`beside`). Shared `CharProcs`, `W`, `W2`, `CIDToGIDMap`, descendant, own code map: cut whole with the other.
2. The tag before `BaseFont`/`FontName` (and in a CFF program's name): cairo and pdfTeX reckon it from the letters used (from memory of their sources, not looked up). Written anew by number.
3. A covered annotation's drawing was walked apart and its codes never counted: a font shared with the page kept the letters. Counted now (`Walk.takeOut`). Where a program draws it (no `AP`), the font that its `DA` names is cut (`fontsNamed`).
4. A composite font's own code map (stream `Encoding`) listed every code used; `W2` too. Cut; refused where the map rests on another (`UseCMap`) or `W2` is used for vertical writing.

## Shows less than it says, or not told
5. MENDED. `OF_SIGNS` missed Wingdings, Webdings and the like: a caption in one was given Helvetica's letters in place of signs. Refused now.
6. MENDED on the way. A font written inline whose letters all went refused the copy; it is left out.
Otherwise none: hidden fields, passwords, lists, notes and inherited looks are right; `fonts` is said each time.

## The sentence: holds for both causes, a check box too. The remedy stands in the contract, as the paper asks.

## A check box or radio button whose sign font went: described, not built
The governing reading says "nothing is put in its place", so it isn't under the rule as it stands. It would be safe: ZapfDingbats is one of the 14 fonts every reader carries, a caption's code means the same sign in it, and whether it is given hangs on what is left alone. Only where the old font is itself ZapfDingbats by name (`/dingbats/i` after the tag); in Wingdings or Adobe's Pi font the code is another sign, and stays refused. About 6 lines: in `withFont`, before the refusal, `drawn.letters` all in 0x21..0xFE and the name matches; `plainFor` then answers `{Type Font, Subtype Type1, BaseFont ZapfDingbats}` without `Encoding`. One case beside the present one. Recommended; needs a word that point 2 of the paper is changed.

## Left, for the coordinator (a flaw notice on `redactFile`, low)
- `FontBBox` of a Type3 font, or of a descriptor, stays as stated. A program that states there the box of the used letters alone tells how high or deep the largest of those that went was. TrueType programs are already measured anew (`measured`), their descriptors not. Also a code map's `codespacerange` where it was fitted to the codes used.
- A form's font that no page shows and that isn't carried, but shares its `Encoding` object with a cut one, keeps the whole list. Not cut, since such lists are mostly the full ones and a field needs them.

## Tests
`test/pdf-shared-fonts.test.ts` (new) once, then `pnpm check packages/found/redaction` once: green, nothing run twice. `slice/renditions` and `app/plane` run in ci. pr.md amended.
