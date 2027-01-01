# Unit H, first half (claude/six-filings; removePassage, registerSentLetters, whenExpunged files: true and asItCame wait for 935)
Commits: b790fcb28 (merge of origin/main at 68810bbc9), 0c3673660 with its test's mend 99e1c5981 (slice/action-keeping, app/plane, worlds), e97a0085f (slice/filings, page fl24-h.md).

| Point | Done | By | Second half |
|---|---|---|---|
| 1 merge | Whole. Against main, app/plane, edge/words and the lock only gain lines of slice/filings; no line of main lost. slice/projects' world and tools/world-stances have main's side, the latter with `beneathArrivalsOf` put back for imported.cases.ts | b790fcb28 | merge main again once 935 is in |
| 2 letter as sent | Nothing: all of it calls 935 | - | whole of point 2, `FilingsStart.withholding`, `elsewhere` on the page, the hold-then-release case. `emptied` still names no document: do it with the step that uses it |
| 3 entry (n4fh9ga3g) | `EntryShown.passageRemoved` ({came, removedOn} or null; sendings only; null where the document isn't seen), start reader `passagesRemoved`, six test worlds, one test. slice/action passes it on by type | 0c3673660 with its test's mend 99e1c5981 | app/plane src/compose.ts: replace `passagesRemoved: () => null` by `asItCame(withholding, ctx, document)` (refused -> null; take came and removedOn). Then close n4fh9ga3g |
| 4 digests (925, 936) | fingerprint, partner's fingerprint, stamp's sha256 of the file go; print is kept under a secret of table `mark_key` (administrators_only); compareCopy says `undetermined`; one test | e97a0085f | nothing, but removePassage must not find a letter by the plain digest of a version whose words went before the sending: use the keyed print (`holdsPrinted` with `secretOf`) |
| 5 venue (nvq71ak2d) | src/venue.ts, used by blanks, basis, lines, outgoing; tests for County (with Town Clerk beside it) and federal | e97a0085f | nothing. Standard of evidence left by kind: the profile states it for all whom the kind's laws bind; exhibitsFor unchanged |
| 6 size | 97,349 -> 94,300 bytes with points 4 and 5 in | e97a0085f | some 4,600 bytes of room |
| ncg7qyzzt | requestsSent names the document of a receipt; asserted in the existing case | 0c3673660 with its test's mend 99e1c5981 | close it at landing |

Decided, with tradeoffs, and Must act: docs/engineering/slices/port/owed/fl24-h.md. Its "Owes" goes in the second half.
Other branches: the worlds of claude/six-counsel-packets and claude/six-plans need `passagesRemoved: () => null` in startActionKeeping.
Not done, as told: no pull request, no notice closed, pr-body.md not touched. Read by nobody yet: 0c3673660 with its test's mend 99e1c5981 and e97a0085f, beside 8ea548f00 and fb3be57e3.
Checks, all passed: pnpm check of slice/filings, slice/action-keeping, slice/action, app/plane, edge/words; type check of the other worlds that changed; Biome; package-keys.
First runs of slice/filings and slice/action-keeping failed, by faults of the new cases and by storage timeouts under load; the runs after the mends are whole.
origin/main moved on after the merge (959, 946, 961 to 963): not taken in.
