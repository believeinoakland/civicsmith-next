# br-joint-34: left
In: main (698ce85be and later documents), br-after-x 4dffc8db5, br-photos 01255768a, br-material bdc0198f7. Pushed at 8656b0d07. No suite run, no pull request.
Typecheck: the whole workspace passed on 92f67d563 (222 tasks); since then only comments, documents and main's documents changed.
biome clean; package-keys agree; `canon merged --dry-run` raises only ui/case for `CoveredCopy.followed`, as meant (it is owed).
## To be read by somebody else (settled by hand)
- bd1647f57: packages/slice/renditions/src/tables.ts, the comment over COVERED alone; its three steps in order: create, by_hand out, PDFs' copies out with `followed` in. Photos' step is on another table (`mark`).
- 92f67d563: packages/slice/case-checks/test/workers/judging.cases.ts, "what can't be stated, asked or read": main's mend (`?sig=1`) kept, br-material's (a letter brought in) out. docs/engineering/slices/port/owed/material-trait.md: photos' bullet, br-material's section, both lists of who must act; its two first lines reworded.
- 95eb8737e: titles in comments, 10 files. 8656b0d07: who must act on WhereToGet.
## Read, though git merged it: no fault
Every file that two units changed (renditions contract, marks, copies, covering; case-check-forms, case-document, case-judging, checker's specification; words; case-mending). No key of words twice. No fixture of a test lacks `beside`, `lists`, `publicAt` or `photo`. asked.ts needs no row: no new op or kind of work. The later rulings (1220 to 1245) and 1271, 1275 change nothing here; 1227, 1239 and 1244 are unit 12a's.
Contracts, bytes: slice/docket 98,185; slice/case-facts 96,562; slice/case-evidence 92,085; slice/case-document 90,671; the rest lower.
## Next, once br-cells is read
1. git fetch; merge origin/main, then origin/claude/br-cells. Look at COVERED in tables.ts: both add a step after `by_hand`; one row of steps, after-x's first. `LeftOutOfCopy` gets `whole_cells`, in case-facts, case-document, words.
2. body.md: its part in place of the comment "ITEM 1226", and add it to the first sentence and the readings; ids.txt holds nam833n7m already.
3. Typecheck; then `pnpm check`, once each, in the background, no limit, whole output to a file, the case's one at a time:
   slice/case-facts slice/case-document slice/public-docket slice/renditions slice/case-evidence slice/case-check-forms slice/case-judging slice/case-drafts slice/review-copies slice/case-checks slice/case-preparation slice/case-signing slice/success-records slice/docket slice/docket-signing slice/publication found/jurisdictions tool/case-checker edge/words ui/case ui/document ui/published.
   found/redaction and found/images passed on their branches: only if br-cells changes them (it changes redaction).
4. biome, package-keys, merged --dry-run, push, pull request (ready, no auto-merge, unsubscribe).
