# rulings-figures: what the contracts owe to Bob's three answers of 25 December on data that looks alike

Items [713](../../../../harvest/rulings/713.md) (the files of a register), [714](../../../../harvest/rulings/714.md) (one rule for all figures) and [715](../../../../harvest/rulings/715.md) (a reason for a lesser document), folded in the canon (`cgsbx9mgg`, `cmm9w3bn3` and `cw7nbx6kd`, `cafavkcw5`). No contract and no code has changed. The lines are those of `main` at 6a8d76c15; "paper" is `docs/engineering/slices/splits/contracts/`. The new entries have no package yet: each contract job adds the `implements` links of what it takes up, and the entries `0vxfpt`, `nj9e72` and `1a76ee`, which say what isn't built, go when it is.

**The rule in short.** A figure is held as written, with what it measures, its own period and its standing (`partial`, `preliminary`, `final`, `amended`, `undetermined`), in the source's words with the passage. Whether two count as one is judged when they are used, at the natural resolution of the captured data until the member asks for another or accepts one suggested.

## The order

1. **At once, side by side, no contract above waits for more:** `found/civil-time`; `found/calc`, after it, since its step asks it; and in `substrate/datasets` the order of two tables, alone.
2. **`substrate/money` is cut before anything is added.** The drawing goes to Bob first (486, 528), so it can be begun at once too.
3. `substrate/datasets` (standing) and `substrate/money`, by the types of `found/calc`; then `substrate/analysis`, which stands on both.
4. `slice/contradiction` with `slice/contradiction-acts`, and `slice/registers` with `slice/register-imports`: their papers are changed before their code of wave 9 starts. The registers need only the types of step 1; contradiction needs `standing` of a money fact (3).
5. For 715: `intake/interpretation` first (what a document says of its standing), once wave 6 has landed; then `intake/capture` or `intake/gathering`, then `slice/operations`, `slice/sweeps`, `slice/follow-readings`, `slice/assistant` and the screens.
6. `slice/determinations` and `slice/success-records` (wave 14), once `substrate/analysis` has its contract.

`slice/find` and `slice/import` wait for nobody and hold nobody up.

## Owed by others: figures (714)

