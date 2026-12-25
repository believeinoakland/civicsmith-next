# w4-capture-family: part 1 (points a to c) is built and pushed; part 2 (d to g) is next

The branch holds the four pieces' branches, claude/p16-instant-unknown and main as of 25 December 10:30 UTC. Merge main again first (`gh api` alone works, not GraphQL). The final run of part 1 is `check6.txt` beside this file; `t.sh <intake/capture> <cases file's name>` runs one cases file, `tc.sh` type-checks.

## Built
- app/plane starts captured-files, capture, gathering, review, withholding; holds, readings, rebuilds, items, `largeArchives`. Nobody fills `registerRunReader` or `registerPublishedReader` yet: no package offers them. `intake/sources` and `slice/operations` register theirs themselves.
- tools/world-capture starts the five and gives `keeping`; every world hands it to file safety. tools/world too.
- `pnpm typecheck` whole: what is left is edge/words alone (three errors: src/words/codes/intake-capture.ts:70, src/words/refusals.ts:2932 and :2954), which every ui package and the bundlers rest on. That is point (d). Then `pnpm check` edge/words, ui/subjects, ui/document.
- Mended by the type check: slice/find (`areSetAside`), ui/subjects (`heldAt`, `heldDocument` are intake/review's), ui/document (`record.ts`: an account whose words are `null`; the words `screen.document.account-stayed-behind` are in edge/words).
- Tests brought into step: file-safety (use, rebuilt, grade, tools), acquisition (comparing), restore (whole). A file fetched has no name unless its source gave one.
- The four worlds take tools/clock (`turbo.json`, `package.json`, `tsconfig.json` too).

## Found and mended across the pieces
- A removal left no alarm for the packages that read `documentsGone` (9pt351): `withholding-clear` is now due at once after each removal. Proven by removing.cases.ts of intake/sources.
- An archive's copy that nobody can date counted as taken when it was served: `AddressServed.at` is `null` for it, and review passes over it for versions, links and verdicts.
- `sourceOf` in gathering's src/filed.ts: a rendered page of an archive states the instant of the copy shown (`Rendered.archivedAt`); where the archive says none, the rendering isn't used.

## Contract changes, with who must act (for the page's "Must act")
- intake/capture `withdrawLinks` new; `AddressServed` (`at` may be `null`), `addressServings` -> none (review, gathering, withholding are in step); `cutArrivals`, `setDocumentEdge`, `factsChanged` -> none (comments; `factsChanged` tells files and copies cut too).
- intake/review `areSetAside` new, for slice/find, in step; `AddressVersion`, `newerDocuments`, `cutReviewed` -> none (comments).
- intake/gathering `forgetRequestsUnder` -> none: the comment no longer promises that the log's address goes. The code never took it out.
- intake/withholding `documentsGone` -> none (comment: the alarm).
- intake/file-safety `FileSafetyStart` (`keeping`), `startFileSafety` -> none: app/plane and every world are in step.
- kernel/provenance `isSameAddress` new on the contract -> none.

## Notices to close with the pull request's number (all taken)
- capture: nee07ts06 n9n5sk9q0 njh20b4hs (its rest in slice/operations is point e) nsrappgfp n37hemscx n881bme8q n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge nxgkhyfaz nk12mkxt0 n8psfhbz8 nc86kyx0k nv22nhc78
- gathering: n5vv9hhyn nv2rxb2e6 nfzqbqfc9 n262pyq6z ng9zeqdb3 nm0zap4xj n2f81q1h1
- review: n0p1h86ra nvqsn9tdr nqc6qbts6 n3e0y2cwa; withholding: neq1dy5wh nz76n9gkq nqhxxws2v n0fq2eh69
- nfbztdag1 stays open until the last copy of the clock is gone. Raised: n41zqmz2g on kernel/record `EdgesWithdrawn`.

## Decided, each with its tradeoff
- The reason of a match stays whole for now, by the notice n41zqmz2g: rewriting the edge makes the cutter its author, and expunging the versions keeps every machine's link in that bundle from being withdrawn again. `cutReviewed` says so. The cost: a paid address given alone as a match's reason stays until kernel/record has the item.
- `facts`: nothing fills it. Every refusal of the four that promises a name names documents, in `items` or `heldFor`, and why a copy was refused is told by `redactionsOf`.
- An archive's copy with no known instant is last in `documentsAt` and newer than nothing: a page's later version held only so isn't told as newer.
- The clock removes the worlds' own `now`; `pass` and `wait` advance it.

## Questions for Bob
None new. qm0f8pp6d, qny0exanm, qy0j95h3k, qymjc1j19 stand.
