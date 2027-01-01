# Unit 8b, second reading (29 December 2026): claude/sm-b14-binds at 63c8b4161

Read against its merge base 3b9e99f2f. Nothing was run and nothing changed: every finding is from reading alone. Paths are under `packages/`. `slice/case-checks` isn't in the branch. Readings are a worker's, none of them Bob's words.

**Sound but for 1, 2 and 3, which should be mended before it merges.** Each states something firmly that the evidence leaves open. 4 to 9 are small.

## 1. High: an act known only to a month or a year is judged at its first and last day alone, and now an office may be bound on both and not between

`slice/norm-answers/src/list.ts`, `stoodThen` (`binds: on.map(...)`), `standsThen`; `src/for-above.ts` `stoodFor` (`on`); the same as it is shown, `src/then.ts:99` `bindsOnBoth` and `normThen`; the rule in `contract.ts:139`.

- *Case A.* The city's policy; the Works Desk was the city's until 29 February 2024 and again from 1 October (two lines). The papers say only that the act was in 2024. On 1 January and 31 December it `binds`, so the outcome is `not_followed`. In June it didn't bind. The same where the office is recorded as outside from March to June.
- *Case B, the other way.* Outside at both ends and bound in between: `no` on both, so `asked_nothing`, stated as firmly.
- Two ends were enough for an adoption, which starts and doesn't stop. They aren't for lines with an end or for records of an office as outside with days, which this unit makes count.
- *Mend.* Ask on every day on which the answer may turn, and take `onBoth` over all. These are, within the act's days, of each line in `BindingTurnsOn.lines` each day that its first or last may be and its paper's own day, and of each fact `outside` its first and last day; and the day after each. `substrate/norm-binding` alone knows them (`part-on.ts` `boundOf`), so it gives them, as `BindingTurnsOn.days: readonly string[]`:

```ts
/** The days of an act on which whether the norm binds may turn: its first and last, and between them each that is told. */
const daysOver = ({ first, last }: Days, leads: readonly BindingTurnsOn[]): readonly string[] =>
  [...new Set([first, last, ...leads.flatMap(({ days }) => days).filter((day) => first < day && day < last)])].sort();
```

  `stoodThen` uses it for `binds`, `stoodFor` for `by[].binds`, and `normThen` for `binds`. `slice/case-checks`, whose contract is to ask "on the days of the acts" (left.md), needs the same. Case A and B are the tests; there is none of an act with a span here. (Overrides that begin and end within the span have the same fault, from before this unit: `list.ts` `displacedOn`.)

## 2. High: "outside all of the city's rules" is taken to show that another government's law doesn't bind the office

`substrate/norm-binding/src/from-above.ts`, end of `fromAbove` (`shown`), with `outsideOn`; read as a firm no at `slice/norm-answers/src/list.ts` `bindsTold`.

- *Case.* A State's statute, its issuer written by name or as the State. The city passed a resolution that adopts it. The Harbour Board is recorded outside all of the city. Nothing is recorded of the Board and the State. `outsideOn` takes the record since the city is among the holders; no way leads to the State, so nothing is unsure; the answer is `benchmark` by `outside`, and the outcome `asked_nothing`. Without the city's resolution the same record gives `undetermined`, `not_recorded`. So that the city adopted a State's law is made to show that the law asked nothing of the Board. The same for a county's policy that the city adopted.
- *Against it:* `jkdhqp` ("only where the record shows that it doesn't bind"), `pb1xbd` (of any other law it is undetermined), and `3va9ag`, which speaks of "a law of that body". A record that names that very norm does show it, and stays as it is; so does one of a standard, which binds nobody by its issue.
- *Mend,* in `fromAbove`, with a sentence in the contract's rule "outside":

