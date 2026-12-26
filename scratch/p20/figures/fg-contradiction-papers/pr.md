The contracts of `slice/contradiction` and `slice/contradiction-acts`, on paper, take in Bob's rule on figures (harvest map §6 item 714; `rulings-figures.md`). Documents alone: no package, contract on `main`, code or test changes.

**What it does**

- *Standing.* How settled a figure's source says it is (`partial`, `preliminary`, `final`, `amended`) is a respect in which two sides may differ, and is shown beside each side with the source's own words and their passage. Where none is told it says why: `not_stated` only where somebody who looked found that the source says nothing, else `not_read`.
- *An earlier state isn't the wrong one.* `superseded` is no kind of error any more. A side that is wrong but neither misquoted nor misread, as one the team rejected or withdrew, is concluded with `error` as `null`.
- *Two states of one figure are no pair.* Which two amounts for one payment are a possible contradiction is said once, in the table at `CandidateState`. How many were set aside is told (`KeyReport.toldApart`, `told_apart`).
- *Four items leave the lower paper,* which had passed 90,000 bytes. `RESPECTS` and `contradictionOf` go up; `OwnMatterReader` and `DemandKindReader` are imported from `kernel/authority` and `slice/inquiry`, which have the same types.
- *What `main` promised since the papers were written* (`w6-after.md`, "Owes") is taken in at the landing: `JudgedNoConflict.readInPart`, that a judgment on text read in part leaves its pair `not_judged`, and `through` as `null` with `throughInPart` of `PairToJudge`.

**Sizes** in bytes: formatted, bound to code (worked out by script), and at most, with every item but the ops in a source file of its own.

| Paper | Formatted | Bound | At most |
|---|---|---|---|
| `slice-contradiction.ts` | 87,159 | 89,525 | 89,958 |
| `slice-contradiction-acts.ts` | 58,082 | 60,689 | 60,848 |

The lower has 42 bytes left under the line at the worst, so the next promise brings a third package, and it is measured again once bound.

**How it was checked.** The papers were type-checked in a scratch setup with `found/calc` of `claude/fg-calc` and stand-ins for money. The only errors from them are `superseded` in `edge/words` and in `src/settling.ts` of `ui/document`, which go with the landing of the code. A second reading found 14 things: 13 are mended, and one (V3) is met by saying that a claim or a conclusion has no standing, so that fact shows nothing there. By script, no citation was dropped but the two that left with their items. After the merge of `main` the two papers were formatted and measured again. They were not type-checked again: what was added are three fields and one `null`. No test was run, since none covers these documents.

**Contract changes, and who must act**

- `slice/contradiction` * -> none: the contract on `main` is unchanged; the papers are documents.
- `slice/contradiction-acts` * -> none: the same.

What each package owes once the code is written is in `docs/engineering/slices/port/owed/fg-contradiction-papers.md`.

**For harvest map §6**

> **A figure's standing in contradiction's two contracts** (technical, 25 December 2026, the session; on paper). Under item 714. (1) Two amounts for one payment make no pair where their sources give them different standings, or a member said in `substrate/money` that they are two payments, or that they are one whose sources' dates order its states. They are counted. Any others are a pair; two that are a candidate already stay one until a member's act. *Tradeoff:* a misread preliminary amount shows only in the count (`qe501ws1r`). (2) Two passages pair as before, whatever the standing of their documents, since nobody says of passages that they are one; whoever judges is told both standings. (3) One fact in two states is judged `precision` and dismissed as `same_fact` (`q1z0fh8w7`). *Tradeoff:* the counts don't tell the two cases apart. (4) One fact, `standing`, serves any two sides; the standing that `reconcile` names is left out, so nothing is said twice. (5) Until money and `intake/interpretation` can tell a standing, amounts, passages and rules read `not_read`. (6) Neither start takes a handle of `substrate/money-sums`, whose op is called. *Read by the session:* `undetermined` is no other standing than `final`, and dates alone tell nothing apart while nobody has said that the two are one. The lower contract stays one package, 42 bytes under the line.

**Raised for Bob,** each decided meanwhile as recommended

- `qe501ws1r` on `n8e337`: when two different amounts for one payment count as a possible contradiction.
- `q1z0fh8w7` on `m3g05t`: as what a preliminary count beside the final one is set aside.

**Left open**

- The code waits for `found/calc` (`claude/fg-calc`), `substrate/money` and `substrate/money-sums` with their part of the rule; the money papers wait for `qcy604rqg`. It doesn't wait for `intake/interpretation`.
- The code lands both pieces together in six packages, with `app/plane`, `edge/words`, `ui/document` (`src/settling.ts` and its test) and `tools/world-contradiction`.
- The notices `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n0e5zrm71` and `n7vyqv7ex` have their words in the papers. The code closes them, not this pull request.

**Known faults:** none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
