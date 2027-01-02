# Reading of `norm-days` (n98e54kzd), Port B #16, 30 December 2026

By reading alone, blind to the paper until the code was read. origin/main a632f5adb, claude/ui-action e0ca36cad ("the joint"). Nothing was run. **Ready to build in `substrate/norms`, with the changes in 2. The claim on slice/determinations is wrong (3).**

## 1. What stands

- **The flaw and the form.** Days and no verdict is right: norm-answers takes overrides, versions and records out of each day's answer by what counts in the project, so no verdict made beneath could be used. No smaller form gives all the days.
- **Every day is found**, checked against each comparison with the date in `boundedAt`, `pastThrough`, `comeBy`, `overridesOn`, `amongVersions`, `versionInForce` and `besideIt` (which sets `removed`):
  - start (first and last day), captures (the day after `after`, `through`), and the day after: each end, each relation's first and last, each known-through record, the copy's date;
  - for an override: the same of the overriding portion alone, and both days of what ends it. `laterThan`, `laterVersions` and `competingOf` don't turn on the date.
  - Both mends of `turns` are needed: the path, and every known-through record. The second is real: norm-answers falls back from a latest record that doesn't count to an earlier one.
  - Renumbering is a temporal relation and is found by the path. Zones: each bound is a day in its own zone, on both sides alike. Nothing there moves within the span.
