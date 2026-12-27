# Blind verification: the open notices on seven slices and the case checker

Branch `claude/s-notices-slices`, `origin/main..ec09e2ad`. All 94 notices were read with their before and after. Each has a row, and the counts in the report (83 (a), 1 (b), 4 (c), 6 left) are right. The packages' tests were not run. One new probe was run on the checker, and one on the front matter's writer.

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `packages/tool/case-checker/src/check.ts:77` |
| V2 | gap | `packages/tool/case-checker/src/specification.ts:245` |
| V3 | gap | `packages/tool/case-checker/test/check.test.ts:433` |
| V4 | standard | `packages/tool/case-checker/contract.ts:346` |
| V5 | gap | `packages/slice/bias/src/positions.ts:14` |
| V6 | gap | `packages/slice/bias/contract.ts:398` |
| V7 | gap | `docs/engineering/slices/below/notices-slices-port.md`, contract changes |
| V8 | gap, older than this change | `packages/slice/guides/src/held.ts:240` |

**V1, defect. `tells_hour` misses material with no receipt, which is every source who came another way than a knock.** `cameIn` is read from `source.receipts` alone. The format leaves `receipts` empty "for a source who came another way" (`slice/case-document/contract.ts:138`), and `fj0ceq` covers uploads as well as knocks. *Probe:* `unnamedMinutes` with `receipts: []`, custody "handed it over", day `2024-03-04`, and a token of `20240304093112Z`: no `timestamp_differs`, so the case tells 09:31:12 and the checker is silent. The case itself states the day, in `custody`. The new promise of `TimestampFault` (`contract.ts:343`) is broken: it says "of the first day the source handed the document over", not "of the first receipt". The specification's "later than the first day of `receipts`" (line 245) also means nothing where the list is empty. *Second case, same cause:* receipts of the 4th and the 8th with a token of `20240308101500Z` pass, though that token tells the hour of the second handing over. The report's decision 3 records the first of these as a tradeoff, but neither the contract nor the specification says so. *Mend:* judge by the days of the source's own custody hops too, or state the limit in both texts. Breaks `bas156`, `trshaz`, `tk2hrm`, and the contract's own words.

**V2, gap. The specification doesn't say that a token which passes may still be the first one.** `fj0ceq` says that which token it is, is "never judged from its date, since a first request that failed may be answered the next day". *Probe:* receipt of `2024-03-04`, token `20240305004000Z`: no fault, though it may be such a retry. Line 245 gives the date test as the whole rule, and so does `TimestampFault`. A reader will take a pass as proof that no hour is told. One sentence in each would do; it needs nothing from `slice/case-document`. Breaks `fj0ceq`.

**V3, gap. Only one receipt is ever tested.** `unnamedMinutes` (`test/support.ts:355`) has a single receipt. No test has none (`cameIn` null) or several out of order, so taking the first listed, or the last, in place of the earliest passes every test. The probe shows the code does take the earliest. Breaks `2nzkzj` read with the contract's promise.

**V4, standard. The new rule is not cited to the entry it comes from.** `TimestampFault`, `judgeToken` and the test cite `bas156` ("Published case") and `mwv4q5`. The rule that a case with an unnamed source carries only the later timestamp is `trshaz`, with `fj0ceq` for how the two are told apart. `trshaz` was reworded again under item 358, and a further change to it would raise no notice here. Breaks `jjnbmj`.

**V5, gap. The reason given for `nce5w5y1n` (and others under "Ops") is not true of bias.** The report says "every write here is in an op ... what takes one outside an op only reads". `debtsRaised` and `evidenceFallen` take a `CallContext` outside an op and are what a standing reader would call. Through `positionAt` and `numberAt` they reach `keyOf`, which draws a key and inserts it (`state.write`) the first time. Under an `away` context this is a write that `CallContext` says a package "must itself refuse". The key is bias' own and tells nothing of the call, so little is at stake. But the row should say so, or the key be drawn elsewhere. Found by reading, not by a run. Breaks `kernel/ops` `CallContext`.

**V6, gap. What the contract newly promises of `heldFor` has no test.** `citation_not_in_use` and `SetFinding` now say that a passage of a document that can't be cited now is refused with why. `askPassages` does pass it on, by reading (`judge.ts:52`). The only `heldFor` a bias test shows is `threat_found` (`sets.cases.ts:228`); neither `not_citable_yet` nor `observation_withdrawn` appears in any slice's test. Breaks the contract's promise, by `2nzkzj`.

**V7, gap. The list of users is short.** It says `slice/inquiry` cites the old title of `ddfese` twice. It does so four times: `slice/inquiry/contract.ts:328`, `936`, `1761` and `1847`. (`3ez2qf` once, line 1645, is right.) It also names `slice/inquiry` as the user of the changed bias items. By grep, no other package names `SetFinding`, `SetFindingCode` or `registerWorkProducts`; `slice/inquiry`, `slice/import` and `slice/case-drafts` use other items of bias. `editionsOfFinding` is used by `slice/public-read` (`src/pages.ts:273`), which the table leaves out; only its comment changed, so nothing there has to.

**V8, gap, older than this change. A page of guides is not held to its size.** `sizeOf` counts the guide's text alone. Beside each stand up to 20 reviews of 2,000 characters, and now a reason of 500. A page of 200 guides can so carry over 8 million characters beyond the 4,000,000 of `PAGE_TEXT`, whose comment says why the limit is there. This change adds little to it. Computed from the limits, not run.

## Looked at and found sound
- **Front matter in bias.** 800,000 made texts of quotes, ` #`, brackets, separators and emoji, through a copy of `inFrontMatter` and `sentence` with a shorter limit: none that `frontMatterCarries` refuses. A lone half of a pair is refused before, by `isText`.
- **Guides, `xq44j7`.** Every read that shows a guide goes through `shownOf`; the reason goes when expunged, and the assistant gets `null`. Any contributing member may withdraw; the author keeps the guide.
- **`keptAway`.** Only an assistant's sight holds it (`kernel/authority/src/sight.ts`); `weeksToOpen` answers the interface's class alone, and a bias set is limited to one project.
- **`t5w5rx`, a whole edition.** `reachOf`'s case `edition` reaches that edition and what the next says of it, and another case stays readable. Tested. An order that requires deletion is rightly listed as left.
- **Others opened:** `n58kvtt0g`, `n8yne2wq1`, `n92ckm062`, `n398dj4wc`, `nz3r51a4g`, `nd9r8f6ab`, `nne43vseh`, `nrv4gkrqz`: the code is as the row says.
- **What is left for deletion.** `kernel/store` does put the published scope and published files beyond `expunge` and `deleteFile`, as the report says.
- **Titles.** Every citation in the eight packages carries its entry's title now. `canon stale --local` could not run here (it needs `npm ci` in `tools/canon`), so the titles were compared by a script.
- Nothing the contract excludes was brought in: no old ids, open-work marks or SQL outside the store's handle in the change.
