# `fg-determinations-papers`: what a figure rests on shows in determinations and success records, on paper

The papers: [`slice-determinations.ts`](../../splits/contracts/slice-determinations.ts) and [`slice-success-records.ts`](../../splits/contracts/slice-success-records.ts). Their page: [`six-determinations-contracts.md`](six-determinations-contracts.md), brought into step, as is the drawing, [`determinations.md`](../../splits/determinations.md). No package has changed. Sizes in bytes; the last column reckons the binding as that page did:

| | Formatted, before | now | Bound, before | now |
|---|---|---|---|---|
| `slice-determinations.ts` | 87,231 | 86,926 | 90,015 | **89,750** |
| `slice-success-records.ts` | 28,974 | 29,208 | 30,450 | 30,690 |

**Not cut.** What the comments said twice is out, and the lower paper stands 250 bytes under the line of 90,000: nothing is added to it without a cut first. So no line was drawn, and Bob is asked nothing.

By script: of the lower paper's 145 items 108 stand word for word, and two are new, `FigurePin` and `figureNow`. Seven change what they say or hold: `DeterminationsStart` (its handle on contradictions), `Did`, `FigureRead`, `FigureFrom`, `Stirred`, `ConsequenceRefused` and `ConsequenceTotal`; of the others the comment alone is shorter, promising the same, or a citation is out where a change of its entry would change nothing there (`e2accy` on `supersede`, `DeterminationUnsettled`, `DeterminationsChanged` and `DETERMINATIONS_ITEMS`; `5f7ksw` on `recordConsequence` and `consequencesOf`; `34yx72` on `Measure` and `UnitDiffers`; `esbb23` on `consequencesOf` and `breachEnded`; `c4nwjv` on `DeterminationListed`). Of the upper paper's 41, 38 stand; `SuccessRecordsStart`, `SuccessShown` and `recordSuccess` change. Type-checked with every paper on `main`, the contracts of `slice/action`, `escalation`, `filings`, `plans` and `case-signing`, and `substrate/analysis` of claude/fg-analysis: no error that wasn't there before.

## Met

- [`rulings-figures.md`](rulings-figures.md), `slice/determinations` (paper): `Did` and `FigureRead` show what was chosen of a calculation's figures (`chosen`, by `FiguresChosen` of `substrate/analysis`: the resolution, the way of combining, which state counts), and of one money fact its standing and whether another state of its figure is held (`standing`, `otherStates`). `DidAsked` and `FigureFrom` ask nothing more: a calculation has its choice in its terms, and a fact is itself the state that the member names.
- The same, `slice/success-records` (paper): `figures` of `SuccessShown`, by `FigureRead`.
- *Where sources differ and nobody has chosen* (`dk2vmd`): `substrate/analysis` holds no such calculation, so none can be named here. Of a money fact the member sees its standing and that another state is held; the states, the later first, are on the fact's page (`readFact`).
- *What stirs:* `figure_moved` covers a money fact too: once it was withdrawn, reads another standing, or has another state than when a member named it or last looked. **By no feed:** `factsChangedAfter` tells of a fact recorded or withdrawn alone, never that two were said to be one figure or that a standing was stated. So it is worked out at the read, by `figureNow`, from `gradeFactsOf` (`status`), `factOf` and `statesOf`, against what stood at the look (`FigurePin`). A calculation whose sources come to differ is marked stale by `substrate/analysis` (`r2pxqg`), and so moves too.
- *One holder:* `figureNow` of `slice/determinations` reads a figure and says whether it moved, for both packages. `analysis` and `money` leave the start of `slice/success-records`, which used them for nothing else.
- *Never added twice* (`0f45ks`, `2hwcny`, `avgcqd`), which the total of a breach's harm would have broken: `ConsequenceTotal` counts one figure once, leaves out parts whose facts are states with different amounts or may be one payment, and adds up parts of one period alone, which it states.
- `mhm35y`: a withdrawn fact has no value here any more, so no total counts it, and none can be named (`fact_withdrawn` of `substrate/money`).
- [`fg-contradiction-papers.md`](fg-contradiction-papers.md): `contradictionOf` is of `slice/contradiction-acts`, whose handle the start takes.
- `substrate/organisations` `officeReadAs` is on `main`, and the rule "one spelling" names it.

## Owed by others

- `substrate/analysis`: `FiguresChosen`, and `Terms.figures`, `null` for a workbook. Written to claude/fg-analysis at ed059a046; nothing more is asked.
- `substrate/money`: `statesOf`, `FactStanding`, `FactWithdrawn`, and `found/calc`: `FigureStanding`, `statesCounted`, as they are on `main`.
- `edge/words`, with the landing: `fact_withdrawn` where a figure is named, which says to name another fact, since the words of today say that there is nothing more to do; `figure_moved` also of a fact. The resolutions, ways and standings have their words.
- The screens of determinations and success records, when they are built: beside each figure what was chosen of it, or its standing, and, where another state is held, a way to the fact's page; each total with its period; and that parts in no total are listed by themselves.

## Owes

- The code of both. What a builder must know beyond the papers:
  - `FigurePin` is made with `whole`: whether the calculation is stale; or the fact's standing and the ids of its figure's states. A read compares it with what holds now, and tells `moved` only where the call sees the thing itself: that status, that standing, or a state that isn't in the pin. Nothing is told of the rest, `unseen` of `statesOf` neither.
  - It is kept with each row, part and success when it is recorded, and anew at each look (`reevaluate`). `DeterminationSeen` doesn't turn on a figure of the harm, as before.
  - To a call that a published case alone let in, `tellsOfSource` is asked of the calculation or fact, and of each other state before `otherStates` says so.
  - A total asks `statesOf` once, of the facts of all its parts, with the caller's context, and `statesCounted` with nothing chosen.
- *In what order:* nothing new. The contracts wait for claude/fg-analysis to be on `main`, beside what they waited for.

## For the scripts

For all: read this page with `six-determinations-contracts.md`; no question to Bob is open on either package; the cut is agreed (item 762 (b)).

- `six-names`, which makes both papers contracts, in one pull request: it waits for claude/fg-analysis too. `package.json` and `tsconfig.json` of `slice/determinations` gain `found/calc`, `slice/contradiction-acts`, and what the paper names besides; `slice/success-records` doesn't name `substrate/money` for a handle, but for two refusals.
- `six-determinations`: five parts as they were; `figureNow` and `FigurePin` are part (b)'s, before (c) and (d), which both use them; the totals are (d)'s, with `found/calc`. Two checkers: the halves part at "the comparison prepared before it" (47 KB, 39 KB). Notices as `six-determinations-contracts.md` has them. At 250 bytes under the line, a promise that has to be added brings the cut, and Bob sees that first.
- `six-success-records`: two parts, one checker; its figures by `figureNow` alone.

## For the canon

- `nj9e72`, `0vxfpt`, `1a76ee`: no sentence is made untrue here; they speak of what is built.

## Must act

- `slice/determinations` * -> none: the papers are documents.
- `slice/success-records` * -> none: the papers are documents.
