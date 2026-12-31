# Unit 8b, the mends read (30 December 2026): claude/sm-b14-binds at fab2debf2

Read against 63c8b4161, the code around the mends included. By reading alone: nothing was run, nothing changed. Paths are under `packages/`. `slice/case-checks` isn't in the branch. The readings are a worker's, none of them Bob's words.

**1 is to be mended before this merges; 2 belongs with it (one line each). 3 to 6 are small.**

## 1. High: a rule that the mend of finding 2 leaves open still reads firmly "no" once a member declared it a benchmark

`substrate/norm-binding/src/binding.ts:283-290` (`bindsOf`), with `src/from-above.ts:128-150`; read by `slice/norm-answers/src/then.ts:108` (`isOutside`), `list.ts:360` (`bindsTold`), `ui/matter/src/rule.ts:118`, `ui/matter/src/published-form.ts:21`, `slice/success-records/src/said.ts:49`.

- `settles` keeps a record that shows nothing of another's law out of `outside`. But the same record is still among `grounds` (`cutting`), and so in `restsOn`, wherever a line leads from the office to the city. `isOutside` asks only whether the answer is `benchmark` and *any* ground is an `outside`.
- *Case.* The State's Harbour Act; the city adopted it; the Harbour Board is part of the city by a line, and recorded outside all of the city; nothing is recorded of the Board and the State. A member declares the Act a benchmark for the Board. `binds`: no way to the city is open, `outside.is` is `no`, a benchmark stands, so `benchmark` with `restsOn: [outside, benchmark]`. `bindsTold` gives `no`, and the outcome is `asked_nothing`, where it is to be `benchmark_declared`, not known. The office's page says that it is recorded as outside the rule; `againstBy` leaves the rule out; a published record says "the office is recorded as outside it". So a member's word, with a record that shows nothing of this law, makes a firm answer (against `0fxjfx` and `pb1xbd`).
- The case of the mend has no line from the Board to the town and no declaration, so it doesn't meet this.
- *Mend,* at the source, which puts right all five readers and `groundsMaking` of the case-checks patch. A benchmark names a record of outside only where it shows it:

```diff
-  if (outside.is === "yes" || benchmarks.length > 0)
-    return answered({ answer: "benchmark", restsOn: [...restsOn, ...byOutside, ...benchmarks] });
+  if (outside.is === "yes" || benchmarks.length > 0) {
+    // One that only cuts the way by which another's law would reach the office doesn't show that the law doesn't bind it.
+    const showing = new Set(outside.by.flatMap(({ basis }) => ("outside" in basis ? [basis.outside.fact] : [])));
+    const own = restsOn.filter((one) => !("outside" in one) || showing.has(one.outside.fact));
+    return answered({ answer: "benchmark", restsOn: [...own, ...byOutside, ...benchmarks] });
+  }
```

  (`outside.by` is empty where `is` is `no`.) What the answer turns on is still told by `bindingTurnsOn`, by which norm-answers and determinations go; case-checks must reach the papers by that too and not by `restsOn` alone (left.md, step 3, "making.rests"). A sentence in the contract at `BindingRead`. Test: in held-to.cases.ts, the statute of the mend asked of `port`, which has a line to the town, with a benchmark declared: `["benchmark", "benchmark"]`, and in norm-answers `benchmark_declared`.
- The mend also cures a wrong reason: the Board's own record (of the city, showing nothing) was preferred by `isOwn` over the one that does show it (say its department's, of that very Act).

## 2. Middle: the last day before a record of outside begins isn't asked, so an adoption that starts within the act's days can bind unseen

`substrate/norm-binding/src/binding.ts:415` (`withNext([first_day, last_day])`).

- Each stretch between two of `days` is asked at its first day. That is enough against a wrong "yes", since an adoption only starts. Against a wrong "no" the last day of the stretch is needed too. `turnsOf` has it for a line (its last day itself is among them); a record of outside that *begins* has only its first day and the next.
- *Case.* An act "in 2024". The Board is part of the city and of the county, and outside all of the city throughout. The county adopts the city's policy from 1 April, and the Board is outside all of the county from 1 July. Asked: 1 January (outside the city, the county not started: no), 1 and 2 July and 31 December (outside both: no). So a firm `asked_nothing`; from 1 April to 30 June it was bound.
- *Mend.* The day before too: for `first_day`, `[beside(day, -1), day]` with what `withNext` gives (export `beside`, or let `withNext` take it). With it every stretch is asked at both ends, and an adoption's start, though in none of the `days`, can hide nothing. The contract at `BindingTurnsOn.days` is to say "and the day before one begins". `n98e54kzd` doesn't name this, so it isn't covered by it.

## 3. Small: a correction of the body that an office is outside *all of* is no change

