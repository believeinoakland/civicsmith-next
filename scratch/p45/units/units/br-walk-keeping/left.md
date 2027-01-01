# left (br-walk-keeping)

## Litigation holds (nothing built; Bob's question)
- C12: no "Remove for good" on a member's own account (`expunge_observation`), whose refusal under a hold is what the question is about. Taking back and opening are there.
- C10: no "Remove for good" of a source's link (`expunge_people_item` with source and person). A wrong link can be said again for the same person (evidence, readers), but a link to the wrong person stays until that is decided. Built only: the link's reading log goes with the link when the existing op expunges it; the hold is asked as before.

## Not built, and why
- G3, one line of a PDF's page: the place grammar knows a page, a run of a very long page and a rectangle (`PdfPageExtent`). Smallest way that holds: a line span (first and last line of the page's text, with its digest) as part of that extent in found/passages (grammar, reader, containment, "outside" bounds), its words and spot in intake/text (passages, missing, pieces, places), moving a citation to a newer copy, the redactor's place, and the selection in ui/document (reading, citing). About 450 lines, 4 to 5 suites (found/passages, intake/text, slice/content, slice/citing, ui/document). Making each paragraph a unit in found/reading is shorter (about 80) but changes the address of every PDF passage already cited.
- C8, refusing a day before the entry's: not built. The entry's time is when it was *recorded*; a source may have agreed the day before Ann wrote it down, and a refusal would make her write a false day. The row says "a day before the detail itself was recorded" instead. A day to come was refused already. The day alone is told as a day, by this device's zone; the record still holds an instant. intake/sources itself is unchanged.
- D14 (history of a reopened question): an act on the question, told on its own page. C17: who had ratified a sweep now out of force isn't answered by slice/sweeps (`ratified: null`).

## For others
- ui/shell (Port B): when every item of a set was refused, no receipt "Recorded by" beside the refusal (C15, C20 too); `#came`, src/acts.ts. About 3 lines.
- ui/projects: links from a project's lists open a document within the project (C3's second half); not pressing now.

## For whoever reads and lands it
- Packages whose code or tests changed, each owed its one check: ui/document, ui/intake, ui/assets (one CSS line), edge/words, substrate/people, substrate/ties, intake/review, intake/source-parts (one case), slice/contradiction-acts, app/plane.
- pnpm check ui/document ui/intake ui/assets edge/words substrate/people substrate/ties intake/review intake/source-parts slice/contradiction-acts app/plane
- Changed older cases, typed but not run: people `locked.cases`, `people.cases`, `readings.test`; source-parts `owners.cases`; contradiction-acts `questions.cases`, `crossing.cases`; review `said.cases`, `world`; ui/document `document.test` (one line).
- Open requirement notices on these packages, not this unit's: nr8pcx6q1, nmvqf9sd5, nkzcrnm2a, npkqtg6ta.

## Added by the first reader (31 December)
- Mended: ec2086f86d (`read_source_link` carries no rung, an observation, as `read_detail`), 2b1ff8c71b (`themesOf` names a theme that something placed went from once the row is gone too; new case), e5d0043c66 ("none matched" of the whole only where all of it was looked through, as a cited or opened part is looked through by itself; "couldn't" beside "waiting" reads "in all of it"; a name by hand is held to the passage's own letters).
- Go by `once` first, new or changed since their last pass: substrate/ties test/themes-of.test.ts, ui/document test/keeping.test.ts, substrate/people test/source-links.test.ts. None was run by the reader.
