# What may stand in a font that a copy cut (every entry; what isn't here doesn't stand)

**After 0256a3f63 the third reading's table in read-fonts-2.md goes before the rows marked whole here.**

"Left" = the codes the copy still shows, and what the font says of those alone. Nothing may be decided by the codes that
went, not even whether a font is numbered anew. How: **drop**; **const**; **left** = reckoned from what is left; **whole** =
a value the design of the font or the program that wrote the file fixes, the same whatever letters were used.

Whole fonts hold to it that (a) lost a letter, (b) share any part with one that did, (c) are named by a covered note or
field that a program draws, (d) no page shows but share a part (these go; a field gets the plain font).
One case keeps its own program and the names in it: a Type 1/CFF font that lost nothing and shares with a cut one only
lists (Encoding, Widths, map), since its program holds its own letters alone, all of them left. Its lists are made anew.

| Entry | How | Before this change |
|---|---|---|
| **Order and numbers of codes** | left: by letter, then width, then where first left on the pages. Numbered anew wherever a code isn't its letter's own (known encoding, a language's collection, the letter's Unicode number), the code 0 too; a blank at 32 stays | only where the codes, the covered ones among them, came in rising order: TOLD (a rank among the letters used, which subsetters give, stood) |
| **Simple font** Type, Subtype | whole (Type1 where the program is dropped) | same |
| BaseFont | whole; the six letters by the font's number | same |
| Name | drop | stood |
| FirstChar, LastChar, Widths | left; none stated without Widths | First/LastChar stood without Widths |
| Encoding, a name | whole; stands only where the codes are own | same |
| Encoding BaseEncoding | whole | same |
| Encoding Differences | left: the codes left; names from their letters where the program is carried (own names, `g12`, count the letters used), as they are where the reader's font is meant | names stood: TOLD |
| Encoding, other keys | drop | stood |
| ToUnicode | left; code ranges full for a code's length, or of the codes left where lengths differ; no other key | ranges stood: TOLD |
| **Type 3** FontBBox | left: the boxes the glyphs left state (d1); where one states none, a constant that holds the old box, else refused | stood: TOLD |
| FontMatrix | whole | same |
| CharProcs | left, under names from the letters | same, own names stood unless numbered anew |
| Resources | left: what the glyphs left name, under new names; refused where a glyph shows text or a form in it leans on these | stood whole: TOLD (a picture a glyph) |
| FontDescriptor | as below without program | stood |
| **Type 0** Encoding | whole (Identity); a map of the file's own: left, full ranges, const name | ranges stood: TOLD |
| DescendantFonts | left | same |
| **CIDFont** Type, Subtype, CIDSystemInfo | whole | same |
| DW | drop (1000): some programs state the commonest width of the letters used | stood: TOLD |
| W | left, every code | same |
| DW2, W2 | drop; refused where set from top to bottom and stated otherwise than usual | DW2 stood |
| CIDToGIDMap | left | left only where numbered anew |
| **Descriptor** Type, FontFamily, FontStretch, FontWeight, Lang, Style | whole | same |
| FontName | as BaseFont | same |
| ItalicAngle | const, by whether the name says italic | whole: TOLD (Ghostscript reckons it from where ":" stands over ".") |
| Flags | script, forced bold: whole; serif, italic: by the name (Ghostscript tells serifs by the widths of "I" and "."); fixed pitch, symbolic: left; all/small capitals: drop | stood: TOLD (reckoned from the glyphs used by some programs) |
| FontBBox | left, from the new program; without one, const | stood: TOLD |
| Ascent, Descent | the program's own line measures; without them const | stood: TOLD (Ghostscript reckons them from the glyphs used) |
| CapHeight, StemV | const (StemV by whether the name says bold) | stood: TOLD |
| XHeight, Leading, AvgWidth, MaxWidth, MissingWidth, CharSet, CIDSet, FD | drop | first five stood |
| **Program's stream** Length1 | left; Subtype const; all else drop | others stood |
| **Type 1 program**, a simple font's CFF | drop: glyphs are called by letters all through; the reader shows its own font by the names; refused where one has no name | same |
| **TrueType** glyf, loca, hmtx | left, in the order of the codes, parts of glyphs behind | emptied in place, count of glyphs to the last left, unless "in order": TOLD (place of a glyph among the used) |
| head box, hhea reach, maxp counts | left | same |
| head, hhea, maxp else; cvt, fpgm, prep | whole | same |
| cmap | left, one form: by Unicode where every code has its own letter, else by code (Macintosh and symbol). Which glyph a code shows is decided by that code alone | which maps, and which glyph where two maps differ, hung on the covered letters: TOLD |
| post, name, OS/2, any other table | drop | post, name, OS/2 stood in the emptied form |
| **CFF of a composite font** header, Name | const, name without its six letters | same |
| Top: ROS | whole (Adobe Identity where glyphs are named) | same |
| Top: FontMatrix, PaintType, StrokeWidth | whole | same |
| Top: FontBBox, notices, names, UniqueID, XUID, all else | drop | stood: TOLD (box) |
| Top: CIDCount, charset, FDSelect, CharStrings | left | same |
| String index | the two words of ROS | stood |
| Global and local subroutines | drop, written out in the glyphs | stood whole: TOLD (a subsetter keeps those that the letters used call) |
| Widths in the glyphs, defaultWidthX, nominalWidthX | every glyph states its own; both 0 | stood: TOLD (reckoned from the widths used) |
| FDArray | left: the parts of the glyphs left | stood whole: TOLD |
| Private, else | whole | same |
| CFF whose glyphs are named, or in an OpenType wrapper, in a composite font | as the CFF above | refused, or whole where every covered letter was left, which itself TOLD |

A font whole because "every covered letter stands elsewhere" said just that, so no such exception stands: what can't be made
is refused.