`slice/determinations/src/bodies.ts` `turnedAbove`, called at `changed.ts:248`.

- The mend of finding 5 compares who made the rule with the bodies above. It doesn't compare them with the body of a record "outside all of".
- *Case.* The office is part of City Y, whose policy binds it. A record says that it is outside all of "Port Ellery" (X). X is corrected to Y: the policy ceases to bind. X was in no line and made nothing, `bodiesBound` names the office and not X, and the record itself isn't new since the look: nothing is marked.
- *Mend.* Compare the holders with each `allOf` of the office's and the bodies above's records as well, told only where the call hears of the record. The same in 4.

## 4. Small: a correction of a body above that was taken back doesn't end a prepared case

`slice/determinations/src/reading.ts:350` (`boundSince`): `corrected` goes by `unsteadyBodies` alone, though 5072c101c put the bodies above beside it in `changed.ts`.

- *Case.* The maker of the policy (X) is corrected to the city above the office (Y), and the correction taken back, both between a case's preparing and its signing. For a while the policy bound. The answer reads as before, the lines and their mark (`upwardMark` has line and day, not the body) too, so the determination's mark is the same. Of the office itself or a body corrected to it the same move does change the mark (`4v8k5m`).
- *Mend.* Add to `corrected` the acts of `turnedAbove(state, holdersOf(state, whole, one.norm), new Set(stood.grounds.upward.lines.map(({ to }) => to)), stood.offices.act)`.

## 5. Small: reasons of several days

`slice/success-records/src/said.ts:55-57`. `making` prefers the office's own record over all the days together. Where the office's own record covers the first days and its department's the rest, only the first is given. *Mend:* choose per read, inside the `flatMap`. Nothing false is said.

## 6. Small: no case for what was mended in what is published

No case in slice/success-records or ui/matter has a `partOf`, `reliance` or `outside` yet (left.md says so). They are needed with case-checks, with the one of 1 among them, since every reader there goes by `"outside" in basis`. `goneFacts` by a body above has none either.

## To decide, not faults

- **A part of the city that made the rule.** The City Manager's office issues a policy, the city adopts it, the Board is outside all of the city. This was `benchmark` and is now `not_recorded`, though the issuer is itself part of the city. The same where the city's own ordinance has its issuer written by name alone and the city's adoption recorded. It is consistent (without the adoption both were open before), and a record that names the rule, or the issuer given as the city, settles each. Worth a clause in the cost on the owed page, which speaks of a State's law alone.
- **Two lines that meet, known to a month** ("to March 2024", "from April 2024"): an act "in 2024" is now not known, where it was firmly yes on both ends. The contract's table leaves the days between open, so this is right, not an effect to mend.

## The findings of the first reading

| | Met? |
|---|---|
| 1 | Yes for lines, and for what is known to a month, a year, "before" or "after": every bound's earliest and latest and the day after each is asked, with the paper's day; an open side asks none, and there the answer doesn't turn. An office that left and came back reads not known; so does one outside for a while. All but 2 above. An act with an open end has no days, and stays not known, as before |
| 2 | Yes without a declaration; not with one: 1 above. A State's law adopted by the city binds a part of the city that isn't outside it, as before, and a record that names the law still shows it |
| 3 | Yes. Where it binds, the last ground is the one that makes it, at every depth (`gathered` and `basisOf` both stop there); over several days each day's own. Of a benchmark see 1 |
| 4 | Left, as a flaw: below |
| 5 | Yes, for whoever hears of the line; 3 and 4 above are what is left. mends.md still says that it isn't mended |
| 6 | Yes, by the bodies above as they are now; a line withdrawn too is told by itself |
| 7 | Yes, in both, page after page |
| 8 | Yes |
| 9 | Yes (5072c101c); mends.md still says not done |

What the published reasons say now: for a rule that binds, only the ground that makes it (issued, adopted, imposed, taken in by another norm, relied on, part of a body that issued or adopted it); for one that doesn't, that the office, or a body it is part of, is recorded as outside it, or that the team holds it as a benchmark alone; for anything open, one sentence that tells no reason. True but for 1.

488d1a492 (what went is told only to whom the other fact isn't hidden): right. `by[].inForce: null` on the days between is read rightly by its one reader, `inForceSaid`; the contract says it.

## The two raised as flaws

- **n98e54kzd** (rules in force, overrides, laws of a list, at two ends): rightly left. It is older than the unit, needs days that `substrate/norms` alone knows, and the notice says fully what to do. Imposing laws are in it.
- **nz5rje4tv** (outside "since 2023"): right to leave out of this merge, but not for long. It is this unit that first gives it an effect: from the merge on, an act of March 2023 can read `not_followed`. Its file is Port B's own, and the table is cheapest to change before anybody has recorded such a line. It should be the next unit after this one, before a team records an office as outside.
