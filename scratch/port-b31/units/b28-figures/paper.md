# nvfsxd2z9 (first report), nrn8m1a9f, nc19ynjy1, n3x6ybnyc, n4v5zecds

Drawn from c51a3fa82 (/home/user/sm-b28-joint), by reading alone. **Unfinished:** the drawer was stopped at its token bound. What wasn't looked at is named in section 7; a new drawer goes on from there. Line counts are judged. M = substrate/money, S = substrate/money-sums, A = substrate/analysis, P = slice/projects, UP = ui/projects, US = ui/subjects.

## 1. What is met already

| Notice | Part | |
|---|---|---|
| n3x6ybnyc | 1-7 | **Met** by 2be71a6f3: `daysInstead` (US/src/calculation-figures.ts:509) says that the figures are of more than one period and offers the days themselves |
| n3x6ybnyc | 1-9 | **Met** by the same: `columnsLack`, US/src/calculation-forms.ts:189, `screen.calculation.columns-needed` |
| n3x6ybnyc | 1-8 | **Open** |
| n4v5zecds | 6-5 | **Met**: `stepsSuggested` (UP/src/project-steps.ts, drawn by project.ts) lists the open proposed steps, with taking up, own words and declining |
| n4v5zecds | F32 | **Open** |
| n4v5zecds | 1-5, second half | **Open**: nothing in UP asks `determinations` |
| nvfsxd2z9 (first), nrn8m1a9f, nc19ynjy1 | | **Open**, the causes as the notices give them |

## 2. May an objective read "met" by a figure that wasn't found?

**No. It reads undetermined, and the total is told with the doubt beside it.**

Today: `amountJudged` (P/src/amounts.ts:83) adds what `summable` counts, and `fits` compares it with the bounds. `judged` (P/src/instances.ts:86) makes `fits === null` "undetermined", and `fits === false` drops the instance as one that the need doesn't ask for (`isAsked`, :103).

Reasons:
- `s9p9w3`: an amount that its passage was found not to have "sets no duty running, and shows none to lie outside its limits". An objective's bounds are limits of the same kind. So it is `null` in BOTH directions: neither "meets", nor silently left out as too small or too large, which nobody would be told.
- `countsUnfound` (A/src/unfound.ts) does the same where a calculation is evidence of a duty: `meets` is `null` (A/src/calculations.ts:897). It counts an amount and a year or day alike, follows a figure to the one it was read from, and goes through calculations taken as inputs. The calculation itself is still worked out and shown, with the doubt said; only what it would settle of somebody isn't settled. The objective follows that rule whole.
- Progress is the record's own word ("computed from the record, never reported by a member", `9543p5`). "Met" by a member's typing alone would be a member's report.

Against it: a figure printed in a way that the program doesn't know holds an objective at "undetermined" until somebody reads it in again. A found figure that would meet the bound by itself doesn't help while an unfound one is counted beside it: the sum can't be told, since either sign may stand.

At least one bound is always given (P/src/needs.ts:29), so no case without bounds is left. `shareRead` then needs nothing: such instances count under `undetermined`, and the need is met still where the others reach its share.

**Change in P** (contract 93,095 bytes, about 93,500 after; about 25 lines):
- amounts.ts: after `counted`, `unfound` = those of `sum.counted` whose amount or year is `false` in `inText`, or of which the figure beneath is so (section 3). With any, `fits` is `null`.
- `InstanceRead.amount`, where a total stands: `readonly unfound: readonly MoneyFactId[]`, "those of `from` whose amount, or year or day, wasn't found in the words cited for it, or for the figure that it was read from: the total rests on what members entered, and then neither meets the need nor leaves the instance out".
- The doc of `Need.amount` and of `ProgressWhy` `some_undetermined` names that cause.
- UP/src/objective-measure.ts:649 (`instanceRow`): under the total, the sentence of `countedDoubt` by `amount.unfound.length` (`screen.money.sum-not-found`, `-one`: the words exist). US's function goes by labels and isn't exported, so two lines of its own.
- An AI is told `unfound` with `instances_of` (P/src/declare.ts:236). Its purpose needs one sentence: question 1 for Arch.

Readers of `InstanceRead`, `amountRead`, `instancesRead`, by a search of packages/: instances.ts, progress.ts:118 and 216, sources.ts:74 (takes `of` alone), UP (ops, objective-seen, objective-measure), edge/words codes/slice-projects.ts:43-44 (no new code). No other package.

## 3. nvfsxd2z9, first report: a figure read from another figure

**So:** `inTextOf` (M/src/in-text.ts:28) gives nothing for a fact whose source is no passage, so `amountDoubt` and `countedDoubt` (US/src/money-page.ts:426-441) say nothing.

