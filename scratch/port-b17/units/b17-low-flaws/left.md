Built whole: paper-field.md with the ten points of paper-field-read.md, and read.md finding 4. Nothing is left of either.
For a reader, hardest first:
1. src/pdf/fields.ts `isLacking` and `withFont`: can two originals be parted by which font a field gets?
2. src/pdf/font-cut.ts `alsoCut`, which isn't in the paper: fonts that share a program with a cut one are cut too, and refuse the copy where they can't be.
3. A check box's or radio button's sign whose font went refuses the copy, as point 2 and 5 say. With `NeedAppearances` and an embedded ZapfDingbats (some PDF/A forms) every such form is refused. A plain ZapfDingbats, which every reader carries, would show it as well; not built, since the reading says that nothing is put in its place.
