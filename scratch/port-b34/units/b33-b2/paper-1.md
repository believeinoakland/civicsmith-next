# B2, the first paper: units 1, 2 and 3 of list.md, and the smallest mend of `undone`
Read in claude/sm-b32-joint (e09aeb764). Nothing was run or compiled: code is in short, and a builder holds it against the files. Paths are under packages/. **(2)** marks what wants a second reading.

## 1. The kernel's comments
**provenance contract.ts, `recordReceipt`,** after "assigns the content authority where it can be determined mechanically (...)", before "and otherwise records it undetermined":
> ; to the member, of a record that they say they made or got in person, which raises no task;

(Look first at line 154, which says the same of whose authority it is, and that `recordReceipt` in src writes no `RAISED` row for it. I read the comment and receipts.ts:302, not the line that assigns it.) Nothing else in the kernel is due; what list.md says of `n03m4ys80` is Arch's.

## 2. A row's figure, since when the call could read it: `nkzcjq4c2`, `nh4n3902f` (2)

**The case.** Ann's payments table is limited to project A. Bo captures the same file from the city's site, declares it and adopts the same roles. The figures are then his too, rightly; what was done with them before isn't.

### 2a. datasets src/ingest.ts: `at` of a binding says it, with no new type
Nothing in any src/ reads `AdoptedBinding.at` today. Three cases have to come out right: her paper is expunged and Bo's stays (else Ann loses her own match, and a payment reads "Overdue"); a file of hers gave way; a crosswalk that Bo could read only later.
```ts
/** Since when the call could read a binding's rows: from the first adoption over a declaration that it sees, or could
 *  until what that was read of went; and not before it could read each crosswalk that whom a row names is read through. */
// canon:8vc2p7 …  canon:p80hn5 …
function boundSince(state, ctx, row: Row, cols: readonly Column[]): Instant {
  const could = (one: Row | undefined): boolean =>
    one !== undefined &&
    (one.document === null ? tableSeen(state, ctx, one) : state.open(ctx, one.focus) && state.saw(ctx, text(one.document)));
  const adopted = rows of MONEY_BINDING of row.key ORDER BY made_at, declaration;
  const first = adopted.find((one) => could(declarationOf(state, Number(one.declaration)))) ?? row;
  const read = crosswalksOf(json<Roles>(row.roles), cols).flatMap((key) => declarationsOf(state, key).find(could)?.made_at ?? []);
  return [first.made_at, ...read].map(text).sort().at(-1) as Instant;
}
```
- `state.saw` (state.ts:133) is there: sees it, or could as it was expunged. Rows of `money_binding` stay after an expunging, with key, declaration and time (expunged.ts:280, :345, :427: written again without roles), and a declaration keeps its document and its focus.
- `bindingRow` hands on the rows it read, so that a binding adopted once costs no second query: where `adopted[0]` is the row answered and it has no crosswalk, its own `made_at` is the answer.
- `made_at` is written by one clock in one form (`state.now()`), so text sorts. `declarationsOf` is in the order declared.
- In `bindingResolver`: `at: boundSince(...)`. `MoneyBinding.at`, which a member reads, stays the adoption's own.

### 2b. money, the contract (99,032; about 99,800 after)
`AdoptedBinding`, in place of "and who adopted it and when, of several the first whose paper the call sees.":
> and who adopted it, of several the first whose paper the call sees. `at` is since when the call could read the table's rows by it: by any paper that it sees, or could until that went, and no earlier than by the crosswalks that they are read through.

New, beside `factOf`:
```ts
/** Takes a fact, and answers since when the call could read it: of one that rests on a table's row, however many facts
 *  lie between, as its binding has it (`AdoptedBinding.at`); `null` of one that rests on a document. `null` whole where
 *  the call may not see the fact. What was kept of it before then may tell of a hidden paper. Internal. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const factSeenSince: (money: Money, ctx: CallContext, fact: Id<string>) =>
  { readonly since: Instant | null } | null = handle.factSeenSince;
```
At the head, in the rule on acts, after "For that call it was never made.": 
> Nor was what was done with a row's figure before the call could read it: a withdrawal, a reading from it, a tie, a standing, an inclusion.

