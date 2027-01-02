# The old cases of 1398, searched at the joint (Port B #30, 1 January 2027)
Branch claude/sm-b30-read-c, on 7604980430. No test ran. Read, not run: a case is said to hold by the code, not by a pass.

## What weighs
No old case was found that would fail. Nothing was weakened, skipped or deleted.

## Mended
- slice/question-keeping contract.ts (a comment): `askedBy` is missing of any run that its member alone sees (ask, suggest, standing ...: `shared: false` in slice/run-kinds), not of one over the whole record alone.
- edge/words marks.ts: "Reversible" said "You can undo this.", untrue of an act that only adds.
- app/plane test/tools.test.ts: a case's NAME alone, untrue by ruling 22.
- ui/home, ui/intake CLAUDE.md: ui/apart runs in the browser too.

## Searched, nothing to mend
- The 44 rungs: every test that names a rung or weight; slice/wizard-scripts `isLight` (none of the 44 takes a draft, app/plane src/drafted.ts); edge/words' protected acts (all eight terminal ones and share_ai_counts stand in WARNED_ACTS).
- app/plane (library digests: words, steps and digests unchanged since 1674b7cb76, where they were worked out), ai-accounts, ai-use, ai-catalog, analysis-proposals, question-keeping, inquiry, find, case-drafts, review-copies, case-checks, case-preparation, contradiction-acts, citing, project-stances, ties, datasets.
- ui/action, apart, assets, case, document, entry, feed, find, home, intake, interface, matter, projects, published, question, settings, wizards: `{ given, each }`, `asks(...)` called by hand, `origin`, moments, `once`, `faults`, `ring`.
- edge/words: item values, new types against unmet-types, added sentences against the avoided words.

## Searched less closely, or not
- ui/ai and ui/subjects: by the names of what changed alone.
- ui/shell: its own old cases were not read again (left-a.md did; they run in ci).
- The 29 packages that only rest on a changed contract: by the names of `askedBy`, `origin`, `DraftWritten`, `FoundHere`, not case by case. dist/installer and ui/signing: by their imports alone.
- New cases were not walked line by line. tool/*, dist/*, e2e: by names.
- substrate/analysis, norm-binding, obligations, time: main's changes (1466); Port's head a3307d65b3 has main in it and is Port's to search.
- NOT searched: 7604980430..5e9f43a2e0 of claude/sm-b29-rest (ui/case steps, ui/matter zone).

## left-pr.md
- Ruling 14: held against `raisedOf.isStanding`, `runFor`/`seenAs`; who is told is now in pr.md. Ruling 8: true (case-mending.ts:107 asks why, four others don't).
- Ruling 4: the count of 260 lines couldn't be verified and was taken out.
- Cites of 5cnh6y and 72p2gr: the lines around every cite searched by keyword, not each read whole; no other sentence found untrue.
- Not done: r36beb in found/recognisers, f49wsh, the notices on `askChosen` and `itsFile`, ids.txt.

## Suites
due.mjs compares own files and `beneathOf` with main (e59aa5d017) and Port's head (a3307d65b3): due is what differs from both. 66 in suites.txt, and ui/shell in ci. Worked out at 7604980430, before main's later commits and 5e9f43a2e0 came.
slice/case-checks is never kept by the build cache until Port's ce97eafe07 is in.

## Ran
Types of edge/words, question-keeping, app/plane with what lies beneath: no error. package-keys --check: 67 lists right. merged --dry-run: no contract notice (dry.txt).
