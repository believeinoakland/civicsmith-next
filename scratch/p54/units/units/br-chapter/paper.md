# Item 1277 on paper: only the part that was taken in binds

30 December 2026, a worker of Port #37. Read in /home/user/br-chapter at 8195d42eb5; nothing run but `portionRelation` on nine pairs of paths. A session's readings, none of Bob's words. NB = `substrate/norm-binding`.

## 1. What is wrong, followed to where an outcome is said

`incorporating` (NB `src/binding.ts`) asks `to.norm` and never `to.path`; `incorporate` writes `to.path: null` always; an imposition and an adoption have no field for it; `binds` isn't told what portion is judged. So "binds" is answered for every clause.

| Where "binds" becomes an outcome | Portion known? |
|---|---|
| `slice/norm-answers` `stoodThen` (what every list goes by, and through it `determinations`, `case-judging`, `success-records`, `ui/matter`) | yes, `pair.portion` |
| the same, `displacing`: does an overriding norm bind | yes, `by.path` |
| the same, `then.ts` (`normThen`, `answered`): what is shown | yes, but asked of the whole on purpose |
| `slice/case-checks` `bindingStated`, `boundOver`: a leg against a standard | yes, `one.target.portion`; only `.norm` is handed on |
| `substrate/obligations` `obligorBinding` | yes, `source.path` |
| the same, `displaced.ts` `boundBy` | no: `InForceAsk.without` gives the overriding norm alone |
| `substrate/analysis` `targetReading`: says "not met" | a path is given, but nothing checks that the target stands in it |
| `substrate/standards` `editionAtOf` | asks `binds` only for refusals and removals |
| the look `norm_binds_at` | no |

`determinations`, `case-judging`, `success-records`, `app/plane` and `ui/matter` never call `binds` themselves, so their source doesn't change.

**Must imposition and adoption learn a part? Yes, both.** "Officers shall follow chapter 3 of the standard" is recorded as an imposition, "the council adopts chapter 3" as an adoption. Each goes through `groundsOf` as a firm ground, and an adoption through `holdersOf` for every department. Mending `incorporate` alone leaves the same false sentence by two other doors. Issue and reliance stay whole: `eznhp2` holds an office to the policy it relied on, and 1277 names neither.

## 2. The rule

A record says one of three things: the whole; one part, by its path; or a part, not told which. **It is never the whole by silence.** `binds` is asked with the portion judged, or `null` for the whole.

| Recorded | Asked: a portion P | Asked: the whole |
|---|---|---|
| whole | as today | as today |
| part T; P is `same` or `within` T | as today | undetermined |
| part T; P is `apart` from T | this record says nothing of P | undetermined |
| part T; P is `around` T, or `unsettled` | undetermined | undetermined |
| a part, not told which | undetermined | undetermined |

Where another record takes in the whole, or that very part, the answer is firm by it, as now.

Two traps:

- `portionRelation(one, other)` says what the **second** is to the first: call it `(T, P, isLaw)`.
- Its contract warns that "(a)" of one section and "(a)(1)" of another read as `within`. That alone could still make a false firm answer, so a T that begins with "(" counts as `within` never, only as `same`.

## 3. The changed types