```diff
-  const [shown, perhaps] = [those("yes"), those("not_known")];
+  // That an office is outside all of a body says nothing of a law or a policy that another issued and that body adopted.
+  const issuer = "entity" in norm.issuer ? asked.readAs(norm.issuer.entity) : null;
+  const settles = ({ of }: Outside): boolean => of === null || !isCarried(norm) || of === issuer;
+  const [shown, perhaps] = [those("yes").filter(settles), those("not_known").filter(settles)];
```

  The record still cuts the ways through the office (`waysOf`), so the city's adoption doesn't bind it; the answer is then `not_recorded`. `bindingTurnsOn` needn't change. No test has a law or policy that somebody else issued and the city adopted.
- *To decide, not a fault:* a standard adopted by the city and by the county, the office outside the city's, and whether it is part of the county not recorded, still reads "not binding on". To leave that open too would undo most such records.

## 3. Middle: a published record gives as reasons things that don't hold

`slice/success-records/src/said.ts`, `bindsBecause`, by `ruling.ts:87`.

- `restsOn` lists every ground looked at up to the one by which the norm binds, those that didn't hold or can't be told among them (`binding.ts` `gathered`, `basisOf`). `bindsBecause` words all of them.
- *Case.* The city issued the policy; whether the office was part of it that day can't be told. The county adopted it, and the office was shown to be part of the county. It binds, and the text says "the office is part of a body that issued it; the office is part of a body that adopted it". The first isn't shown. The same with "the office relied on it to justify a decision of its own" where that decision was canceled and it binds by a line; and, from before this unit, with an adoption that starts later.
- *Mend.* The ground by which it binds is always the last, at every depth (`gathered` stops at it; `basisOf` breaks at it):

```diff
   const words = answer === "binds" ? basisSaid : notSaid;
-  const said = new Set(all.flatMap(({ restsOn }) => restsOn.flatMap((one) => words(one as BindingBasis) ?? [])));
+  // Where it binds, the last named is what makes it: those before it were looked at first, and may not hold.
+  const named = all.flatMap(({ restsOn }) => (answer === "binds" ? restsOn.slice(-1) : restsOn));
+  const said = new Set(named.flatMap((one) => words(one as BindingBasis) ?? []));
```

- Of a benchmark, `notSaid` may name a second record that cuts a way through an office which the body is only perhaps a part of ("the office is part of another that is recorded as outside it"). Where one has no lines, say that one alone.
- `basisWords` of `slice/case-checks`, still to be written, needs the same; left.md only says to leave out `outside`.
- No case of `slice/success-records` or `ui/matter` has a `partOf`, `reliance` or `outside`: the new words, `isAnotherDays`, the "outside" line of `rule.ts` and `againstBy` of `published-form.ts` could be wrong and every test would pass. One case in each once `slice/case-checks` compiles.

## 4. Middle, to decide: a record outside "since 2023" holds the office to the rule for all of 2023

`substrate/norm-binding/contract.ts:517` (`Outside.from`, `to`), `src/from-above.ts` `outsideOn`. From unit 7, but it had no effect until now.

- By the contract a year is written down as "the first day of all that it surely holds: its last for `from`". A charter says that the Board stands apart "since 2023": `from` is 2023-12-31. An act of March 2023 then `binds`, and may read `not_followed`, though the paper leaves it open. `ajxk3v`, and the owed page on lines ("any day that it may be is taken against"), would have it undetermined.
- It also asks a member to do the reckoning by hand, and which day they write decides the outcome.
- *Mend.* Take the bound as a day, a month or a year, as an adoption's start is; between what may be and what surely is, `outsideOn` gives the record as not known (`part_undetermined`, or a reason of its own). This changes a contract, a table and a form, so it is Port B's to place. Until then the owed page should name it as a cost.

## 5. Small: that a body above was corrected isn't marked as a change

`slice/determinations/src/bodies.ts` `unsteadyBodies`, `src/changed.ts` `linesMoved`.

