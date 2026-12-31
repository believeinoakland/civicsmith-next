# `norm-days`: the days on which it may turn whether a rule was in force

Paper for n98e54kzd, Port B #16, 30 December 2026. By reading alone, on origin/main a632f5adb and claude/ui-action e0ca36cad ("the joint"; it doesn't touch `substrate/norms`). Nothing was run.

## 1. The flaw, and the answer in short

Of an act known only to several days, slice/norm-answers asks `inForce` on the first and the last day. A rule overridden from April to June 2024 reads firmly in force "in 2024", and the outcome may be "not followed". The other way round, a rule that stood only in between reads as firmly as asking nothing.

**One new read in `substrate/norms`, `inForceTurns`: it gives days and no answer.** The upper packages ask the reads they ask now, on these days too; where two days differ, it is undetermined. So the joint does it already for whether a rule *binds* (`BindingTurnsOn.days`, `daysToAsk`).

Why not something else:
- **A read that itself answers for a span ("in force throughout"), as first thought of, would be wrong here.** norm-answers judges by what counts in the project and may go outside: it takes single overrides, versions and known-through records out of each day's answer (`forceOn`, `displacing`, `aloneCounts`, src/list.ts:260-309 of the joint). An answer for the span made beneath can't be taken apart so.
- **No new read, the days put together above:** nearly all of them can be read (`normOf`, `relationsAt`, `knownThroughOf`, `overridesAt`, `versionsOf`), but not when a version resting on two captures starts, and three packages would copy how norms reads bounds.
- **Asking on every day:** exact, and `substrate/obligations` does it (src/force.ts:86), but it gives up after 366 days, and norm-answers would ask hundreds of times for each rule.

## 2. The item

After `versionInForce` in contract.ts, 707 bytes:

```ts
/** Takes the handle, the context, a norm and a portion's path (`null` for the whole), and answers, in order, each day
 *  on which what `inForce`, `versionInForce` or `overridesAt` answers of it, or of another version of its instrument,
 *  may turn. So over a span ask on its first day and on each of these up to its last: between them none does. What
 *  gives no day the call may read adds none. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export const inForceTurns: (
  norms: Norms,
  ctx: CallContext,
  ask: { readonly norm: NormId; readonly path: PortionPath | null },
) => Outcome<readonly string[], NormUnknown | PortionUnknown> = inforce.inForceTurns;
```

A day listed is the first on which the answer may be another. It takes no span: `daysToAsk` cuts it to one, and the caller keeps one answer for all acts.

**Built** in src/inforce.ts from what stands. `turns` (:330) gives these days for a version, but wants two mends:
- It takes a path. Today it leaves out a relation that ends the portion alone (`relationEnds(…, null)`).
- It gives the day after **every** known-through record, not the latest alone. norm-answers may find that the latest doesn't count, and `versionInForce` lists them all. (`heldOver`, the search, then asks on a few days more and answers the same.)

Its end and relations are taken from `endingOf`, so that one place reads them. Then, for each version that holds the portion, each standing override the call may see: `turns` of the overriding portion, and both ends of the days of its event, or of the start of each version that may be its later revision. The loops of `overridesOn` and `revisionsOf` that find these are taken out as two helpers, so that both reads see the same.

## 3. What comes of the hard cases

| Case | Days given | What the caller then says of the act |
|---|---|---|
| Overridden 1 April to 30 June, the act "in 2024" | 1 April, and the day the event ends it | in force, overridden, in force: undetermined |
| Another version in between, or a gap | the start of each, the day after each end | two versions, or none for a while: undetermined |
| A bound known to a month or a year ("2024-05") | as a start 1 and 31 May; as an end 2 May and 1 June | undetermined on the days between, so undetermined |
| A bound open at one side | the side that is known | as `inForce` says on each day |
| No end stated, or an event with no day, put off or canceled | none | `inForce` is undetermined each day, unless something else decides |
| Known in force through a day; a codifier's copy current through one | the day after | undetermined past it, or as a later version allows |
| The act has no first or no last day | not asked | undated, so undetermined, as today (`daysGiven`) |
| The act has one day | not asked | as today |

**Sight.** It reads by the functions `inForce` reads by. So what the call may not see gives no day, exactly as if it weren't there, and a hidden norm or portion refuses as an unknown one. What went with a document gives no day either; that something went is told by `removed` in the answers of the days asked, so it isn't repeated here. Asked with the whole record's sight, days of hidden things are among them. They are then only days on which to ask, each answer being judged by what counts, and a needless day changes no answer. **The days themselves and their number are never shown** (`by`, in 6).

**An override limited to some offices or acts:** the record has no such thing. An `Override` names two portions, what ends it and a passage; `inForce` applies it to everybody. This read changes nothing in that (open point 1).

**An overriding portion that is itself overridden** counts as `inForce` counts it: by its own bounds alone (`own`). The notice asks for the days "of what displaces that one in turn"; since `inForce` doesn't turn on them, they aren't given.

**The bound.** Nothing is cut off, since a day left out would be the flaw again. For each version at most two days for its start, two for its captures, two for its end, two for each relation, one for each known-through record and one for its copy; for each override the same of the overriding portion, and two for each thing that may end it. All are read from rows of these norms, with no search. Of an act, never more days are asked than it has.

## 4. The room in the contract

99,402 of 100,000 bytes. Nine comments are shortened first, by 155 bytes, to 99,247; with the item 99,954 (counted on the file). Each shorter form was checked to stand for its old one:

1. `inForceResolver`: "answering in force as "in", not in force as "out" and undetermined as "undetermined", with the version that was" becomes "in force as "in" and not in force as "out", with the version that was" (the type shows the third).
2. `overridesAt`: "that keeps an answer of `inForce` and has to know that it may have been another for a while." becomes "that keeps an answer of `inForce`, which may have been another for a while."
3. `versionInForce`: "read alone as `binds` of `substrate/norm-binding` reads it: another version of its instrument that covers the date too leaves the answer as it is, where `inForce` is undetermined." becomes "read alone, as `binds` of `substrate/norm-binding` reads it: another version that covers the date too, by which `inForce` is undetermined, changes nothing."
4. "or refuses", which each signature says, goes from `startNorms`, `registerLayer`, `openNorms`, `relationsAt`, `writeOverride` and `judgeAdoptionDetail`.

1 to 3 save 83 bytes, 4 saves 72. 46 bytes are left: **the next item of this package needs the package split, or a real cut.**

## 5. Whether a rule binds has the same hole, in part

The joint mends `binds` for lines of offices and for records of being outside. It leaves out that `binds` also turns on whether the norm, each norm that incorporates it and each law that imposes it was in force (`versionOn`, norm-binding src/binding.ts:131): its contract says "on whose own force that rests" and gives no day. A law that imposed the rule and was out of force from April to June leaves "binds" firm.

**Mend it in `bindingTurnsOn` itself**, not above: `days` takes in `inForceTurns` (path `null`) of the norm and of each of `laws`, each day with the day before it, as `outsideTurns` does. The day before is needed: an adoption that starts in between only ever begins, and so shows at the end of its stretch. Then norm-answers and slice/case-checks (src/bound.ts:125) are right without a changed line. The comment of `BindingTurnsOn.days` adds "and by whether the norm or one of `laws` was in force", and "by neither" becomes "by none". The contract has 71,692 bytes. Some 12 lines and one case of 40; ours, on top of the joint, since `days` stands only there.

## 6. The upper half (Port's)

In slice/norm-answers, beside `daysBinding` (src/list.ts:459):

```ts
/** The days of an act on which it is asked how a rule stood. */
const force = turnsHeld(state, { norm, path: portion }); // `inForceTurns`, asked once, in src/recorded.ts
return daysToAsk(days, [...(leads.ok ? leads.value : []), ...(force.ok ? [{ days: force.value }] : [])]);
```

- `stoodThen`, `stoodFor` (src/for-above.ts:239), `normNamed` (:109), `ruleDocuments`: these days in place of the two. `onBoth` goes over all, as it does already.
- `standsThen`: `overriding` only where every day gives the same list, else `null`. `lawTold`: each law held, by its own `inForceTurns`.
- `stoodFor`'s `by` then has `inForce` on every day, and its contract comment says so. It has an entry for each day asked, so success-records goes on making of it each reason once, and never a number of days.
- `normThen` (src/then.ts:176): asked with the call's own sight; `forceOver` over all days.
- **`restsOnKept` (src/then.ts:225) must look at each day's answer for the whole record, not at the one for the span.** An override read in a text kept inside the team, on days between, leaves the span undetermined, with no `overriddenBy` in the reason. The assistant doesn't see that override and would be told "in force" with nothing withheld.

**slice/determinations src/forces.ts:34 can stay as it is**, against what mid.md says. It keeps no answer: that comes from norm-answers. It keeps what may move one, and events and overrides are kept there whatever the day. Only two things go by the two days: known-through records and later versions of a codifier's copy. Both reach from the start up to a day, or from a day on: what they change only in between leaves the last day undetermined or different, so the span is undetermined before and after. **The reader should attack this.**

**slice/success-records src/rests.ts:75, which nobody has named, does need it:** `daysOf` gives the two days by which it finds what an answer rests on. An override that stood only in between is left out there (`own` not in force, or ended), and so is its document, though the answer turned on it. `daysOf` takes `inForceTurns` of the norm and portion; some 15 lines.

## 7. Who else asks

- `substrate/obligations` src/force.ts:52 asks every day between, but for a whole text in the same version at both ends takes it that nothing changed. Another version that covers some days between makes `inForce` undetermined there: a small hole of the same kind. With `inForceTurns` the loop, its 366 days and that shortcut go. Ours, by a flaw notice of its own, once this is on main.
- `substrate/analysis` asks on the last day of a calculation's period, a choice of its own. `substrate/law`, slice/following and counsel-packets ask of one day. The calendar's `inForceResolver` answers undetermined for several days.

## 8. Tests, not run

A new file, `test/workers/turns.cases.ts` in substrate/norms, one line in workers.test.ts, about 140 lines:
1. **Nothing turns between two days given.** One portion with a relation that ends it alone, a second version known to a month, an override until an event, one until a revision, two known-through records. Every day of 14 months is asked by all three reads, and an answer that differs from the day before stands on a day of the list. This would have found both mends of `turns`.
2. The exact days for a bound known to a year, one open at a side, and an event put off (none).
3. Sight: an override by a policy captured from hidden material gives Ann its days and Bob none; an unknown norm and portion refuse.

Port: a rule overridden from April to June and an act "in 2024", both ways round; a law of the list; the assistant and the kept override; one in success-records.

## 9. Size and order

- substrate/norms: some 45 lines in src/inforce.ts (15 moved), 12 in the contract, 1 in CLAUDE.md, 140 of tests. On main now, by itself. No code or new type for edge/words. It changes no answer, and nobody uses it yet.
- substrate/norm-binding (5): some 55, after the joint. Port: some 75 of code and 170 of tests, after both. The notice closes with Port's.
- Any answer becomes less firm, never firmer.

## 10. Open points

1. For Arch: an override that by its words reaches some offices alone can't be recorded so, and the rule then reads as asking nothing of the others too. Another flaw than this one; to be raised.
2. For Port: its word on the form of `inForceTurns`, and on success-records.
3. The contract of `substrate/norms` is full.