**NB contract:**
```ts
/** How much of a norm a law imposes, or a body adopted. A path of `null`: a part, and not told which. */
export type PartTaken =
  | { readonly whole: true }
  | { readonly whole: false; readonly path: PortionPath | null };
```
- `Imposition` and `Adoption` gain `takes: PartTaken`. `recordImposition` and `recordAdoption` gain `takes: unknown`, required; `recordAdoption` gains the code `PortionUnknown`. A named path must be held in the norm and seen, as `by.path` is.
- `binds`, `bindsWithout`: the ask gains `path: PortionPath | null`, **required**, so that the compiler finds each caller. It need not be held, and refuses nothing new.
- `BindingUndetermined` gains `portion_undetermined` (`part_undetermined` is taken: it is about a body's parts).
- `EditionsReader` becomes `{ areEditions, takesWhole }`, the second `(relation: Relation) => boolean`, in the one slot there is. Unfilled, no relation is said to take in the whole.
- An acceptance's `declaration` carries `takes` for a proposed adoption or imposition. The proposal's own shape doesn't change.

**NB storage:** one column `takes` (JSON) on ADOPTION and on IMPOSITION, by a migration step 2, as `substrate/calendar` does. A row without it reads "a part, not told which".

**standards:** `incorporate` gains `takes: unknown` and writes `to.path` with the detail `{ edition, whole }`. `judgeIncorporation` refuses a detail without a boolean `whole` (`detail_malformed`), so an AI's proposal can't pass over it either. The validator isn't shown `to.path`, and `substrate/norms` has no room for that; so the reader rules: **a named `to.path` governs whatever `whole` says.** `whole` speaks only where the path is `null`.

`substrate/norms` isn't opened: `writeRelation` already takes and checks `to.path`.

## 4. The code in NB

1. A new `src/taken.ts`: `reaches(takes, path, isLaw): Says`, the table above, giving `holds`, `not_known` or `gone`.
2. `Ask` (and `AskedOf`) carries `path`. In `groundsOf`, and in `holdersOf` of `from-above.ts`, each adoption and imposition asks `reaches`: `gone` drops the row; `not_known` makes it unsure, with `portion_undetermined` unless it is unsure already for another reason.
3. `incorporating` stays as it is, since `bindingTurnsOn`, `bodiesBound` and the feed need every relation. `gathered` drops those `gone` for the portion asked, and joins the rest with what the section says: the worse of the two counts.
4. The norm that takes in is itself asked at the portion that does it: the one portion of `provisionsOf(takesIn(relation))`, or `null` where there are several or none. Else a county code of which a city adopted chapter 8 alone would carry what its chapter 9 takes in. So `leads` is keyed by norm **and** path. `named` in `basisOf` stays by norm, and `bindingRemoved` gets each norm once.
5. In the last round of `workedOut` a doubt that comes from the portion says `portion_undetermined`, not `adoption_undetermined`.

`bindingTurnsOn` needs no path: it may list more than decides, and nothing here turns on a day.

## 5. Each caller, and what it passes

| Caller | Passes |
|---|---|
| norm-answers `boundOn` (from `stoodThen`, and `for-above`) | `pair.portion` |
| norm-answers `displacing` | `by.path` |
| norm-answers `boundHeld` | the path, **also in its `named("binds", …)` key**, or one portion's answer is given for another |
| norm-answers `normThen` | `portion`; `answered` takes `binds` from the portion's answer, and from the whole's only where the portion is refused. Its comment "turns on no portion" goes |
| case-checks `bindingStated`, `boundOver` | `one.target.portion`, in `Ask` |
| obligations `obligorBinding` | `s.path` |
| obligations `displaced` | `null`: a doubtful override then leaves the duty undetermined, never firmly displaced |
| analysis, both calls | `null` (reading D) |
| standards `editionAtOf`; `bindsAt` | `null` |

## 6. What the pages ask and show

`ui/subjects`, three forms (adopted; imposed; related, for a standard) and the taking up of a proposed adoption or imposition (`leavesOpen` becomes true for an imposition). One question, nothing chosen beforehand, required:

> **How much of it does the law take in?** ("How much of it was adopted?")
> - The whole of it, with nothing left out or changed
> - One part of it → a list of the parts held; "Record each part by itself."
> - A part of it, and it can't be said which here

The second choice stands only where the rule has parts held. **No page can hold a part yet (`n2455b02g`), so on the pages alone a law that takes in a chapter reads undetermined until that is built.** That is safe.

`whomItBinds` shows, beside each adoption, imposition and taking in, the part, or "a part of it; which part isn't recorded". `screen.standard.taken-in-binds` ("has to follow this too") is said of the whole alone, and of a part "has to follow that part". A proposed relation shows the same, since a member accepts just that.

The code's words: "because it isn't recorded whether this part of the rule was taken in".

## 7. Packages and sizes

| Package | Source | Contract today |
|---|---|---|
| substrate/norm-binding | about 150 lines | 77,470 bytes |
| substrate/standards | 30 | 17,261 |
| slice/norm-answers | 25 | 76,142, unchanged |
| slice/case-checks | 10 | 72,924, unchanged |
| substrate/obligations, substrate/analysis | 2 each | 98,903 and 98,185, unchanged |
| ui/subjects, edge/words | 120, 20 | |

Tests alone, or a tool: `determinations`, `success-records`, `breach-effects`, `counsel-packets`, `substrate/law`, `tools/world-determinations`.

**Older cases:** none expects another answer once its record says the whole. What changes is what they give:

- every `recordAdoption` and `recordImposition` gains `takes: { whole: true }` (about 30 files, most through a helper);
- NB's test layer of standards writes a detail without `whole`: `test/workers/support.ts` fills the slot with `takesWhole: () => true`, and `ends.cases.ts` its own reader likewise;
- `incorporate.cases.ts` expects the detail `{ edition }`: now with `whole`;
- exact lists of an adoption's or an imposition's fields (`facts.cases.ts`), and `subjects.test.ts` ("taken in"): the new field.

## 8. New cases, each package's in a file of its own

NB, `part-taken.cases.ts`:
1. Each row of the table in 2, once by an incorporation, an imposition and an adoption; the adoption also for a department.
2. Part 3 by one law and the whole by another: firm for 5. Parts 3 and 5 by two records: firm for both, `not_recorded` for 6.
3. "(a)" taken, "(a)(1)" asked: undetermined.
4. Chapter 8 of a code adopted; its 9.1 takes the standard in whole: doesn't bind the city by that. Its 8.1 does: binds.
5. Part 3 taken by a section since repealed: nothing by it. By one that was amended: undetermined for 3, nothing for 5.
6. A row without `takes`; an unfilled slot: undetermined.
7. A path not held: `portion_unknown`. `takes` missing: `arguments_malformed`.
8. A proposed imposition accepted without `takes`: refused.

standards: detail without `whole`, refused, also when proposed; a named path with `whole: true` reads as the part.
norm-answers, `part-taken.cases.ts`: the notice's own case, **a law takes in 3, an act breaks 5: never "not followed"**; the same act by 3: "not followed"; both portions asked in one call (the key). An overriding norm bound by another part alone displaces nothing firmly.
case-checks: a leg on 5 where 3 is taken in: undetermined.
ui/subjects: nothing is sent until the question is answered; what each choice sends.

## 9. Readings where two were possible

- **A. Silence isn't the whole** (the notice: "none named: the whole, as now"; the ruling: undetermined). The ruling governs. *Cost:* one question more on three forms, and the edit of about 30 test files.
- **B. One part in one record.** A law that takes in chapters 3 and 5 is recorded twice. *Cost:* a second act; a list would open `substrate/norms`.
- **C. In a standard, 3.2 isn't known to lie in 3, nor in "Chapter 3"** (item 1266, reading 4; I ran it: `unsettled`). *Cost:* many standards number so, and there only 3 itself, or 3(a), is firm. The member records 3.2.
- **D. Analysis asks the whole.** The figure comes from the policy's target whatever path the member names, so the path could make "not met" firm by a chapter that the target isn't in. *Cost:* a target of a policy adopted in part reads undetermined.
- **E. "Apart" reads `not_recorded`,** and the answer doesn't name the law that took in another part. *Cost:* the member sees why only on the rule's page. Named, it would count in `case-checks` as something that binds on another day.
- **F. An act judged by the whole standard** reads undetermined where a part was taken in, though the act may fall in that part. *Cost:* the member names the portion.
- **G. Facts recorded before the column** read undetermined, not whole. *Cost:* each is recorded again; no team has an installation yet.

## 10. Not built, since a false "not followed" is impossible without it

- A form that holds a part of a rule (`n2455b02g`).
- A part of a policy that an office relied on, or that it is outside of.
- A portion in `norm_binds_at`: the assistant is told undetermined.
- `edition_in_force`: it still names an edition that was adopted in part. No outcome goes by it.
- Which clause a local amendment of an adopted standard changes: an adoption can hold `localAmendments`, which `binds` doesn't read. The pages send none, and the form's first choice says "nothing left out or changed", so such an adoption is recorded as a part. By another route one could still say the whole and name amendments; that is older, another cause, and for the reader to say whether it needs a notice of its own.
- Whether an office's duty (not a person's) rests on a norm that binds it: never asked today (`nk11dd1v5`, after the walk).

## 11. Order, and canon

It stands on `br-ends`: take in that worktree's mends first, since its reader may still change `binding.ts`, `from-above.ts` and `provisions.ts`. NB and standards first, then the callers, then the pages; one landing.

For Arch, to `m2h4y2`: "Where only a part of a norm was adopted, imposed or taken in, that part binds, with what lies within it. Where the record doesn't tell which part, or whether the one asked about lies in it, that is undetermined." To `qbpx3e`: an incorporation says whether it is of the whole. `portion_undetermined` belongs to `ajxk3v`.