- `found/civil-time`: `fiscalPeriod` (`packages/found/civil-time/contract.ts:884`) places a day in a fiscal period. *Lacks* the same for a week, a month, a quarter and a year, whether a period lies whole within another, and whether two overlap. On which day a week begins is profile data (`twx33c`), never assumed.
- `found/calc`: `Step` (`packages/found/calc/contract.ts:289-333`) groups by a cell's exact value (`:310-314`) and measures by `count` and `sum` alone. *Lacks* a grouping by a period asked for, named by first and last day too, and the measures last, first, average, highest and lowest. That is a new method version, and the evaluator keeps the older one, so that old results stay reproducible (`xkehs3`, `jfn9af`; `:253`, `:501-509`). `0fw818`, which lists the steps, is reworded with it.
- `found/calc`: `sumRule` (`:241-244`; `src/evaluate.ts:371-373`) looks for a field *named* `period`. It must go by the column's role, and refuse unequal periods only where none was asked for (`avgcqd`). An average needs its rounding stated (`nc5nfq`).
- `found/calc`: the types of standing, resolution and way of combining live here, for the 28 packages that declare it. Additive.
- `substrate/datasets`: a table declared later takes the place of an earlier one of the same vintage and period (`supersessionsIn`, `packages/substrate/datasets/src/datasets.ts:385-394`, `b.seq > a.seq`; `contract.ts:370-385`, `SupersessionId` `:898-900`). *Should stand:* the source's own date orders them, and without one neither supersedes (`0f45ks`, `r2pxqg`). `Table` and `declareTable` (`:409-439`) take no date of the source; it is asked of `substrate/time`, or stated by the member with a reason. The porting session was asked to raise the fault.
- `substrate/datasets`: `Table` (`:370-407`) *lacks* the standing and the natural resolution of its data. `tableValidOn` (`:464-474`) stands.
- `substrate/money`: `MoneyFact` (`packages/substrate/money/contract.ts:526-549`) and `recordFact` (`:734`) *lack* the standing with its passage, and the link to an earlier state of the same figure. `adjusts` (`:532`) isn't that: it is a signed change.
- `substrate/money`: `Summable` and `summable` (`:1061-1088`) take no period asked for, and `:1064` says that only equal ones are added. They must refuse two states of one figure, and suggest a longer period where one serves (`hbn2e5`).
- `substrate/money`: `sumOf` (`src/sums.ts:88`), and so what was paid on a contract (`contractFacts`, `src/checks.ts:109-137`, `:153`) and `summed` (`:357`), add every fact held, two readings of one payment too. The later state counts, or, where the member must choose, the side is undetermined and says so. The porting session was asked to raise the fault.
- `substrate/money`: `ReconcileDimension` and `Reconciled` (`:1093-1118`) *lack* `standing`, and that one is an earlier state of the other (`08rvry`, `n8e337`).
- `substrate/analysis`: `Terms` (`packages/substrate/analysis/contract.ts:433-438`) *lacks* the resolution (natural, asked for, or suggested and accepted), the way of combining and the standing chosen. A calculation over sources that differ waits for that choice (`dk2vmd`), so `CalculationGiven` (`:612`) needs a refusal that names the figures. Checked at `:547-560`, shown with the result.
- `substrate/analysis`: a cited figure (`InputRef`, `:407-413`) has no period, no measure and no standing. `fieldsOf` (`src/inputs.ts:116`) passes a column's name and not its role to `found/calc`.
- `substrate/analysis`: a result names the figures it was made from with their periods, and those left out (`h8fhyy`, `rwz6hm`). Nothing looks for gaps, and no project or team default is built.
- `slice/contradiction` (paper): `Respect` (`slice-contradiction.ts:455-465`) and `RESPECTS` (`:470`) *lack* `standing`; `SideShown` (`:294-310`) has the document's date but no standing. `superseded` as a kind of error (`:549`) goes: an earlier state isn't the wrong side (`gkan9r`). At 87.3 KB this paper is measured again, and cut if it passes 90.
- `slice/contradiction-acts` (paper): `TurnedOut` (`slice-contradiction-acts.ts:804-823`, `error` at `:822`) likewise; `sayOneIsWrong` (`:657-673`) stands. On `main` both are still in `packages/slice/contradiction/contract.ts:895-898` and `:1450-1455`.
- `slice/success-records` (paper): `figures` (`slice-success-records.ts:227`, `:268`) show no resolution or standing.
- `slice/determinations` (paper): `DidAsked` and what is read of it (`slice-determinations.ts:464-470`) and `FigureRead` (`:965`) likewise. Bob has agreed to its cut (item 762 (b)).
- `edge/words`: the words for the standings, the ways of combining, the new refusals and the suggestion.

## Owed by others: the files of a register (713)

`w9-registers-contracts.md` is right but for its lines on an older file (`:22`, `:58`, `:91`), and A3 of `contracts/registers-build.md:131` is overruled. `slice/registers` stands at 87,244 bytes, 89,605 bound, some 400 under the line: with what follows it is cut again, and Bob sees the drawing first.

- `slice/registers` (paper): `SourceFile` and `FileOrigin` (`slice-registers.ts:641-672`) *lack* the period the file covers, confirmed or not, by whom; its own date, from the source or stated by a member with a reason; and its standing.
- `slice/registers`: a row's versions (`RowVersion`, `:706-716`; `RegisterRow.latest`, `:755-763`) go in the order they were read. *Should stand:* by their files' own dates, so a version can enter in the middle, and one with no date stands aside. An entry in the middle moves no `RowStanding` (`:725-747`), no `rowsMovedAfter` and no source status, and flags nobody.
- `slice/registers`: `gone` is said only by a file of the same period (`:727`, `:736`); `PartHeld.servedAt` (`:1151-1157`) and `StretchCompared.older` (`:1216-1236`), and what `setAgainstHeld` (`:1262`) and `markRows` (`:1280`) refuse by them, are made anew: an older file is placed, not refused. How a period stands to a part (`RegisterFile`) is the contract's to say.
- `slice/registers`: a reading by a hidden project that found all as it was is told to nobody, as now (713 (a)).
- `slice/registers`: *new:* two states set side by side, with the rows added, changed and gone, and a piece of evidence that cites the difference with both files, beside `razm7v`'s extract (`:843-880`).
- `slice/registers`: two rows by which one amends the other in one file, "an original and its amendment", are two states of one figure (714). It needs a column's role for what a row amends (`:274-300`).
- `slice/register-imports` (paper): `OlderFile` goes, from the refusals (`slice-register-imports.ts:423-440`), from `ReadingCut` (`:510-512`), and from the table of a reading (`:548`, `:550`). Before rows come in, `ImportPlan` (`:402-419`) shows the file's period, and beginning the import takes the member's confirmation or correction. A reading nobody started goes by the period confirmed for the import (713 (b)).
- `slice/register-imports`: a member's older file of a period already read asks for the reason of 715.
- `edge/words`: `older_file` isn't added.

