# fl22-l: built and committed on claude/sm-22-l in /home/user/sm-22-l. Not pushed, no pull request (it lands inside M).

`pnpm check` of substrate/norm-binding, money-sums and obligations passed (39 tasks); after it only an import order in a test's support.ts and one contract comment changed. edge/words, ui/subjects, app/plane, slice/understanding, determinations, reevaluation, substrate/standards and analysis type-check. Biome is clean. origin/main has moved since (abfbb7ef9) and is not merged in.
Page: docs/engineering/slices/port/owed/fl22-l.md. Design: design.md beside this file. No blind check was made.

NOT RUNNING YET: norm-binding's consumer runs only once app/plane calls `bindingsFollowExpunged(bindings, scheduler)` (unit M), since its start has no scheduler. The two others run from their package's start. Don't close nm0cjpkhb before that call is in.

Done, each by `whenExpunged` in src/expunged.ts (phases: bindings-expunged 31, money-sums-expunged 31, obligations-expunged 29; norms and contracts are 32, money 33, calendar 30)
- norm-binding: an adoption or imposition that cites the document stays under its id with `{ document }` for its passage; the stated day and the detail go; proposals by the rule. `bindingsChangedAfter` tells each that stood once as `withdrawn`. Whether a norm binds is answered as since the deletion.
- money-sums: a parameter keeps its value and says `{ sourceGone: true }`, to who could see the document alone. An amount check measured against such a share says `shareSourceGone`. Detector versions are written anew.
- obligations: a version that cites the document (passage, matter, clause) keeps `{ document }` for its fields; clause named, parties, matter and committed norm go; recorded changes go whole; a match loses a key that is a digest of a read day; proposals by the rule. `obligationsChangedAfter` tells each once as `withdrawn`. A recorded change of another obligation dated by the document goes and is derived anew.
Tests: one case each (sight.cases.ts, acts.cases.ts, resting.cases.ts); each reads the tables and the contract, with a hold standing first and then released. What went on under a hold (the three `...UnderHold` feeds) is shown only to be empty where none stood.

Notices met: nm0cjpkhb (see above), n8zddmx2v, npgyc4c6c. nehfdky7q is claude/sm-22-b's, whose work is in this branch.

Contract changes (users under "Must act"; `canon merged --dry-run` raises two notices: app/plane, ui/subjects)
- The task's "at most a sentence" couldn't hold: kernel/passages obliges a package that uses `elsewhere` to give a feed. New: `bindingsFollowExpunged`, `bindingsExpungedUnderHold`, `moneySumsExpungedUnderHold`, `obligationsExpungedUnderHold`, with their position types.
- money-sums `CheckParameter.cites` has a further form; `AmountCheck.shareSourceGone` is optional. ui/subjects must show it: until then no member sees it.
- Comments: `BindingChanged`; `startMoneySums`; `startObligations`, `ObligationVersion`, `ObligationChanged`.
- Sizes: norm-binding 41,171, money-sums 47,885, obligations about 80,200.

Decisions, each with its tradeoff
- A check's parameter is answered by no read, so the check itself says that the source is gone. Tradeoff: one more field to show.
- The document's id and whom it was limited to stay in a parameter's row, told to nobody.
- `sourceGone` is said from the mark on, though a hold keeps the passage; whom a purged document was limited to can't be told, so then only who sees every project is told.
- obligations keeps the documents behind a clause, money facts and an event's day as each row is written (new columns `behind`, `documents`; src/behind.ts). Rows written before these columns have none; nothing is installed.
- Recorded changes go whole and not as empty rows: adding one again would move the order that the feeds and "last recorded" read by. Tradeoff: an occurrence still overdue by another source is told by `overdueNoticed` anew; no package reads that feed.
- An obligation resting on the document by a money fact alone keeps its words and is told.
- An obligation under a norm whose text was in the document stays answered with its act: it cites the norm.
- Detector results go by the detectors' next run, which rests on unit J's change of `moneyMoved`; without J on the branch they stay, unseen.
- Rows of no document go by the whole store's hold, so any hold in the team delays a confidential removal.

Like of the flaw, mended: `ObligationVersion.passagesUndetermined` answered the passage of a proposal's document to who may not see it.

Limits to know
- An obligation resting on a table's money fact isn't told when that table's document goes: only substrate/datasets knows the document. The contract says so; nothing of the document stands in the obligation. For unit M to weigh with n3j4w5ps3.
- A document purged between its expunging and the first firing waits on kernel/record's `wholeExpunging` (unit K, ng4zddcz1).

Possible questions for Bob: none. Memory: nothing new to save.