- **Hidden things.** The read uses the same sight functions, so for a call's own sight a hidden thing gives no day. With the whole record's sight a needless day gets the answer of the stretch it lies in, so no answer or reason moves; only the number of entries does.
- **An overriding portion that is itself overridden** gives no days: right, since `inForce` doesn't read that (`own`).
- **The day before each day in `BindingTurnsOn.days`** (5): right. In a stretch where nothing but adoptions moves, the answer only grows, so its two ends tell.
- **The hole in norm-binding is real** (`versionOn`, src/binding.ts:131), and so is the one in obligations (src/force.ts:82: the same version at both ends, while a second version covers some days between; it says that a duty was owed where that isn't known).
- `restsOnKept`: looking at each day is right and cheap, but the paper's example can't happen today: only policies override, and only a standard's text is kept inside the team.

## 2. What must change in the package's own part

1. **The answer is `{ days }`, not a bare list.** It then goes into `daysToAsk` as it is, beside a `BindingTurnsOn`, and nobody takes it for the whole list of days to ask on.
2. **The comment must say that a day is never kept or shown.** See 3b: that is just what goes wrong. The paper says it only on paper. The item, 724 bytes:

```ts
/** Takes the handle, the context, a norm and a portion's path (`null` for the whole), and answers, in order, each day
 *  on which what `inForce`, `versionInForce` or `overridesAt` answers of it, or of another version of its instrument,
 *  may turn. Over a span, ask on its first day, its last, and each of these between. A day may tell of what others may
 *  not see: it is never kept or shown. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const inForceTurns: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly path: PortionPath | null },
) => Outcome<{ readonly days: readonly string[] }, NormUnknown | PortionUnknown> = inforce.inForceTurns;
```

3. **The nine comments.** Eight lose nothing. The third (`versionInForce`) loses "of its instrument"; keep it: "read alone, as `binds` of `substrate/norm-binding` reads it: another version of its instrument that covers the date too, by which `inForce` is undetermined, changes nothing." The nine then give 99,265 bytes, with the item 99,989 of 100,000 (counted on a copy in memory). It is that tight: count again before the commit.
4. **Go over every version of the instrument, not the competing ones alone:** `overridesAt` is also answered of a version that no longer competes. A needless day costs nothing.
5. **Leave out what isn't a calendar day** (`calendarDate`): the day after 9999-12-31 comes out of `addDays` malformed and breaks the order.
6. **Test 1 must also hold** a codifier's copy with a later version, a version resting on two captures, and a temporal relation by an event known to a month. The paper's world has none of them, and each is a branch of `turns`. Compare the whole answers, not the word alone (`removed` left aside).

## 3. Broken: slice/determinations can't stay as it is

**a. src/forces.ts:34.** The paper's proof is of the norm asked about. But `ownOf` is called only for the norms and laws by which it *binds* (`boundBy`, src/norms.ts:62), and there another ground may carry the last day. Example: the act "in 2024"; law L imposes the rule, its end not stated, with records that it was in force through March and through June; the office's own adoption starts on 1 July. The rule binds on every day. Withdraw the June record and enter one anew: meanwhile April to June wasn't known, and the answer was undetermined. `knownMoved` counts at 1 January, where the March record stood all along, and at 31 December, where none ever did: nothing is told. `later` misses in the same way where L ends within the span. Today that is no fault, since those days aren't asked; with the mend of norm-binding (5 of the paper) it becomes one. It gives no wrong verdict: a check that should be void stands (`4v8k5m`).
   Only `dates` in a longer list won't do: `known[n]` is pinned by its place in that list, which shifts with each new record. Smallest: of an act of several days, each known-through record counts by itself (it tells too much at times, which is safe), and `later` is asked on the days between as well.

**b. A day is pinned, on the joint already.** `boundBy` puts each `BindingTurnsOn` whole into the pin of a look (src/standing.ts:61, `jsonOf`), `days` among them since the joint. The package's rule is "ids alone and no day, since a document that states one may go" (`2fvj3r`). Today these are days of lines and of records of being outside; after the mend also of periods and known-through records. Nothing reads them there. `boundBy` must leave `days` out. **This is due before the joint merges**, whatever becomes of this unit.

## 4. "An override limited to some offices"

- True: the record can't hold it. The effect is worse described than it is: the rule doesn't read as asking nothing. `inForce` says "overridden"; norm-answers then states **no outcome** where the list doesn't name that rule (`rule_overridden`), a published case says that the other rule overrode it, `normNamed` refuses the rule as `norm_not_in_force`, and obligations says that nothing was owed.
- For the other offices that is **false**. It accuses nobody wrongly; it hides what may be a breach, and drops a duty.
- **A part of it needs no new record.** Nobody asks whether the overriding policy binds the office at all: a police order that displaces a city policy also displaces it for the library. The record knows that (`binds` of the overriding norm). Where it doesn't bind the office, or that isn't known, the rule must not read as overridden.

## 5. Order for our builder

**Build this** (substrate/norms, on main now, one pull request; about 45 lines of code, 10 in the contract, 1 in CLAUDE.md, 150 of tests):
1. The nine shorter comments, the third as in 2.3; then the item as in 2.2; count the bytes.
2. src/inforce.ts: `turns(state, ctx, row, path)`, its end and relations from `endingOf`, `knownRows` in place of `knownThrough`; `heldOver` gives it `null`.
3. Two helpers taken out of `overridesOn` and `revisionsOf` (the standing overrides seen with the overriding norm; the versions that may end one), used by both.
4. `inForceTurns`: refuses as `inForce` does (`norm_unknown`, then `portion_unknown`); over `instrumentRows`: `turns` by the path where the version holds the portion, else by `null`; for each that holds it, each override: `turns` of the overriding portion, and both days of its event or of `startDays` of each version that may end it; calendar days alone, each once, in order.
5. test/workers/turns.cases.ts, read through against the code before its first run, with 2.6.
Its notice says who must act: norm-binding (ours, after the joint), obligations (ours), norm-answers, success-records and determinations (Port).

**Then, ours:** obligations, by its own flaw notice, on main as soon as the first is there; it doesn't wait for the joint. `over` asks on the first day, the last and the days between; the 366 days and the shortcut go; `forceBehind` takes the same days for `laterVersions`. Some 25 lines and one case.
**Then, ours:** norm-binding, once the joint is on main, as the paper's 5 has it, with one case more: a law through March, an adoption from May, and the gap between. It must not merge before determinations leaves `days` out of its pins (3b).
**Last,** Port's half, which closes the notice. Until then a false "not followed" can still be read: no step before it mends anything seen.

## For Port

**The read:** `inForceTurns(norms, ctx, { norm, path })` of `substrate/norms` gives `{ days }`: each day on which `inForce`, `versionInForce` or `overridesAt` may answer otherwise of that norm, `path` being `null` for the whole. No verdict. Hand it to `daysToAsk(span, [...leads, turns])`, ask what you ask now on each day, and take differing days as undetermined. Never keep or show a day, or how many there are.

**Before claude/ui-action merges:** `boundBy` (slice/determinations src/norms.ts) leaves `days` out: it goes into the pins of a look now, which hold no day.

**Once `substrate/norm-binding` has its part** (`BindingTurnsOn.days` then covers the force of each norm and law that leads to binding; no changed line needed for that in `daysBinding` and case-checks):
1. slice/norm-answers:
   - `stoodThen`, `stoodFor`'s `by`, `normNamed`: whether it was in force is asked on every day. One list for both questions will do; `by` then has `inForce` on each, and its comment says so.
   - `standsThen`: `overriding` only where every day gives the same list, else `null`.
   - `lawTold`: each norm that holds the law, by its own days.
   - `ruleDocuments`: `besideIt` of each norm and law by its own days, not by the rule's.
   - `normThen`: with the call's own sight; `forceOver` over all the days. `restsOnKept`: each day by itself, the days read by the whole record.
2. slice/success-records src/rests.ts: `versionRests` works out the days of its own norm and portion within the span, and `forceRests` those of the rule for its overrides. Days of the rule alone, as the paper had it, would leave out what a law of the list, or one that imposes the rule, rested on in between.
3. slice/determinations src/forces.ts: of an act of several days, each known-through record counts by itself (`knownMoved`), and `later` is asked on the days between too. A longer `datesOf` alone won't do: what is pinned goes by its place in that list.

**To look at:** `partsBroken` goes on giving a "not followed" that was noted until the rule reads as followed or as asking nothing. One noted wrongly before this mend would stay, though it reads undetermined now. If any store holds such notes, they need a way out.

**Cases:** overridden April to June, act "in 2024", both ways round; a law of the list; a law through March with an adoption from May; a kept known-through record withdrawn and entered anew; one in success-records.

## 6. Other flaws found, each for a notice of its own

1. **substrate/norms, `inForce`:** a repeal or an override of "5" says nothing of "5(a)", since paths are compared letter for letter (src/inforce.ts:90, 440), though the portions' passages show that one lies in the other. The rule reads in force: a false "not followed". Mend: a portion held whose passage covers this one counts as this one; one that lies within it, and a portion of a whole norm, leaves it undetermined. **The gravest of these.**
2. **slice/norm-answers, `stoodFor`:** where the answer names a version that doesn't count in the project, `forceOn` falls back on `versionInForce`, which is of the whole norm: a repeal of the portion alone is lost and the rule reads in force. Mend: the relations on the portion are read there too (`boundsHeld`), as no byte is left for a path in `versionInForce`.
3. **slice/norm-answers, `stoodFor`** (and obligations, `occurrencesOf`): an override by a policy that doesn't bind the office displaces the rule for it all the same (4).
4. **substrate/obligations, `occurrencesOf`:** a second version that covers some days between isn't seen (1).
5. **substrate/norms, `Override`:** no way to record that it reaches some offices alone. Arch's: a change of the record and of `nx4h7x`.