**What will be:** a field of its own, in `MoneyFact`, `FactLabel` and `FigureState`:

```ts
  /** The fact that it was read from, however many steps down, has an amount, or a year or day, that wasn't found in the words cited for that one. */
  readonly beneathUnfound?: true;
```

NOT `inText` with the values of the figure beneath: eight readers outside the unit go by `inText.amount === false` and say "wasn't found in the words cited for it", which would be untrue of a figure that cites no words (slice/determinations src/figures.ts:227, slice/contradiction src/shown.ts:120, ui/matter src/figure-from.ts:53, slice/export src/render-money.ts:61 among them).

- Found by `rootOf` (M/src/facts.ts:104, which follows `source.fact` already, and is bounded): it gives the passage; the root's ROW is what is wanted, so it answers that too. Only the root can cite a passage, so one look is enough.
- Hidden: a fact follows the sight of its source (`sight_document` is the root's), so whoever sees the one sees the other's document. Nothing new is told.
- Worked out at each read, not kept: a root withdrawn and read in again leaves this one resting on the withdrawn, and the mark stays true.
- A/src/unfound.ts: `isUnfound` goes by the field, and its recursion goes.
- US: `amountDoubt` stays; `doubtsOf` and `countedDoubt` take the field in; a sentence in figure-screens.ts: "The figure that this was read from wasn't found in the words cited for it. It is what a member entered." S has no reader of `inText`, and changes nothing.
- Contract of M: about 330 bytes with the comment once and the two others bare. The unit of events leaves about 300. So **`followFlow` (1,164) goes to S as well**, as money-event's paper foresaw; or the comment is cut. Whoever builds M second counts first.

Lines: M 20, A -6, US 12, words 4.

**Other readers that should say it too, outside the unit's packages:** ui/document src/contradiction.ts:231 (one line, ours); ui/matter src/figure-from.ts:53 and slice/determinations src/figures.ts:227 (Port's: a notice); slice/export (a notice). `substrate/obligations` src/condition-read.ts:98, occurrences.ts:553 and `slice/contradiction-acts` src/consumer.ts:144 settle something by `inText` alone: a duty can be set running by a figure read from an unfound one. Analysis already treats the two alike, so these should: three lines, with unit 3, which opens obligations; else a notice.

## 4. nc19ynjy1: the choice between sources

The refusal `figures_wait` names each figure by `facts` (`waitsTold`, called in A/src/compute.ts:726), and `waitingIn` and `differing` of US/src/calculation-figures.ts:443 and 537 draw them.
- A: after `figure`, a fact `{ name: "not_in_text", value: "amount" | "period" | "beneath" }` for each that holds of a money fact; nothing where nothing is wrong.
- Contract of A (99,994 of 100,000): in the comment on `FiguresWait`, after "the `figure`, but for a table;": "`not_in_text`, which of its amount, period or the fact beneath wasn't found in the words cited". About 100 bytes, so room has to be made first (section 6).
- US: `Among` gets it, and `says` in `differing` has `amountDoubt`, `yearDoubt` or the sentence beneath. 8 lines.
- A choice of such a figure isn't refused; the result says it by `countedDoubt` as now.

## 5. Blocked members

