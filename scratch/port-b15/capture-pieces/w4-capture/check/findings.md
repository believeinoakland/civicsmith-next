# Findings on 3a4a9434e, intake/capture (blind)

Differential probe (ways.cases.ts, 80 random histories of filings, cuttings, page parts, marks, purges, expungings against a model): letter, by, lowered, unprotected all agree, but for the below.

V1 defect, src/grade.ts:138 (waysOf, part_unprotected branch). It settles the marks of the moment and keeps `asked: null`. Archive filed as given B, file cut from it, markUnprotected(archive), then marked paid: gradeOf(file) says lowered true; purge the archive: lowered false (probe two.cases.ts "lowered after open"). The letter is C both times. Reverse too: a mark standing at markUnprotected and taken back later stays `lowered` after the purge. Breaks GradeNote.lowered (contract.ts:421), 5amcbs ("unchanged"), and state.ts:19 ("lowered by a mark of a paid result whenever that was made").

V2 defect, src/filing.ts:93 (depthOf), outside this commit. A gone archive counts as depth 0, whatever its own depth was. o > a > b > c (limit 3): a file cut from c is refused container_too_deep; expunge a, same filing: judged fit, then recordReceipt refuses and fileDocument THROWS "an arrival had no receipt (container_too_deep)" (three.cases.ts), undoing the caller's transaction each time it is tried. judgeFiling answers true for it. Breaks FilingRefused/ContainerTooDeep, "All is judged before anything is written", and CLAUDE.md:49.

V3 gap, src/grade.ts:153 (waysOf) with below.ts:62. Equal ways are not made one. An archive given by a member holding one inner archive at N places: every file of the inner keeps the same asked way N times, and is rewritten whole at each place (two.cases.ts: 50 places 8.8 KB, 200 places 34.6 KB for one file). Writes grow as N squared times files, and a row passes SQLite's 2 MB near 12,000 places. Before, nothing was written as no letter changed.

V4 gap, src/grade.ts:51 (isMarked). PaidReader (contract.ts:1444-1447) says null "lowers that arrival too", with no exception; for an arrival purged that came not signed in, null doesn't lower. The code's answer is the sensible one (else each file of a purged archive falls to C) but the contract's comment doesn't say it. Recommend: the contract's comment says it (pv4be6, eamk94).

V5 standard, test/workers/removed.cases.ts:375. The stand-in reader compares documentFacts(...)[0] === undefined, but documentFacts answers null for one not held, so it answers false and never null; the comment above it is untrue and the branch of isMarked for null is not walked.

## After the account, left.md, the page and the earlier findings
None added. V1's reach: the account says no file is cut from a page's document, so it needs a document that is both; the account's reason ("no mark lowers C") overlooks GradeNote.lowered. V4 is the account's own second-to-third decision, whose departure from the comment on PaidReader is told on the page for intake/sources but not for the contract. V2 is told nowhere.
