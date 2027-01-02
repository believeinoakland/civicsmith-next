# paper-field.md, read blind (30 December 2026)

**READY, with the points below governing over the paper.** Without 1 and 2 it would still lose letters silently.

Decided for myself before opening it: I had the notice's own mend (count the value's letters among those left). The paper is right against it, and against me: a carried font mostly holds only the letters its file used, so a letter kept "for the field" is there or isn't by what the covered words were ("Zoe" and "Joe" beside "Zebra"). The mend that the notice names goes against 1264's rule (originals that differ in the covered words alone give the same bytes, or the place is told). Its other half, drawing the value ourselves from that font, tells the same. The paper's rule rests on the value and on what is left alone, both in sight. I tried to part two such originals by it and could not.

756/1264 on width: the value isn't covered, so its width tells nothing; a line that is closed up ends at a field and moves none; a field that reaches into an area goes whole. The rule doesn't touch `followed`.

## What governs over the paper

1. **Fonts that no page shows text in are not kept whole; they are dropped, and nobody is told (against 5.3).** `kept.ts`, `FONT.pick`: such a font stays only if it carries nothing (no `ToUnicode`, `DescendantFonts`, `CharProcs`, stream for `Encoding` or `FontFile*`); else it answers `null`, which adds nothing to `leftOut`. The contract says so ("nor a carried font no page shows text in"). A form with a carried font of its own loses it in every copy, whatever was covered. So in step 2 "changed" means: written anew by `cutFonts`, or let go of (`gone`), **or one that `FONT.pick` drops**. One test decides it for both files, exported from where `FONT` stands. It tells nothing: whether the font was never shown or only in covered words, it is gone from the copy either way, and the same font takes its place.
2. **What a program draws is not only `V`.** Rule 10 of BUILDERS.md, the like of the fault:
   - A choice (`Ch`) shows the display words of `Opt` (the second of each pair), not the value kept for the machine; a list box (`Ff` without bit 18) shows all its options, also with no `V`. Its letters are those of `V` and of every display text.
   - A button's caption (`MK` `CA`, `RC`, `AC`), drawn in the font of `DA` where it has no drawing. "A button shows no value" is true and not enough. A check box's or radio button's is a sign in ZapfDingbats: left alone, unless its font went; then nothing is put in its place and point 5 holds.
   - A `FreeText` note without a drawing shows `Contents` by its own `DA`. The same function takes it.
   - A password field (`Ff` bit 14) shows no letter of its value: passed over.
3. **Where the font is looked up:** the widget's `DR`, the form's, and, where `NeedAppearances` has a field with a drawing drawn anew, that drawing's own `Resources` too. The programs differ in the order, so if the name leads to several fonts there and any of them changed without all letters left, the field is given the plain font.
4. **When all letters are "left" (step 3):**
   - A letter counts only by a code that stands for it alone. "ffi" as one sign is no f; a code whose letters are unknown is none.
   - The blank counts like any letter: without its code its width is written as 0 and words run together.
   - A font whose codes were numbered anew (`recoded` has it) never counts: whether a program finds a letter there hangs on its own way of looking codes up. Such fonts always get the plain one. That codes were numbered anew is seen in the copy anyway.
   - Fonts not carried but with `Widths` or `Differences` are cut too (`cutFonts` passes over a font only where it says nothing of its letters), so they fall under the rule. The notice speaks of carried ones alone; the tests should have one of these.
5. **Letters outside Windows' Latin (step 5): the refusal is right, in place of `unread`.** `unread` is for words that couldn't be looked through; these were. But:
   - only after step 3, and only for a field that a page lists and that is not hidden (`F` bit 2) and has some size, else a copy is refused for what nobody sees;
   - what the member reads for `font_tells` ("The letters the file brings along would tell what was covered.") gives them no way on. The refusal carries the index of a place only if one is on that page, and is otherwise without; **the contract's comment at `font_tells` says the second cause**, and `edge/words` gets a sentence true of both, for example: "The letters the file brings along would tell what was covered, or a form's field can't be shown without them." The remedy, an area over the field, belongs in the contract's sentence.
   - It hangs on whether the font was cut and on what is left, so the refusal tells nothing of the covered words, and no reader outside sees it.
6. **Write the new `DA` on the widget itself,** never on the field above or the form, from which siblings inherit it; and keep all else of the string (size, 0 for a size that fits itself, colour). An annotation may be written straight into `Annots`, without an object: then the page's list is written anew. A widget's own `DR`, where it has one, needs the new name as well as the form's.
7. **The new name** is made free in every `DR` it is put in, as `nameFor` does in `content.ts`, and doesn't repeat a passage (`names.tells`). It must be the same for two originals that differ in covered words alone: count up from a fixed word, not from an object's number.
8. **Order:** after `cutFonts` and `recodeContents`; the old font's name and flags, by which the plain one is chosen, are read before the objects in `gone` are deleted. Before `Kept`, which then keeps the new font by itself, as it carries nothing.
9. **`leftOut`:** `fonts` is added when a field gets a plain font, also where the old one was in `gone` or dropped: neither path adds it today. The comment at `fonts` ("where they would have told which letters were removed") gets "or where no page shows text in them".
10. **`BaseFont`:** `carriedFont` gives a slanted name for Times alone and no bold for Courier. That is near enough; no table is to be added.

## Checked and right as written

- The lines cited in section 1, and that nothing says so today. Section 5.2: `proveHidden` finds no stream and no covered word in such a font; `proveReading` looks at pages only.
- A value that repeats a covered passage is found by `wordsOf` (`SEEN`) and refuses the copy or is told in `stillShown`, as before.
- Rich values (`RV`) reach no cut font. XFA isn't kept, so a program goes by the fields.

## Cases to add to section 6

| Original | Copy |
|---|---|
| a form's own carried font, no page shows text in it | the plain font; `fonts` in `leftOut` |
| a list box with `Opt` and no `V`, a letter of an option covered on the page | the plain font |
| "Zebra puck" with every letter left but no blank | the plain font |
| a font not carried, with `Widths`, that lost a letter of the value | the plain font |
| two widgets that inherit one `DA`, one of which needs the plain font | the other's is unchanged |
| Greek in a hidden field | a copy, no refusal |
