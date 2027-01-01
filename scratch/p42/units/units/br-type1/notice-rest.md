Left over from `n8tz6fynh`, which mends this for the oldest kind of font program (Type 1). `redactFile` still refuses a covered copy of a PDF (`font_tells`) where a letter was covered in a font with a compact program of one of these kinds, and a letter left has no plain Latin name:

- one that makes a letter of two others (an accented letter of a converted older font: `endchar` with four numbers);
- one in a simple font that has its glyphs by codes and not by names;
- one in a simple font that uses one of the two lists of names, or the encoding, of expert fonts (small capitals and the like).

In a composite font the first of these refuses the copy whatever its letters are called.

Nothing leaks: where the program isn't understood it is left out, and no copy is given that could show a letter wrongly. What a member notices is a refusal for a file that could have had a copy. Weight 3, rare.

Where: `src/pdf/compact.ts`, `writtenOut` (case 14), `namesOf`, `glyphsByCode`.

To mend: write out the two letters by their codes in the standard encoding, as `src/pdf/older.ts` does for `seac`; take the glyph of a simple font's codes by its place, as readers do; and add the format's two lists and its expert encoding to `compact-names.ts`. Some 80 lines and one case.