## Owed by others: a lesser document (715)

No package can tell today that two documents hold the same data, or which is the more final. Every list below needs that first.

**Who is told** (item [777](../../../../harvest/rulings/777.md)), for every line below:
- Where several members read a list, a find is held back, and the list names the better document, only if everybody who can read the list may see that one. Otherwise the lesser one comes in.
- The link to the better document, the question for the reason and the mark that none was given are shown only to a caller who may see the better one.
- Before a member writes the reason, the screen says that whoever reads the document reads it.
- A reason is asked for wherever the document that is held is the more final, whatever the two dates (item [776](../../../../harvest/rulings/776.md)).

- `intake/interpretation` (paper; its code is finished on `claude/w6-interpretation`, so this is an addition after it lands): *new:* what a document says of the data it holds: what it measures, for which period, and its standing with the passage, else undetermined; read or stated by a member (`stateReading`, `intake-interpretation.ts:1063`). From it one read: whether the call may see a document that holds the same data in a later or more final state, and which. It never tells of one the call may not see (`kjh8hf`).
- `intake/gathering`: it stands below `intake/interpretation`, so it asks through a slot that the composition root fills. `captureUnder` with `StandingOrder` (`packages/intake/gathering/contract.ts:482-509`) must be able to end as listed and not brought in, saying what is held: a new outcome beside `NotCaptured` (`:363`, `CaptureOutcome` `:393`). `requestCapture` (`:653`), the assistant's, likewise. Mostly only a title or a link's words are known then; what can't be told is brought in, and asked about after it is read.
- `intake/gathering`: a member's own acts, `captureAddress` (`:456`), `askForCapture` (`:616`) and `finishUpload` (`:987`), take a reason, and are never refused for lacking one; so do `admitPulled` (`:1089`) and `admitRegisterPart` (`:1147`).
- `intake/capture`: the reason, with who gave it and when, stays with the document, and "none given yet" is told apart from "none needed": `DocumentFiling` (`packages/intake/capture/contract.ts:911-928`), and an act that gives it later. The contract stands at 91,893 bytes: nothing is added without a cut, so the reason may go to `intake/review`, whose `HeldDocument` (`packages/intake/review/contract.ts:252`) is what readers are shown. The contract job decides.
- `slice/operations` (paper): `AddressCame` (`slice-operations.ts:1001-1014`) *lacks* "listed". `plantRequest` (`:757`): a request that itself asks for the lesser document is its reason.
- `slice/sweeps` (paper): `LinkSkipped` (`slice-sweeps.ts:402-418`) *lacks* that the same data is held in a more final state, with the document; `sweepPassedOver` (`:506`) is then the list, and needs an act that brings one in with a reason. Its readers are several, so the first line of "Who is told" decides whether a link is passed over.
- `slice/follow-readings` (paper): `FollowLook` (`slice-follow-readings.ts:812`) likewise, for a portal's list. A new version at an address watched is no lesser document: its bytes come in as now.
- `slice/assistant`: `searchWeb` and `finds` (`packages/slice/assistant/contract.ts:1156`, `:1205-1221`) say of a result that the team holds the more final one; its request for a capture ends as listed, and the reason is the member's.
- `slice/find`: a list that finds both leads with the latest (`dk2vmd`): `DocumentTold` (`packages/slice/find/contract.ts:624`) shows the standing, the link between the two, and the reason or its lack. At 94,159 bytes it is looked at first (`HANDOFF.md`, "Packages near the limit").
- `slice/import`: a case's documents come in with their case (`admitImported`, `packages/intake/gathering/contract.ts:1121`). The case is the reason, and no member is asked. A session's reading.
- `ui/intake`, `ui/document`, `ui/find`: the question for the reason, the mark that none was given, and the lists' sentence.