- *Case.* The policy was issued by "Port Ellery" (X); the office's line leads to "City of Port Ellery" (Y). X is corrected to Y. The policy comes to bind the office, but nothing marks the norm `changed`: `unsteadyBodies` compares each body with the office alone, and `linesMoved` leaves the line out, since it was pinned at the look (`all.has(line)`). The contract says that `changed` covers "what the office is part of too", and `changed.ts` itself that how an office is read is nobody's secret.
- *Mend.* `unsteadyBodies` also compares each body of the norm with each body above, those pinned (`grounds.upward.lines[].to`) and those now, and a turn is told only where the call hears of a way there (`heard.has`). Case: the one above.

## 6. Small: an adoption by a body above that went with an event's only paper is never told as gone

`slice/determinations/src/gone.ts:23`: `bindingTurnsOn(…, isOurs, [])`, and `feed.of(norms, isOurs)`. `goneFacts` is there for what the feed tells late or never, such as an adoption whose event was dated by a paper since expunged. It looks at the office's own facts alone, though those of a body above now bear as much. *Mend:* give it the bodies above (`aboveOf` by the whole record, with those pinned), and add `feed.entries(new Set(norms.map(carried)), isAbove)` to what it goes through.

## 7. Small: two packages look at the first 1,000 lines only, and `binds` at all

`slice/norm-answers/src/recorded.ts:88-100`, `slice/determinations/src/above.ts:23-36`. Both ask one page and pass over `more`. `app/plane` (`partsOf`, compose.ts:1617) goes on to the end. The pages run oldest first, so the newest line is what is lost: `binds` says yes by it, while the list isn't found (`no_list`, no outcome), its paper isn't among `partOf`, and no change of it is marked. No wrong outcome is stated by it, since `uncounted` goes by `BindingTurnsOn.lines`. *Mend:* the same loop in both, as `slice/action/src/addressees.ts:201` has it. Those of `linesConcerning` that refuse are passed over in silence too (`read.ok ? … : []`); they can't be refused here, so `must` says it better.

## 8. Small: three texts

- `edge/words` `substrate-norm-binding.ts` `part_undetermined`: "whether this office was part of the body it comes from". The code is also given where that is known, and what isn't is whether a division is part of an office that is *outside* (`held-to.cases.ts`, `L2`). Better: "because the record doesn't show which bodies this office was part of on that day".
- `screens.ts` `screen.person.outside-says`: "doesn't bind this office" has no exception. Add, as `screen.standard.apart-says` does, "unless it took it on itself".
- `slice/norm-answers/contract.ts:139-141` promises that two days are enough; it changes with 1.

## 9. A test that says less than it seems

`slice/determinations/test/workers/standing.cases.ts`, "that a line to the city…": the hidden line is checked against bo only while the open line stands. No case has a line that bo can't see and which alone makes the policy bind; that is where a leak through `linesMoved` would show. One more step there, no new case.

## Looked at, nothing found

- **Sight.** The three commits. 63c8b4161 is right: the ground of a record outside all of a body names the adoption that ties it, both must be heard of, and the issuer needs none, since who sees the norm sees that. `openTo`, `heardOf` and `opened` judge the pins by what the call hears of now; a line it may newly see is no news; a line withdrawn is told only by `lineSeenBy`. `uncounted` takes a fact, a line, a law, a norm and an event each by its own papers, an imposition's too, which was passed over before.
- **A member's word.** A declared benchmark still settles nothing (`benchmark_declared`). `reason` goes into no outcome and no published text. The new sentences are all fixed. A record of an office as outside and a reliance need a passage; that a member judges what it shows is `3va9ag` and `eznhp2`.
- **Corrected offices.** `eitherOf`, `readAs` and `isOffice` are used throughout `binds`, `bindingTurnsOn` and the feeds; only 5 is left.
- 9c4ab32fd and c2a284b0c: right.
- `boundSince` counts any record outside all of a body of the office or one above, whatever the rule: a prepared case may end too often, never too seldom.
