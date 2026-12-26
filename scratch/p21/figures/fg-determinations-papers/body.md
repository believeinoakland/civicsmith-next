On paper, a page of harm, of a comparison row or of a success now shows how each figure was chosen and how settled it is. This is the part of harvest map §6 item 714 (Bob, 25 December 2026: one rule for all figures) that `slice/determinations` and `slice/success-records` owed. Documents alone: nothing under `packages/` changes. It is the unit claude/fg-determinations-papers.

## What it does

`slice/determinations` (paper):
- **What stands behind a figure** (`Behind`, on `Did` and `FigureRead`). Of a calculation: what was chosen of its figures, the standings they have, and whether an input changed since. Of a money fact: its standing, why it is undetermined where it is, and whether another state of it is held (`held`, `withheld` or `none_said`; none of the three means "no").
- **One reader of a figure** (`figureNow`, `FigurePin`): it reads a figure and says whether it moved, for both packages.
- **A look clears nothing unseen**: `reevaluate` pins the figures of the harm anew too, and `DeterminationSeen` and `Stirred` turn on a move of one.
- **Totals of harm** (`ConsequenceTotal`) add assessed parts alone, of one measure and one period, and name them. Any other part shows on itself why it is in none.
- **Refusals** (`FigureRefused`): a withdrawn fact, or a calculation too old to be read back, can't be named as a figure; `proposeComparison` refuses such a calculation too.
- Forms and refusals that stood twice are written once, to save bytes.

`slice/success-records` (paper): its figures are read by `figureNow`, `recordSuccess` refuses by `FigureRefused`, and its start needs neither `analysis` nor `money`.

Sizes in bytes. The bound size is reckoned as the contract will stand beside its code:

| | Formatted, before | now | Bound, before | now |
|---|---|---|---|---|
| `slice-determinations.ts` | 87,231 | 87,119 | 90,015 | 89,940 |
| `slice-success-records.ts` | 28,974 | 29,032 | 30,450 | 30,510 |

Neither is cut. The lower paper is 60 bytes under the line of 90,000.

What is owed: `docs/engineering/slices/port/owed/fg-determinations-papers.md`.

## How it was checked

- Both papers were type-checked in a scratch copy, with every other paper, five contracts that use them and `substrate/analysis` with the rule on figures. No new error; four errors in papers were there before.
- By script: 92 of the lower paper's 145 items and 38 of the upper's 41 stand word for word, and none is gone.
- Another worker read the unit blind. Its findings are worked in; one, on citations dropped, in part: the owed page says where each entry is cited instead. The mends had no second blind reading.
- No test was run, since none covers a paper. `main` is merged in, 799 among it.

## Contract changes, and who must act

None: the papers are documents, and `canon merged --dry-run` raises no notice.

## Technical decisions, for harvest map §6

**What a figure of harm or of success rests on** (25 December 2026, decided by the session that drew it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out item 714 in the papers of `slice/determinations` and `slice/success-records`. (1) Computed harm is in no total: by `swmen6` and `hjgryg` a total of money is a calculation, and whether figures may be added is judged beneath. *Tradeoff:* who wants several computed harms as one amount makes a calculation of them. (2) A calculation made before its settings were kept can't be named, since nothing gives its result at once. *Tradeoff:* it is made again first. (3) That no other state of a fact was said reads as `none_said`, never as "no"; a state out of the call's sight reads so too, by the rule of `substrate/money`. *Tradeoff:* the member goes to the fact's page to be sure. (4) Whether a figure moved is worked out when it is read, against a pin taken with the whole record's sight, for no feed tells that a standing was stated or two facts were said to be one figure. Seeing more than whoever looked is no move. (5) `slice/determinations` alone reads a figure, for both packages. (6) `calculationForCase` serves the read. *Tradeoff:* it gives the rows computed over too, which a page reads for nothing; another read would lengthen a contract already over 90,000 bytes.

## Left open

- The code of both packages, and their landing as contracts (`six-names`).
- The next promise added to `slice-determinations.ts` brings its cut in two, which Bob sees first.
- `substrate/analysis`: a few words in the comment of `calculationForCase`, naming `slice/determinations` as a reader.
- `edge/words`, with the landing: `calculation_stale`, the three of `otherStates`, `stale`, and `fact_withdrawn` where a figure is named.

Known faults: none. No question was raised for Bob: that computed harm is in no total follows from settled entries (`swmen6`, `hjgryg`, `avgcqd`).

## Notices

None met or closed: no code changes. Those on the code of these packages are the builders' to close.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
