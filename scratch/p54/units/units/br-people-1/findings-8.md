# Eighth reading of pull request 1208: the newest mends alone (22e5eea97, 7537349e4, a816c74f7, 32a7c3cdb)
Stopped at the coordinator's word. The check of the packages, started before that word, had come to its end by itself. Findings-7 was read after my own reading.

NOT CLEAN. Mended in b36d0b1d5 (nobody but me has read it):
1. LEAK. text.ts: two covered passages of a plain text with three blanks or more and nothing else between them. The first change took the blanks, the second reached into them, and `Edits` passes over a change that overlaps: the second name stayed. By reading; a name that is looked for elsewhere would have refused the copy, one of two or three letters stayed. A mistake of 7537349e4.
2. WRONG FONT. content.ts: a drawn group written again left out its own `Tf` where the page's font had the same name and size, so its letters showed in the page's font. A mistake of 22e5eea97 (`told`). The proof doesn't see it, since what stays on a marked page isn't compared.
3. LETTERS LOST. font-cut.ts: a TrueType font read by the Macintosh's places (1,0) lost the glyphs of accented letters and curly quotes (before 1208 too); one numbered anew lost the letters that its encoding's base told by their code alone; a joined "fi" lost its glyph in a map by letters.
4. REFUSED WITHOUT NEED. carried.ts: a Type 1 or CFF font whose map says "fi" in two letters.
5. SMALL. A Word table of many columns grew past its page (2,000 each; now 9,000 together at most); recode.ts gave no rest between pages; over 255 codes it would have wrapped.
Read and found right: `settle`/`forget`, states saved and restored, blanks after letters that went, `Tm`, `TJ`, packGlyphs, packCompactGlyphs, widths, ToUnicode, `Known` with `lost`, png.ts, filters and links in workbooks, kept.ts.
Weighed, left: forms with no resources of their own, or that show text in the font of whatever paints them, refuse where a font is numbered anew (rare); `settle` is quadratic in moves that wait, only in a file made for that.
Tests: `pnpm check` of found/redaction, case-check-forms, case-checks, review-copies, edge/words, ui/case and app/plane, over both commits: all types right and every suite passed but one test, my own of the hold in case-checks (its expected answer left out `told`). `package-keys --check` was not run after the merge of main.

THE HOLD (list_waits / listsMayLeave) is written, compiles, and review-copies' case of it passed. The case-checks test is put right since, and not run again. So the hold is NOT pushed: it is the one local commit on br-people-1 after b36d0b1d5, and 0001-*.patch here. No notice was raised. The pull request's description was not touched.
