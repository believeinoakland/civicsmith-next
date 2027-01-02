# Reading of br-low-flaws (7c9ec3e463, 7faf7d3b05, a367e51c77, e01415476e)
No test, `once` neither, was run.

## Mended
1. **law, addresses: another provision said firmly to be this one** (weighed most). The walk went both ways from every place and never looked at days, and the new `holds` said "provision" of all of it. "4" became "5" on the day "5" became "6": asked of the old "5", the old "4" was `provision`. Two sections that became one: each was the other's `provision`. The same for laws that went whole into one code. Now such a place is still listed, but `undetermined`: a walk goes on firmly only the same way, in the order of the days; at the place asked, the move recorded at the version asked is its own. Moves of parts that lie apart don't bear on each other. A move dated by an event alone is not ordered (law doesn't read the event), so beyond the first step it is undetermined.
2. **law, exceptions:** "5(b)" excepts itself from "5"; read at "5(1)", of which the numbering doesn't tell whether it lies in "5(b)", it was read without the limit. Now with `related_undetermined`.
3. **words:** `related_undetermined` said "It can't be told which other rules bear on it", which is not what it means any longer (an exception to a part). Now: "Something read with it may not apply, or only to a part of it."
4. **redaction, hostile programs** (`compact.ts`, for composite fonts as well): a stated length of 1e99 or 2^31 kept the reading going without end; lists copied the whole file once for each of 65535 items; parts that call parts multiplied to 10 levels; font ranges that overlap ran 4e9 steps; names of any length were read. All bounded now, and such a program goes the way of one not understood, or is read as far as it lies in the file.
5. **redaction, what stays as written:** the three entries of the first dictionary that are carried over (kind of paint, matrix, line width) were carried as bytes, with any numbers or signs beside them, and as often as they stood. Now once each and only with as many numbers as they take.

## Looked at, no fault
- What the rewritten program holds: header, its name (the copy's tag and the font's), those three entries, four offsets, the copy's own names, charset, encoding, outlines (glyph 0 and the letters left, in the order of their codes now), eight bytes of private data. No subroutines, no usual widths, no hint values, no notice, no unique id, no box. Whether it is made or left out hangs on glyph 0, the letters left and the program's form.
- By hand, one letter "A" at code 65: `01 00 04 04`; name list `0001 04 00000001 0000000B` + 10 bytes; first dictionary `1D <charset> 0F | 1D <encoding> 10 | 1D <outlines> 11 | 1D 00000004 1D <private> 12`; texts `0000`; shared parts `0000`; charset `00 0022`; encoding `00 01 41`; outlines, each beginning `1C <width>`; private `8B 14 8B 15`. Agrees with the format (Adobe TN 5176, 5177). The 391 names and the standard encoding: count, no name twice, 45 places compared.
- judgments: every order of reasons; undated ones; whole decision unchanged. Nobody above names `why` one by one but `edge/words`, which has the word; the one screen (ui/subjects, proceeding) asks of the whole decision only, where the new reason can't come.
- law: no caller above reads `holds`; `readProvision` is offered to the assistant and to other programs, whose text says what the limit means.
- What a reader learns of papers not seen: `relationsAt` leaves out a relation unless both ends, its passage and its event are seen, so neither a doubt nor a limit comes from one.
- The new cases, line by line; pdf.test.ts "a compact font numbered by codes", pdf-fonts-anew, addresses.cases (they ask which norms, not `holds`; the order stays).

## Known, left
- Two moves of the very same number the same way on one day ("5" became "7" and "9") are each `provision`, as the record says.
- Moves dated by two different events aren't ordered (law doesn't read events), so past the first step they are undetermined.
- MacRoman signs without a plain name leave the program out, as before.

# Second reading, of 4e7b4a9e5b and 4046e21864 (no test, `once` neither, run)
Mended in 0f1cc58c6c (redaction) and 260566328d (law):
1. law, a section still firmly given as another (weighed most): "5" became "7" in 2021 and what then stood at "5" became "9" in 2023: both were `provision`. And a later version that holds "5" again, after "5" had left, had "7" as its own; likewise what came to a number after the version asked. Now undetermined, by the days, else by the versions' line (`isTaken`, `isOfAsked`). One new case; the older case (followed from a later version) asks only that it is listed.
2. law, undetermined for nothing: "5" moved in 2021, a "5(a)" in 2024: where "5(a)" went in 2021 was undetermined; now `more`, since the section went first.
3. redaction: 200,000 steps held for one glyph only (65,535 of them had no bound), a mask of 12,000 bytes was one step, lists made a view for each of 65,535 items for each of any number of fonts. Now 30 million steps for all of a program, mask bytes counted, items found when asked for, 256 fonts, 64 KB a dictionary.
No fault: honest fonts (a letter takes some hundred steps; the greatest font of all, every glyph kept, about half of the bound; 11 levels of parts where the format allows 10); no covered letter comes along; `ownOf`; the limit's words; the cases line by line.
