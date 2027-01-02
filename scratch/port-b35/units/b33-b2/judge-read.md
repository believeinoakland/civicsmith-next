# judge.md read blind (nj1rr41cy, units 8 and 9). Governs over judge.md
Read 2 January 2027 by reading alone, in claude/sm-b33-b2-rests (c2ed6d424) and, for obligations, datasets, norms and time, origin/claude/sm-b32-joint up to 26293facfe (00:17 UTC). No test and no types of the repository were run. Only the sketch of part 1b, with made-up stand-in types, went through `tsc`, and the contract's text through a script and `biome format`. My own list was made before the paper was opened. Paths are under packages/substrate/ unless they begin with slice/. S=/tmp/claude-0/s/988891995808/scratchpad. "The paper" is S/p19/b33-b2/judge.md; what isn't named here stands as written there.

**READY TO BUILD with this, in four parts. Unit 9 goes out.**

## 0. Arch's first question: is anybody told "Overdue", or a count, by what they can't see?
**Yes, in three places.** The first is missing in the paper.

| Where | Who is told what | Mended in |
|---|---|---|
| **slice/understanding, what was decided of something noticed** (`shownAll`, src/noticed.ts) | Each decision on a finding "overdue" is answered with its source (`overdue_obligation`) and the duty's id (`check`) to everybody on that side; for one made outside any project, that is every member. So whoever can't see the duty, or reads it as not overdue, learns that somebody read it overdue. With `said`, whoever sees the duty and its event reads how many times, though another paper alone gave the day | **Part 4, new** |
| A frozen table of a duty's acts | A, B, C of the notice, and a payment | Parts 1 to 3 |
| A recorded change: its word on the source | "in force" though their own reading is "can't be told". The state "overdue" itself goes by their own reading (`Rests.told`) | Part 1 |