**n3x6ybnyc 1-8.** `calculationsOf` (A/src/calculations.ts:435) takes exactly one of `focus` and `input`; US asks it by a table or a sample alone (calculation.ts:912). And every calculation that the form makes is sent with `focus: again?.focus ?? null` (calculation-forms.ts:563), so none names a project: `calculationsOf` by a project would list nothing. That is against `j5jjrt` ("with the project they were made in as focus"), by which what is made in a hidden project is fenced to it.
1. US: a calculation worked out from a trail is sent with the trail's `focus` (`readSet` gives it only to who sees the project). `From` of calculation-forms.ts gets it. 5 lines.
2. A: both `null` lists every calculation that the call sees whole, the newest first; `input` may be a list of ids too, answering those that take any of them. Keep `focus` and `input` by name: ui/matter (Port's) sends both.
3. US: on the page of Calculations, and where it is opened on a trail, the list that stands for a table already (`overThis`, calculation.ts:614), the first over all, the second over the trail's figures.
4. UP: on Project, "Worked out for this project", the newest few by `focus`, with the way to Calculations (project-ground.ts:252 has that link).

About 70 lines; A's contract about 110 bytes more.

**n4v5zecds F32.** `leftNow` (P/src/left.ts) keeps the gaps of the condition alone; `LeftUnknown`'s contract says exactly that. The words promise more: `screen.project.close-says` ("What is still open is kept beside your reason") and `screen.project.left` ("What was still open when it was closed:").
- **The words say what is kept; nothing more is kept** (the notice allows either; keeping actions, plans and dates is a new record, with its sight and its expunging). `close-says`: "What the measure of success still lacks is kept beside your reason. ..." `left`: "What the measure of success still lacked when it was closed:". Where `left.state` is `cannot_be_computed`: "No measure of success was set, so nothing was kept of what was still missing."
- Before closing, `stillOpen` (UP/src/project-life.ts:196) also says that actions, plans and dates are open: `readings.actions`, `plans` and `milestones` are asked on the page already. They are read a page at a time, so it says THAT some are open, never how many, and that it can't be told where one is unread. About 20 lines, words 5.

**n4v5zecds 1-5.** `determinations` of slice/determinations takes `project` (`DeterminationsSought`) and answers what the call may see, superseded ones left out. Project gets "Acts set beside a rule": a row each that leads to `/app/matter/<id>`, and the way to set one (`/app/matter/new/<project>`, which ui/matter's contract states), for whoever takes part. ui/matter src/plan-seen.ts:440 is the pattern of the ask and of its names. About 50 lines in a file of its own; `slice-determinations` joins UP's package.json, and the lock file gets that link.

## 6. How the building divides, beside the event unit

| Builder | Packages | |
|---|---|---|
| **E** (events, begun) | M, S, P/src/reached.ts, US money-*, words | by b28-event/paper-read.md |
| **F1** | M (`beneathUnfound`), then A (sections 3, 4, `calculationsOf`), US calculation-* | M only once E's contract stands: both fill the same last bytes. Starts with A |
| **F2** | P (amounts, instances, contract), UP (sections 2 and 5) | beside both: P/src/reached.ts is E's alone, and nothing else meets |

F2 writes `unfound` by `inText` first, and takes `beneathUnfound` in once F1 has it: one line. US/src/money-page.ts is touched by E (imports, memory) and F1 (doubts): F1 goes second there. Each has a file of words of its own.

**A's contract** needs about 220 bytes. Not settled what goes: repeated `// canon:` lines on neighboring items are the first place to look (`dk2vmd` and `2hwcny` stand on `FiguresWait`, and may stand again elsewhere; not counted), and "what analysis-proposals asks" (6,206 bytes) is a part that hangs together. Unit 3 opens the same contract: one builder makes the room for both.

## 7. Not looked at

- `waitsTold`'s own code, and whether a cited figure (no money fact) can be unfound at all.
- Whether `calc_input` holds a row for each money fact (A/src/calculations.ts:290 writes one for each `ref`; what the list of refs is for `moneyFacts` wasn't read). Point 2 of 1-8 rests on it.
- Who may give a `focus` to `createCalculation`, and what a focus on a hidden project does to who sees the calculation in code.
- Whether `in_text` of a figure emptied with its document still stands (M/src/expunged.ts), for the root in section 3.
- Which old cases become untrue: P's for an amount with a made-up `inText`, US's for a trail's calculation sent with `focus: null`, UP's for the two sentences of closing. No test was searched.
- What a counted instance's page in the dashboard, the report and the gaps (P/src/progress.ts, gaps.ts) says of one that turned undetermined.
- Notices since 11:20 UTC on A, P, UP and US.

## 8. New cases, a line each

P: an amount over the bound counted from an unfound figure reads undetermined, with `unfound`; one under the bound stays listed and isn't dropped; the same by its year alone; with the share reached by others the need is met. M: a figure read from an unfound one, two steps down, has `beneathUnfound` in the fact, the label and the state, and no `inText`. A: a choice names `not_in_text`; `calculationsOf` with neither lists all, the newest first, none that is withheld, and no count of them. US: the doubt in the choice; a trail's total is sent with its project. UP: the doubt under "comes to"; closing with no condition says so; the acts beside rules are listed.

## 9. Settled here, worded as rulings

1. No objective reads "met", and no instance is left out, by an amount that wasn't found in the words cited for it; it can't be told until the figure is read in rightly. *Tradeoff:* a scan read wrongly holds an objective back, though the figure is right.
2. Of a figure read from another it is said that the one beneath wasn't found, never that this one wasn't. *Tradeoff:* a second sentence beside the first.
3. What a closing keeps stays what the measure of success lacked, and the page says so. *Tradeoff:* which actions and plans were open then is found only in their own histories.

Canon, for Arch: in `s9p9w3`, "Not built yet" loses "a figure that was read from another figure" and "one by which an objective is judged", and gains "An objective isn't met by such an amount, and nothing is left out of it by one: that can't be told."

## 10. Questions for Arch

1. An AI that lists instances or reads a figure gets `unfound` and `beneathUnfound`: one sentence each in the ops' purposes, under item 1313's limit. Recommended: yes, as for the ties of the event unit.
2. F32: the words alone, or keep actions, plans and dates with a closing? Recommended: the words, and what is open told before.
