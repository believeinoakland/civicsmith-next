# fg-money-sums: account

Branch claude/fg-money-sums, worktree /home/user/fg-money-sums: claude/fg-money (9f4c416a0) with origin/main at 766 merged in, and two commits on it. Committed; not pushed, no pull request, no blind check yet. `pnpm check` of money-sums, money, app/plane, edge/words, ui/find, ui/subjects and slice/contradiction passes; biome is clean. `qcy604rqg` is "As recommended." (item 770 (c) on main, folded).

**Done**
- substrate/money-sums has its own contract (43,271 bytes, the paper of 758 bound), seven tables made six, the consumer, ten ops and handle, over money's contract alone.
- `src/reading.ts` asks money once for the figures; `take` in `src/sums.ts` says what counts, by `statesCounted`; the ways facts of one payment stand are listed once, as data (`NO_SUM_SINCE`). Every sum goes by it: summable, a contract's sides, a debt's schedule, checks, detectors. `src/periods.ts`: the period asked for, overlaps, the suggestion.
- The two kept texts of the detectors are one table (`detectors_run`, never exported), by `moneyMoved` read before a run.
- app/plane: `parametersResting` beside `factsResting`, money-sums in `RESTING`. edge/words: new words; those of sums, checks and detectors moved to `money-sums`; money's own `text_malformed`. slice/contradiction answers as before: `standing` isn't passed on. Seven worlds and two screens record a fact with `standing: null`; the world of slice/contradiction gives `whole`.
- Tests: `states.cases.ts` (the walk through a sum, a contract's page and a detector); in standing files one for periods and one for `reconcile`; widened: a check and a detector's result withheld for an unseen state, and a debt's schedule. No others.

**Contract changes**
- `AmountCheck.suggested`: the shortest period that holds both sides' facts whole, or where none does, the shortest that serves each side that waits for one. The paper had only the second, by which accepting it could leave the other side out (`fg7emm`). Paper changed too. User: ui/subjects.
- Who must act: docs/engineering/slices/port/owed/fg-money-sums.md and fg-money.md (two of its lines, met here, are gone). `canon merged --dry-run` would raise eight notices, on ui/subjects, slice/contradiction, slice/export, substrate/contracts, analysis and datasets.

**Notices met here, to close at the landing** (none closed)
- `nzc6x7mf5`; `ngz58rq3z` (money-sums); of item 714's fold and the later rewordings: `n43dzpdyh`, `n4xxr2m4m`, `n532rdwbh`, `naqnf57ex`, `ngz3jr6be`, `nhjsz7z7t`, `nhrzwvrfq`, `nj7ym24xh`, `njtvb6013`, `nnnyqjjdc`, `nyegd1jvc`, `nz8g80ceq`, `n14t40wmy`, `n1t7s6dg0`, `n21gtft5q`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`, `n0c2es38f`, `n60g49h67`, `nn9f6q2k8`; and `nyps14279`, met by claude/fg-money.
- Open, on packages this unit doesn't change, and said to stand in the way of the merge: `nr029gaa8` (substrate/time), `nheebkqav` (substrate/calendar).

**Technical decisions, each with its tradeoff**
1. Two facts that may be one payment stop a sum only where both are in it, or are what its adjustments adjust; joined only through a third that isn't asked about, they are judged again by themselves. One more read of money, rarely.
2. A detector over single facts notices each of two such facts by itself, since nothing is added. Two hints may tell of one payment.
3. Two periods that can't be told to be the same (two "2026~") leave a sum undetermined; equal bounds were enough before. More sums wait.
4. An adjustment is left out before its figure's states are judged, so a state whose base isn't counted makes nothing wait. A state chosen by itself whose base isn't counted leaves its whole figure out.
5. Of equal states that leave equally little open, either stands for the figure; the other is named `counted_once`.
6. A fact chosen by itself among those that an adjustment outside the question adjusts is `choice_unknown`, not passed over.
7. A fiscal year is suggested only where the labels name one body, or none. Where they name several, none is.
8. A detector's result keeps the facts whose sight it asks (`rests`), and a page asks for all together, splitting only where something is unseen. One column more; many withheld results cost more reads.
9. `Noticed.facts` names every fact read, the states left out among them; `counted` beside it says which were added.
10. The words of a check's parameter (`memberWord`) may still begin with a web address: item 769 (e) is of reasons.
11. A schedule's part with nothing that counts is refused `no_fact_held`, as before; that code has no word at the edge.

**Done otherwise than the task says:** the screens send `standing: null`, not `undetermined`: money's contract has the second say that somebody looked, and `null` reads as undetermined.

**Not run:** the tests of the six other packages whose worlds got `standing: null` (analysis, datasets, obligations, organisations, slice/export, slice/inquiry); they type-check, and `ci` runs them. slice/restore's list doesn't name money-sums yet (claude/fg-money-worlds).

**For whoever lands it:** /tmp/claude-0/s/345130541451/scratchpad/figures/fg-money/description.md has money's part, with two marks FOR THE WRITER: the case that proves `src/together.ts` is written (states, checks and detectors cases here), and edge/words' tests were run. For the canon: the sentences of `nj9e72` in the unit's page.

**Possible questions for Bob:** none.