**Every path looked at, and sound:**
- **Live reads** (`occurrencesOf`, `occurrenceAt`, `startedBy`, `startedByEvent`, `overdueNow`, `arisingIn`): the call's own sight. So are the bell's count, and "overdue N times" in slice/understanding items.ts.
- **Recorded changes:** who is in more than four limited projects is caught by `lateStands`; `overdueNoticed` and `liveDeadlines` go by the same sight.
- **Plans:** a start that waits for "overdue" goes by the door's own sight (phases.ts); a mark by `changeSeen` and `changeLimits`.
- **Questions:** the letters go by the whole record on purpose (slice/question-reading duties.ts), and what became of a duty is told by the call's own sight. A question that the assistant raised tells its "why" only to whoever may be told its words.
- **Cases** (slice/case-evidence `dutyIn`, slice/case-checks): told by the project's own papers on purpose.
- **Amounts that a condition goes by** (the paper's "not followed"): followed in `liesTo`. Everything that it reads is in `by`, and nothing is passed over by its day, so there is no like case.
- **Not followed to its end:** `everyDutyMet` in slice/plans, which asks the whole record whether all promises are met (fqn1kh). It tells "met" and never "overdue".

## 1. What weighs, against the paper
1. **Unit 9 doesn't do what it says, and isn't needed.** `ruleStandsRead` calls `forceBehind` with `withEnd = true`. Then `endedBy` puts every version of the instrument among `norms`, `takeNorm` names each with both bounds for everybody, and `takeShutOut` never runs. So Ann's calculation beside a hidden version is kept from Bo today already, and the case of part 10 would fail. All that unit 9 would give back is a revision that had ended an override. **Out:** `beside` of `ruleStands`, all of analysis, parts 9 and 10. 5f stays (one line): it closes the leak.
2. **`boundsOf` as drawn loses item 1418's mend.** `startOf` and `endOf` now call `takeLost(id)` for a bound that is `withdrawn`, and `takeAct` does for a relation whose `effective` is `null`. As drawn, a duty would be called overdue again after such an event was lost. Text in 2a.
3. **Arch's condition (arch-answers.md, 4) isn't in the paper.** Text in 2b.
4. **The contract has not 103 bytes free.** 1418 brought it to **99,814** at 00:17 UTC. With the paper's text it would pass 100,000. Mine comes to **99,929, 71 free**, with Arch's sentence in it. Script: `S/p19/b33-b2/judge-edit-2.py.txt` (argument: the contract's path; it stops where a text isn't found once). Count again at the joint: the other worker still writes there.
5. **Unit 2 built no `by` in obligations** (left-rests.md: force.ts and event-keys.ts untouched). Leave out every "`by` goes with each kept event" of parts 5a and 11. `keep(event, at)` stays as it is.
6. **Unit 1 isn't built.** The payment alone hangs on it (`factSeenSince`, `matchSeen` by the time). It is the end of part 2, and the rest doesn't wait for it.
7. **Since 563e964462 a prohibition is never met or late** (`KEPT_UNTOLD`, `isDuty`). So C asks nothing of one (part 2).

**Smaller, and turned down:**
- *One key for all* (obligations would answer "sees the thing, and its day" itself, with no `!` mark): datasets must still know the ids, for what goes with an expunging and what is said before a paper is limited, and obligations would need a second copy of `restSeen`.
- *`changes` always told by the reader's own word, never the recorded one:* it would rewrite what was told then (ar2gpe).

---
# Part 1. obligations: the list and its kinds. Some 230 lines and 150 of cases
## 2a. src/force.ts
Parts 3 and 5a of the paper stand, with this. `boundsOf` in full:
```ts
/** What gives a norm's bounds: documents, the captures that it starts between, and events as the norm was declared. One that was
 *  lost to the call is told of whatever is passed over. */
const boundsOf = ({ id, period, basis, at }: Norm, which: readonly ("start" | "end")[]) => {
  const documents: string[] = [];
  const kept: KeptEvent[] = [];
  for (const one of which) {
    if (one === "start" && basis !== null && "captures" in basis)
      documents.push(...basis.captures.map(({ document }) => document));
    const bound = period[one];
    if (!bound.stated) {
      if (bound.withdrawn === true) takeLost(id);
    } else if ("event" in bound) kept.push({ event: bound.event, at });
    else documents.push(bound.cites.document);
  }
  return { documents, kept };
};
```
- **`takeShutOut`, an act bound it:** the entry's event is `by.effective`'s, with `by.at`; where `by.effective === null`, `takeLost(by.id)`, as `takeAct` has it.
- **`takeShutOut`, a version whose text isn't held:** in place of `beside.push(norm.supersededBy)` an entry `{ seeing: [norm.id], documents: [norm.supersededBy], events: [] }`. Whoever doesn't see that version reads the same.
- **`takeDayOf` from `takeShutOut`** (a move of a version that had ended): `seeing` also has that version's id.
- `lost` and `withdrawn` stay lists for everybody, filled from entries too: `ForceReader.withdrawn` and `event_withdrawn` go by them.
- What the binding gives (`binding.kept()`, with its `isLost`) decides, and stays for everybody.
- **Where `withEnd` is true, versions and acts are named for everybody, as today.** So B stays there: a duty whose source ended, or was moved, or had a vote taken back (`mayReadEnded`), and every target's rule. It hides only, and is no part of the notice's A.

I held `seeing` against `norms` and `time` at each caller: a version by its id (`normRow`); a relation by the norm that it comes from and its cited document (`relationSeen`); a taking back by **all** documents of one relation (`grounds.basis.cites`; two relations that say the same are two entries of `takenBack`, so each asks for itself); a line by **every** document (`lineSeen`). Each id is one without which the thing isn't seen. Sound.

## 2b. src/behind-kinds.ts, new, some 95 lines: Arch's condition
One union made of the types of those beneath, and one table over it. A kind that one of them adds, and one that goes, doesn't compile until somebody says who must see it. Nothing runs for it, and nothing is added to ci. A sketch of this form passed `tsc`; with a row taken out it failed, and with a row too many.
```ts
/** The names of each member of a union, not only those that all have. */
type Each<T> = T extends unknown ? Extract<keyof T, string> : never;

/** What of a norm says nothing of when it was in force or for whom. One that `substrate/norms` adds is none of these. */
type Aside =
  | "citation" | "source" | "declaredBy" | "at" | "reason" | "proposal" | "inquiry" | "notPublic" | "detail"
  | "passages" | "placeUndetermined" | "removed" | "targetInText";

/** Each kind of thing that can stand behind how a duty stood, by the types of those who own it. */
export type StandsBehind =
  | `source ${SourceKind}`
  | `norm ${Exclude<keyof Norm, Aside>}`
  | `bound ${Exclude<Each<PeriodBound>, "stated" | "removed">}`
  | `basis ${Each<VersionBasis>}`
  | `reason ${Each<InForceReason>}`
  | `act ${TemporalRole}`
  | `override ${keyof OverrideHeld}`
  | `until ${Each<Override["until"]>}`
  | `undoing ${keyof Undoing}`
  | `version ${keyof VersionInForce}`
  | `binding ${keyof BindingTurnsOn}`
  | `trigger ${TriggerKind}`
  | `due ${DueBasis["basis"]}`
  | `condition ${keyof TriggerCondition}`
  | `match ${"event" | "exception" | "payment"}`
  | `evidence ${keyof MeasuredEvidence}`;

/** Who must see it to be told: `all`; `seers`, those alone who see the thing that it dates (`Passed`); `both`, as it decided or was
 *  passed over; or `nothing`, which tells of no paper. */
type MustSee = "all" | "seers" | "both" | "nothing";
export const MUST_SEE = { /* a row for each */ } as const satisfies Readonly<Record<StandsBehind, MustSee>>;
```
**The rows,** each with a comment of a few words saying where the list has it:

| Kind | `both` | `all` | `nothing` |
|---|---|---|---|
| source | norm, court | clause (`answerFrom`) | recommendation, practice, dependency (the obligation's own passages) |
| norm | id, period, basis, instrument, supersedes, supersededBy, held | copy (`answerFrom`), issuer (the binding) | kind, corrects |
| bound | date, cites, event | withdrawn | |
| basis | captures | enactment | |
| reason | covered, excludedBy, boundBy | every other but those on the right | lastKnown (cut by `unlessLater`) |
| act | the four | | |
| override | ends | override, own | |
| until | revision | event, withdrawn | |
| undoing | event, documents | next, until, link, isCanceled | relation, from, after |
| version | answer | knownThrough, laterVersions | ended |
| binding | | every other | days |
| trigger | | event, source | date, recurrence |
| due | | rule (its lines: `both`) | commitment, window, dependency |
| condition | | from, upTo, of | |
| match | | event, payment | exception |
| evidence | calculation, stalings | withdrawn | when, grade, current, meets |

So `due rule` is `both`. Hold each row against the code as you write it: where one doesn't fit, the code governs, and say so in pr.md.
- **Read once, so that it isn't a dead table:** in `standsOnRead`'s `takeAnswer`, first: `if (MUST_SEE[`source ${source.kind}`] === "nothing") return;`. The guard by `norm` and `court` after it stays, for the types.
- **Imports:** `substrate/norms` exports all of its own and passes on `Override`, `VersionBasis`, `InForceReason` and `PeriodBound`; `BindingTurnsOn` is norm-binding's; the rest are obligation-forms'. Add no dependency.

**What can't be caught so.** This goes to the head of behind-kinds.ts and into the closing of the notice; the contract has it in one sentence:
1. a new *rule* in `norms` or `norm-binding` by which something of a known kind is passed over, as another reason to leave out an amendment;
2. a new rule in `organisations` or `calendar` for which line counts (`linesPassed`);
3. what a trigger source or a source of evidence leaves out without telling;
4. two things passed over that change the answer only together.

## 2c. The rest of part 1
- **The contract:** by the script. `keySeen` comes with it, so make src/keys-seen.ts with a `keySeenRead` that answers `false`; part 2 fills it. `ruleStands` isn't changed. What the old comment of `standsOn` listed kind by kind goes to the head of src/stands-on.ts.
- **src/transitions.ts:** 5b as drawn. I followed `withPassed` through `Told.on`, `saidBy` and `limitsBy`: the smallest reading, which sees neither paper, comes first, and the row goes by its documents, so no row is added and no plan is told less.
- **src/rule-stands.ts:** `const behind = withPassed(forceBehind(...))`, and nothing else.
- **src/lines.ts, src/stands-on.ts:** 5c and 5d as drawn, without C and the payment.
- edge/words has nothing new: `StandsBehind` is in no contract. `SeenWith` is no type of codes.

## 2d. Cases of part 1
- **Old:** as part 8 of the paper: passed-over's `onLetter` and the second duty of its fourth case (`began`), and lines.cases.ts "a line that all see, whose end one project alone knows". All ask `on` for a letter that is now in `beside`. `onLetter` asks for Bo too: he has it in neither.
- **New, `seen-with`:** cases 1, 2 and 3 of part 8. Case 1 needs a source with a stated end, no act on it and no vote taken back, so that `mayReadEnded` is false; `inForceNorm` gives that in passed-over's first case.
- **New, 4:** a second version that starts at an event which the call then lost (as source-lost.cases.ts makes one): the duty is undetermined by `event_withdrawn`, as before this unit. It proves point 2 of part 1 here. Leave it out if a case of source-lost.cases.ts already goes through `takeShutOut`.

---
# Part 2. obligations: the keys. Some 95 lines and 115 of cases
## 3a. C, a calculation left out as stale
5d and 5e of the paper stand, with two conditions more: ask only where `isDuty(fields)`, and never where the due date says `nothingOwed` (that branch has it). The state's "isn't `met`" stays.
- A cause that leaves only a doubt of the rule counts as drawn: Ann then reads "can't be told" and Bo "met".
- `keySeen` finds the trigger by `ofEvent` in the reader's own sight, so a duty rewritten since to another kind of event answers `false`. It hides only.
- *Kept as drawn:* the key has the cause. Without it, whoever sees another cause alone would be shown the table, but also somebody to whom the calculation became stale only later.

## 3b. The payment. Only once unit 1 is on the branch
As 5d and 5e. `takePayment(facts, at)` at both callers (`over`, `match`). If unit 1 lands later, this goes with it, in unit 1's own pull request, and nj1rr41cy doesn't wait for it: it is a rest of `nkzcjq4c2`, which then stays open by it.

## 3c. Cases
Cases 4 and 5 of part 8. In 4 add: the same over a prohibition gives no key.

---
# Part 3. datasets. Some 75 lines and 145 of cases
Part 6 of the paper stands, with this:
- **occurrence-acts.ts has two uses, not three:** `stated.byAll(how?.on ?? [])` and, where it lies outside, `stated.byAll(how.on)`. `Stood` is filled at the one place `stands` and where `not_owed` is set: both carry `beside`.
- **`!x` asks `saw` of the id of a norm, a document or a calculation.** One *purged* counts as not seen, so whoever had read V2 without its day is then shown the firm word again. Nobody reads V2 any more either. Weight 1: say it in pr.md.
- **`lostOf`: nothing, as the paper says.** A mark isn't seen once (`saw` of "!..." finds nothing), a key neither, so a table that hangs on one tells nothing of why it went.
- **`#read` of resting.ts,** first of all, before `gone` is asked:
```ts
// Whoever lacks the thing is told still, and once it is limited, whoever is left outside lacks it.
if (id.startsWith(UNSEEN)) {
  const on = this.id(id.slice(1));
  return on === null ? null : on === "hidden" || (on === "goes" && this.#within.length > 0) ? "apart" : "hidden";
}
if (isKey(id)) return "apart";
```
- `countedThrough` without marks and keys keeps analysis and app/plane from ever meeting one. Behind a table that analysis counts stand the same ids as today, or fewer.
- `frozenStandsRun` compares the cells alone: nothing to change.
- **Cases** as part 8, the five. In 1, V2 is a policy (`restrictedTo`, `releasePolicy` by Ada), and so is the source, with the same `instrument.key`. In 2, its second half ("somebody of A who sees V2 and not the letter") needs a second limited project: if the world of datasets has none, leave that half out.

---
# Part 4. slice/understanding: what was noticed as overdue. Some 35 lines and 60 of cases
Not in the paper. It shares no file with parts 1 to 3 and waits for none of them. 1418 changed src/sources.ts (26293facfe), so it comes after that is taken in. The package isn't Port's.

**The smallest that is true:** nothing new is kept. Whether a call may hear that a duty was overdue is known already: it reads so now, or a recorded change told it so.
- src/noticed.ts, a helper, asked once for each duty and reading:
```ts
/** The occurrences of a duty that the call was told were overdue, or reads so now: to anybody else nothing says that the duty was ever
 *  noticed. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
async function overdueTo(state: State, ctx: CallContext, named: Named): Promise<ReadonlySet<string>>
```
  It reads `transitionsFor(obligations, ctx, { obligation: named.check, occurrence: null, knownOn: null, after, limit })` to the last page and takes `occurrence` where `state === "overdue"`; a refusal gives none. To these it adds each instance's `subject` of `nowOf`, where that is `noticed`: of something overdue the subject is the occurrence's key (`readOverdue`).
- **`decisionsPage`:** for a finding whose source is `overdue_obligation`, a decision is among those gone through only where that set isn't empty, or the decision is the call's own (`act.by === ctx.caller`). This is asked **before** the page is cut, or its length would tell of what was left out. So `holds` may be awaited.
- **`saidOf`:** of such a finding also `null` unless every `subject` kept is in the set; for the call's own decision as today.
- `adoptedInto` goes through `decisionsPage` and is mended with it. `decisionsBy` (slice/aspirations) tells the finding's key alone, a digest, and that something was decided: it stays.
- *Tradeoff:* who decided within the hour before the change was recorded, on a duty met before the next pass, is the only one who reads that decision later. And once two events are joined, a decision kept by the old key may tell less. Both hide only.
- The contract has room (94,364 bytes). At `noticedDecisions`, one sentence more: "Of something overdue, a decision is answered only to whoever made it, or was told that the duty was overdue."

**Cases,** in test/workers/overdue.cases.ts:
1. By the town of its last case: a duty that rests on a letter limited to one project; Cy defers the finding, for no project; Dee's `noticedDecisions` is empty with `next: null`, and Cy's has one.
2. A duty that all see, set off by an event that only a limited paper dates early enough: whoever can't see that paper is answered no decision; whoever can, one with `said`.
3. The duty met since: who was told of the recorded change reads the decision still. This needs a pass of obligations in that world. I didn't look whether it has one.

If the coordinator wants it elsewhere, it is a flaw notice on `noticedDecisions` of slice/understanding, **weight 3, of a government**, in these words: "Every member is answered each decision made outside a project on a duty noticed as overdue, with the duty's id, though they may not see that duty, or read that it isn't overdue."

---
## 6. Order, suites, sizes
| Part | After | Lines |
|---|---|---|
| 1 | 1418 merged, and its obligations contract counted again | 380 |
| 2 | 1; its payment after unit 1 | 210 |
| 3 | 1 and 2 (`keySeen`) | 220 |
| 4 | 1418 alone; may go beside part 1 | 95 |

Parts 1 to 3 go in one landing: with part 1 alone, datasets would drop `beside`, and the letter that `on` had would be asked of nobody. **Suites at the joint, once:** obligations, datasets, slice/understanding. Analysis runs there for unit 2 anyway. edge/words as for any changed contract.

## 7. The paper's rulings
1 agreed, on Arch's condition (2b). 2, 3, 4, 6, 7 agreed. 5 agreed: an exact form would multiply the statements. 8 agreed, for keys alone: what hangs on a mark is told before a limit. 9 agreed.

**One more:** *Of something noticed as overdue, a decision is answered to whoever made it or was themselves told that the duty was overdue.* Tradeoff: as in part 4.

## 8. For the folds
- **`8vc2p7`:** the paper's text stands, without "a calculation": "..., a table or a recorded change that tells the answer is told as such to whoever sees both the thing and its day, and to whoever sees neither; whoever sees the thing alone isn't told it. A calculation set against a rule is told only to whoever sees every version of the rule and its days." And from part 4: "That a duty was noticed as overdue, and what was decided of it, is told to nobody who was never told that it was."
- **Closing of nj1rr41cy:** A, B of tables, C, and its second report (`waysKnown`) are met. Named in it: the four of 2b that no type catches; and that B stays for a calculation and for a duty whose source ended or was moved.

## 9. Not held
- Whether the drafts compile against the real types.
- datasets and obligations cases beyond those named here and in the paper.
- What 1418's writer changes in obligations after 26293facfe.
- For Bob: nothing. For Arch: that unit 9 goes out, and B stays for calculations. *Recommended: yes.*