*Why an object:* one `null` for both "always" and "not seen" would let a caller open what it should close.

### 2c. money, the code
`SourceSight` gets `since: Instant | null` (`bound?.at ?? null`), so `Figures`' cache by `sourceKey` holds it too. In facts.ts:
```ts
/** Since when the call could read a fact, where the fact is older; `null` for any other, which is nearly every one. */
export const lateTo = (row: Row, { since }: SourceSight): Instant | null =>
  since !== null && compareInstants(text(row.made_at) as Instant, since) < 0 ? since : null;
```
A row's figure keeps its table's columns however many facts lie between (`sight_table`), so no chain is walked. `null` costs nothing more anywhere.

| What | Where | Mend |
|---|---|---|
| A figure **read from** a row's figure before then, and a figure **withdrawn** before then | `factSight`, facts.ts:91 | Late, and (`source_fact !== null`, or withdrawn before `since`): `unseen`. Then all lists, sums and refusals follow by themselves, and Bo's own request writes the row anew: `isLive` (record.ts:277) says already that one withdrawn isn't live |
| Standing said | `saidRows`, standing.ts:134; its callers :158, :194, :222, :250 | leaves out what was said before `since` (`isBefore`) |
| A tie to an event | `tiesHeld`, `concernsKept` get `since: Instant \| null = null`, by it acts made before are none; given by `tiesOf`, `concernsTold`, tying.ts:45, together.ts:163, removed.ts:174. `concernsOf` (no call's sight) stays. `factsNamedTo`: a late fact counts only where `concernsKept` with `since` still has the target | |
| "These are one figure" | `Figures.#gather`, figures.ts:208 | an act with a fact late to it (`since` after `act.at`) goes the way of one that names a hidden fact: `#actHidden` |
| Inclusions | `actsOf`, sets.ts:63, and `decidedSince`'s proposals in `setView`; `actInSetRun` :213 and proposals.ts:377 ask `latestActs` with `ctx` in place of `null` | so `act_standing` is no more than what the call was told. For a figure of a document nothing changes, since who sees it sees each act on it |
| `factsAttributed`, `setsIncluding` | together.ts:106, :129 | of a late fact alone: whether the latest act told to the call includes it |
| When the figure was written | `factView`, facts.ts:461 | `at`: the later of its own and `since`. `by` is the machine, and stays |

`same_standing`, `act_standing` of a tie, sums and trails go by these reads, so they follow. `factsChangedAfter`, `moneyMoved`, the expunging and the exports go by the whole record, to which nothing is late: its first adoption is the first of all.

### 2d. obligations src/occurrences.ts, `matchSeen`
```ts
if (match.payment !== null)
  return match.payment.every((fact) => {
    const told = factSeenSince(state.money, ctx, fact);
    // A match is written to the second and an adoption more finely: one of the same second counts as made after.
    return told !== null && (told.since === null || match.at === undefined || Date.parse(match.at) + 999 >= Date.parse(told.since));
  });
```
Look whether `Rests["match"]` (rests.ts:115) has `at`; `matchRests` (:195) is given the whole match. One kept without it is told as now.

**`limitsOfMatches` needs nothing, against what the notice says.** transitions.ts:170 asks `matchSeen` by the whole record and by whoever is in the projects of the payment's papers; where the two differ the match is `untold` and is a name of its own among the readings (:429, :535), which each reader is in or not by `matchSeen` itself (rests.ts `ownOf`). That is the way built for a table that names no document (matched.cases.ts). Her paper expunged: the whole record sees the match, who is in none of the projects doesn't, so it is `untold`, and Ann reads "met", Bo "overdue". (2): walk just this.

**obligation-forms, `Match`,** after "and a joining neither.": 
> One by a payment is read by whoever could read each of its figures as it was made (`factSeenSince` of `substrate/money`).

### 2e. What is said before and after
| To Bo, of Ann's act before his paper | Before | After |
|---|---|---|
| Her match, by which a payment was made in time | "met", her reason, name and time | as with no match: "overdue" or "undetermined", until he says what met it |
| Her withdrawal, standing, tie, inclusion | told, and refusals tell of it | as if not done; his own stands for him, and for her too |
| To Ann, her paper expunged, his there | her match | the same |

**Of a government:** Bo may read a duty as overdue that Ann knows was met. That is so of every match by a hidden paper today (8vc2p7), and his page says by what he sees.

### 2f. Old cases, new cases
- **None made untrue, by reading:** datasets money.cases.ts:376 compares a binding whole, adopted once (`at` is its own); fence.cases.ts:253 reads `adoptedBy` alone. money support.ts:511 gives `at` 1 December 2026, its clock stands at 21 December: nothing is late. obligations support.ts:589: 1 January 2026, its cases begin in March. organisations resting.cases.ts:103 and contradiction world.ts:809 (START): look once that their facts are made no earlier.
- **datasets, `bound-since`** (over the real store): adopted by Ann in a hidden project, then by Bo: hers, his; her paper expunged: hers still hers, his still his; her file gave way: the same; a crosswalk declared later for Bo: that day.
- **money, `late-to`** (the made-up resolver gets an `at` by caller): withdrawal, a figure read from it, standing, tie, one figure, inclusion, each untold to the late one and told to the other; `act_standing` and `same_standing` not met by him; his own act then told to both; the row written anew for him; `factSeenSince` for a passage's figure, a row's, a hidden one.
- **obligations, `payment-since`:** the match told to one and not to the other; recorded changes after a pass, each their own; the same after her paper is gone (the made-up resolver keeps her `at`).
- **Size:** datasets 25 and 90; money 80 and 140; obligations 8 and 75. Together some 420.

### 2g. Rulings
1. **What was done with a figure of a table's row before a member could read it is to them as if not done** (8vc2p7, p80hn5). *Tradeoff:* two members may have different sums of one table until each has done the same.
2. **Since when is asked of the adoption, not of the capture or the declaration:** before the roles are adopted nobody reads a figure there.
3. **A paper that went counts for whoever could see it as it went.** One purged counts for nobody: then her match is untold to her too, until she makes it again. *Tradeoff:* a purge may so make a duty read overdue; to count it would need limits kept with each adoption, a column.
4. **No exception for one's own act.** Who has left the project reads it as everybody outside does, as with a match by an event. The notice asked for one; it would tell them a thing with nothing beside it that they may still read.
5. **`at` changes its meaning and no field is added:** no package reads it.

## 3. What a result rests on: analysis, analysis-proposals, obligations
**Room in analysis: 383 bytes.** Needed: 3a 62, 3b some 210, 3c some 30: 81 left. Count again; what is over goes by shortening "`countsUnfound` says ..." in place.

### 3a. `nkxdyawpv`: a limit that its passage lacks (2: of a government)
unfound.ts:
```ts
/** Whether the limit that a calculation was given by a norm was found not to stand in the passage cited for it. */
function isLimitUnfound(state, ctx, id): boolean {
  const threshold = the row's `threshold`, parsed; null or `value` in it: false;
  const norm = normOf(state.norms, ctx, threshold.norm);
  return norm.ok && norm.value.targetInText === false;
}
```
and in `countsUnfound`, beside the line of `typedHeld`: `if (!out.has(THRESHOLD_NAME) && isLimitUnfound(state, ctx, id)) return true;`. So it is asked as a typed threshold is: of the calculation itself always, beneath another only where its recipe reads it (`outOf`).
- **What follows by itself:** `meets` is `null` (calculations.ts:943), so it says nothing of whether the duty was met; the page, the published case and a finding have their sentence (`countsUnfound`), and its number can't stand in a sentence of fact. No page's words change: "At least one figure this rests on wasn't found as entered in the words cited for it."
- *Contract:* "a money fact's too" becomes "a money fact's or a norm's limit too" (+18), and the head comment of unfound.ts likewise.
- *Ruling 6:* asked at each read and kept nowhere, since a norm's version never changes. `null` and absent mark nothing: one declared before this was asked says nothing, as with figures. *Tradeoff:* a call from which the norm's text is kept isn't told `targetInText`, and reads no mark; what it reads says `membersOnly`.
- *Old cases:* search analysis' cases for a norm with a target whose text lacks the figure: whether support.ts registers a limit reader decides; with none nothing is `false`. *New:* a limit not in its passage: marked, `meets` `null`, the same beneath a calculation that reads it, unmarked beneath one that only sets its figure beside. 12 lines, 70.

### 3b. A-2: the cells a spreadsheet's results stand in
`Workbook` gets `readonly results: WorkbookForCase["results"] | null;`, and in its comment, before "`membersOnly` says":
> `results` are the cells its results stand in, as the file holds them (`WorkbookForCase`); `null` where they are left out of what the call is told.

- *Code:* in `readWorkbookRun` (workbooks.ts:1066), as `workbookForCase` has it: `results: resultsOf(envelope, boundCells(bindings.filter((one) => one.withdrawn === null)))`. In `workbookTold` (kept.ts:173, :175): `results: null` in both, since a result may be a copy of a cell that is kept, as `=B1` is.
- *To an AI:* `read_workbook` (model-uses.ts:183) adds: "`results` are the cells its results stand in, with what the file holds there: say that they are the file's own, and were not worked out here. `untold` counts those the file holds no value of; where `allRead` is false, one told may not be a result."
- A telephone number and a street address are out already (`hasLeftOut`).
- *Ruling 7:* a field that is always there, not one that may be missing: only ui/subjects makes the type up (subjects.test.ts, typed-in-text.test.ts). Worked out at each read, as the comparisons beside it are. *Tradeoff:* a file with very many formulas costs the page that much more; the bounds of cells hold.
- *Old cases:* look for a whole comparison of a `Workbook` in analysis test/workers/workbooks.cases.ts and the kept ones; *new:* a formula above two bound cells told; none bound; kept from an assistant: `null`. 8 lines, 60.
- **The page** (unit 4): under "screen.calculation.by-workbook", a list "What the file gives" of `Sheet!B3: 25,000`; `more` and `untold` told by a count; none: "No cell in the file shows a result." `null`: nothing but what `membersOnly` says.

### 3c. `naw5txw8v`: a recipe of the assistant's, taken up, names no project
`AnalysisTaking.makes`, the recipe's side: `; readonly project: Id<string> | null`, and "with no threshold, evidence or focus" becomes "with no threshold or evidence, made in `project` where the caller takes part in it".
```ts
// above.ts, judged: a project that the member takes no part in is none of theirs to name.
const focus = makes.project !== null && focusAllowed(state, ctx, makes.project) ? makes.project : null;
```
analysis-proposals proposals.ts:544: `project: textOrNull(rowFor(state, ctx, id, "untaken")?.project ?? null)`, the project of the run in which it was proposed (`projectOfRun`), which a trail's page gives with the question. Where the member leaves the project while it is judged, `focus_refused` is among the act's codes already.
- *Ruling 8:* the project that it was made in, as j5jjrt has it, and not one guessed from the trails that hold the figures, since several may. *Tradeoff:* asked for no project, its total names none though it stands on a trail's page; unit 4 looks that the page asks for the trail's project by itself. A table or structure taken up goes on with `focus: null` (:577): datasets', and no total.
- *Who may learn:* a calculation made in a confidential project is then fenced to it, where it was the whole team's: that is what the entry asks. (2)
- *Old cases:* analysis test of `takeUpInAnalysis` needs `project: null` for its type; analysis-proposals' cases that read a made calculation's `focus` after a run over a project: search `focus: null`. *New:* one in analysis-proposals: by a member of it, and by one who isn't. 6 lines, 35.

### 3d. `nqc1my2ee`: the ids by which a rule, an act or an override was kept
**obligations.** `waysKnown(state, ctx, event, at, kept: readonly string[] = [])`:
```ts
const asked = kept.length > 0 ? kept : [event, ...others.map(({ id }) => id)];
```
force.ts: `keep(event, at, by: NormId | FactId | null = null)`, `take(event, at, by)`; `by` goes into the entry and its key. It is given by `startOf`, `endOf`, `keepVotes` (the norm's id), `takeAct` and the loop in `takeUndoing` (the relation's), and the override's `take`; not for a binding's facts and lines, whose ids are those kept already. At the end:
```ts
const named = by === null ? [] : normEvents(state.norms, [by]).filter((one) => one.at === at && eventKnownAs(state.time, ctx, one.event) === event).map((one) => one.event);
```
asked only where `waysKnown` comes past its first two returns, so give it a function: an event never joined costs nothing.
**analysis** stated.ts: `known(event, at, by?)` and `happened(id, at, by?)` the same, given at :156, :165, :186 and in `madeBy`.
- None found (`[]`): every id is asked, as now. So a mistake here hides, and never tells. Look: what `Norm.period` names is `knownAs`, the id that `eventKnownAs` gives.
- *Ruling 9:* one helper in each package, not one in `norms`: `at` and the sight are the asker's. 14 and 10 lines; cases 35 each: H into K, a law by O, K into O: what it rests on names O's paper and not K's; the same law by H: K's too.
- *Old cases:* obligations force-joined.cases.ts and analysis binds-joined.cases.ts join two events once: the same ids are asked.

## 4. `undoneOn`: a later vote that counts no more, on a duty's page (2: of a government)
**Obligations is not opened for it.** A kept change may not hold it ("never kept, and never compared by"), so it would be a field beside each read; and the page has `norm_in_force_at` already.
ui/subjects due-date.ts, in `besideOf`'s asks, where `"norm" in source`, for each occurrence shown whose trigger has a day, once a day: `look(OPS.inForceAt, { norm: source.norm, instrument: null, path: source.path, date })`. Where the answer has `undone`, one sentence under "screen.due-date.in-force", with the way to the rule's page (`standardAt`), which tells who withdrew it and why:
> "A later vote that had changed this rule was withdrawn on {day}, as recorded by mistake. It counts no more."

- *Who is told:* only whoever could see vote and link (`InForceUndone`); who can't has no `undone`.
- *Ruling 10:* the page asks; the duty's op says nothing of it. *Tradeoff:* an assistant that reads the duty alone isn't told. It reads the answer that is right now, and `norm_in_force_at` tells it. An undone override that never bound this office may be told too: it is so of the rule.
- Where the day of the trigger isn't known to a day, nothing is asked. 30 lines, 45 of cases. Goes with unit 5.

## 5. 2-15 of `ngrrada4w`: a suit of a kind that the list lacks
**judgments contract.ts** (58,649 free), beside `DESCRIPTION_MAX`:
```ts
/** The kind of a proceeding whose own kind the team's places don't list, or for which they list none: a member's
 *  statement of just that, never one taken where nothing was chosen. What it is stands in the description. */
// canon:g518jn — A fact the profile does not supply is answered undetermined, never by a default
// canon:p3dmzw — A proceeding is registered with its forum, number, kind and parties by role, and labeled neutrally
export const KIND_NOT_LISTED: "kind_not_listed" = KIND_NOT_LISTEDImpl;
```
`ProceedingFacet`: "its kind, one of the active profiles' proceeding kinds" gets ", or `KIND_NOT_LISTED`". `ProceedingKindUnknown`: "The kind is none of the active profiles' proceeding kinds" gets ", nor `KIND_NOT_LISTED`".
**Code:** src/declare.ts the constant; proceedings.ts:201: `if (given.kind !== KIND_NOT_LISTED && !kindKnown(state, given.kind))`. The column is text and holds it: no migration. `proceedings` takes it as a filter already. model-uses.ts:28: "The kind of proceeding, as registered; `kind_not_listed` for one that the team's places don't list; null for every kind."
**Words:** the refusal's second sentence (refusals.ts:3368): "Choose one from the list, or say that its kind isn't on it." New: "screen.proceeding.kind-not-listed": "Its kind isn't on this list"; "...-help": "Say in the description what kind it is."
**Page** (after 1399): `kindSaid`: that kind in those words, before the reading is looked at; `chooseKind`: one entry more at the end, also where the places list none or no place is chosen (now an early return with a note); `kindKept`: kept as it is, though no place gives it.
- *Ruling 11:* said, not typed: a kind in a member's own words would stand beside the places' as if they gave it. *Tradeoff:* such suits can't be told apart by kind; the description tells it.
- *Ruling 12:* no profile may take the key. `found/jurisdictions` is Port's; should one list it, both mean it, and nothing breaks.
- *Old cases:* proceedings.cases.ts:110 ("divorce") and :183 ("x") are refused still; :133 two places that differ. ui/subjects: cases where `kinds` is empty and "kinds-none" alone is expected: search. *New:* registered, corrected to it and away, listed by it; the page's entry with no places. 8 and 30 beneath; 25 and 45 above; words 10.
- edge/words' list of codes reads types of contracts (`test/unmet-types.ts`): a constant isn't one, but look.
- **The fold:** `p3dmzw`: "A kind that the team's places don't list is said to be just that." Who still owes: the page, until unit 3's second half.

## 6. The small mends of the pages, for units 4 to 6 (each in a line)
| | Mend |
|---|---|
| A-1, calculation.ts:462 | by `"figure" in source`: "cells that agree with the figure entered: {count}" and "cells that differ from the figure entered: {count}"; "source" for a table's |
| `nzbg61cdf`, money-tying.ts:57 | `if (!offers(OPS.tieToEvent) && ...)`: where the figure is withdrawn its events and partings are listed with who and when, and neither act is offered |
| `n5m9qaj73`, money-checks.ts:127 | `...doubtsOf(of)` (money-page.ts:448) in place of `amountDoubt(of)`. Look at money-states.ts:178, :568 of money-figures.ts, and due-limits.ts:276, :442 for the year too |
| `nfg7q9qvh`, money-forms.ts:550 | given a project, a second note: "Every member can read a trail: its name, its figures as far as they may see them, and your reasons. The project isn't named to whoever can't see it." Not for a confidential project without a look at what fences there (j5jjrt says so of calculations, 7gkfw3 of trails) |
| 1-7, found-calc.ts:99 | the quarter of From and To is offered as "a period you name"; the sentence says which figure lies outside, by what `suggested` knows. To be drawn by its builder |
| A-7, project-seen.ts:267 | look how `askedIn` words its second argument; `["open", "concluded"]` by the states of slice/inquiry, each with how it stands, and `drawOn` |
| F32, project-life.ts:346 | the words say what is kept: what the objective's condition still lacked; with no condition: "The objective has no condition, so nothing was kept of what was still open." The dialog before says the same |

## 7. For Arch
1. **`n03m4ys80`:** the code of `expungeMemberWords` refuses, where 5qbxm3 lets things go out of sight with a locked copy. A flaw of its own, before a page offers the act? *Recommended: yes, and this notice closes with it.*
2. **`substrate/analysis-proposals` joins B2's packages** for two lines (3c). *Recommended: yes;* else `naw5txw8v` stays open.
3. **The folds of unit 1:** `8vc2p7` or `m6svhy`: what was done with a table's figure before a member could read it is to them as if not done. Of 2 and 3: none but `p3dmzw`. Still owed after the three: the pages of units 4 to 6.
**For Bob: nothing.**

## 8. Not drawn
- **The code of units 4 to 7 and 10** beyond part 6; `nvfsxd2z9` in Find, whose mark an AI would read too (item 1315): `candidate` of money find.ts stands out of unit 1, so that the two don't share a file.
- **`nj1rr41cy`'s redrawing** in two places (`page.md`, 2 b): I read its sizes and its cut, not its code.
- **Not held:** each `see` of `removed.ts` in money with `since` (notes of what went are told to who could see it: nothing more is told there than now); the `Rests` of matches kept before `at` was; whether the drafts compile; the bytes.
- **To walk by hand before anything runs:** 2d's second paragraph; and that `state.saw` of a declaration in the datasets' scope reads `expungedSeen` across scopes (its use in analysis' `restSeen` is the like).
