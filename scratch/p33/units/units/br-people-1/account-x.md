# X (item 1175): pull request 1208 without lists
## Branches
- claude/br-people-lists: 5ec5b45c9, with the lists and the hold. Never merged.
- claude/br-people-1: 682291434 takes out all list parts at once, the hold too (62 files, +219 -538). found/redaction and found/images untouched by it. 4e58b9305 (+101 -17) are mends that the reading brought. c1af88a5c merges main b656b4096. The last commit mends one test's types.
## The reading of b36d0b1d5
Right, but for one thing. Read: text.ts (two passages with blanks between), content.ts (the drawn group's own Tf), font-cut.ts (cutEncoding, placeIn, mapsBy), recode.ts, carried.ts, office-telling.ts and the tests.
- LEAK, small, mended in 4e58b9305: in a font that names no letters (no /Encoding) and is numbered anew, the place of a letter in the Macintosh map can be the old code of a letter that went ("!" is place 33; a font numbered from 33 has the first covered letter there). The program kept that glyph. The branch for fonts not numbered anew did the same, on main too, and kept a plain "f" for a joined "fi".
- Left: a TrueType font that names its letters by WinAnsi but has the Macintosh's map alone may keep the glyph at the code beside the one by name, where that letter was covered and nowhere else. Very rare; it tells one letter, not its place.
## Other flaws found, mended in 4e58b9305
- case-evidence: a look saved on main, where one area passed for every number, stood on. e3d3a4171 had voided every old look by its list column, which went. Now step 2 of `look` empties `reading` where an area was marked: read as "read otherwise", so nobody has looked. The marks of it are not shown again (they were with the lists). Any other old look stands.
- case-checks `showsRows`: a covered house number standing as another cell's number (an age) let the table be carried. The listed_person clause had hidden it.
## Migrations
`look` step 2 (above), `covered` step 2 (drops by_hand), new table covered_text. The step that added `lists` was never on main and is gone. An old covered copy isn't found again (its key now holds the reading), and is made anew. Y adds its own column as step 3 of `look`.
## Sealing, for Y
Kept, harmless without lists: `originalSeal`/`isSealed` (on main already) states a sealed fingerprint wherever a copy leaves something out, also for a document that is stated by its fingerprint alone; and `isTyped` of case-checks states no fingerprint of what was typed. Y's keyed fingerprint under a supporting finding can rest on both. The refusal itself (`list_waits`) is on claude/br-people-lists.
## Notices
- Closed whole by X: nymfre95t alone. The other 13 of ids.txt ask for lists that weren't public (6mfsp9, vdyj3p, k8jkfx as reworded): they stay open till Y. ids-to-close.txt and ids.txt are not to be used as they stand.
- Raised: nam833n7m, found/redaction `redactFile`, the black's width (item 756); 516a39275 mends it. None of split.md's others: X mends them at once.
- n0725y7e7 (PhotoMark) stays for Y; its text says that screens ask of lists on a photo, which is no longer so.
## Papers
case-people-answers.md has a new head that governs; its body is as it was, for Y. material-trait.md still speaks of part 1 as standing: Y or its own unit rewrites it.
## Where it is decided that an address or a number must be covered
One rule, one place, for a document in a case: `coversOf` in packages/slice/case-evidence/src/look.ts (everything found that no member said is no person's, and what was marked). It doesn't ask whether the document was public. Nothing was changed for that question. Its answer is kept with the look (`look.covers`), and `lookOf` gives that to `materialIn`; so a new rule must also void looks from before or read them anew.
Apart, and not by that rule: a review copy's words of a document that nobody looked through lose what has the form of an address or a number (`coveredByForm`, slice/case-checks/src/copied.ts), and a docket entry goes by what the member says of it (slice/docket).
## Checks
At 83d012675, pnpm check: found/redaction, found/images, edge/words, slice/case-facts, slice/renditions, slice/case-checks, slice/case-document and slice/case-evidence, all passed, no failure and no timeout. Typechecks of what uses found/redaction, found/images, edge/words and case-facts passed with them.
After it: a merge of origin/main, one test's formatting (which stopped ci at biome on 83d012675) and the key list of renditions (wzpvt6's title changed in the canon meanwhile). Nothing was run again for those; package-keys and biome are clean.
Not run here, open again since case-facts changed, ci shows them: the suites of case-judging, case-check-forms, review-copies, case-signing, case-preparation, success-records, tool/case-checker, ui/case, app/plane.
Pushed at 6badbc74f.
wzpvt6 now speaks of "every photo in a case that wasn't public": the code's behaviour for photos of public documents is not looked at here.
