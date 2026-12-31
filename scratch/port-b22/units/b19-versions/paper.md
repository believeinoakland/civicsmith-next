# `npn2recxk`: a later version, a correction or an override that only a hidden paper holds still makes a law "not known"

Paper for Port B #19, 31 December 2026, on `claude/sm-b19-versions` (on `claude/sm-b18-joint`). Read in the code; no test was run, no code changed. Paths under `packages/`. It stands on half B (`nb0k0387x`) as `b18-votes/paper-read.md` has it, called **B** here. Item 1304 has no page under `docs/harvest/rulings/` yet: I had the notice `nc0vjnr8f`, `docs/harvest/HANDOFF.md:78` and B2 of that reading.
**L**: a law that imposes a standard on an office. **Q**: a project that may not see a paper; **P**: the one that may. Each case is of the act's day.

**In short.** One change with B, landing after 1304, and nothing before it. `uncounted` reaches versions, corrections and overrides; one new read of norms (`versionsBeside`), one of norm-binding (`mayEndBy`) that names all that B and this notice need, in place of B's field `ends`. It makes firmer what was "not known", and in three kinds of case (rows 5, 6, 14) less firm what today rests on a hidden paper.

## 1. By the code
`substrate/norms/src/inforce.ts`; the whole record's sight; `uncounted` = what the asker leaves out.
| Step | How a hidden paper comes in |
|---|---|
| `revisionsOf:673` | each version of the key, and the successor, by `revisionRows:659`; `ended` by `startDays` and `laterThan:644`. `uncounted` reaches only `enactmentTakenBack` |
| `correctionsOf:450` | walks `successorOf`, one step after another, hidden ones among them |
| `endedAt:492` | "not_known" by any revision not in `among` that may have begun (`:502`), and by any override that may stand (`:511`) |
| `endedOf:517` | "not_known" where a correction's own answer differs |
| `overridesOn:713` | every standing override; `by`'s own bounds; until its event's day, or a revision of `by` |
| `boundedAt:350` | beyond a codifier's current-through date a later version **makes it in force** (`laterVersions:318`) |
| `saysBy` (`norm-binding/src/provisions.ts:66`) | in force and "not_known" gives "not_known"; so the binding is undetermined |
| `versionOn` (`slice/norm-answers/src/list.ts:472`) | sound for the rule itself: `aloneOn` and `standingOver` count by the project's papers, `amongHere` drops a hidden version. So the leak is in what a *law or act* says (`saysHere:602`, first lines: "not_known" is taken as it is) |

**Callers, and what each does with "not known".** Two slices alone meet the mend, both Port's.
| Caller | With something left out? | Does |
|---|---|---|
| `norm-binding/src/provisions.ts:88` (`forceOn`, for `binds`, `bindsWithout`) | yes, its `without` | `undetermined`, `in_force_undetermined` or `adoption_undetermined` |
| `norm-answers/src/recorded.ts:74, 84, 90, 95` (`inForce`, `versionInForce`, `endOn`, `overridesAt`) | yes, `uncountedOf` | `aloneOn`, `saysHere`, `isTold`, `standingOver`, `endHere` (`endOn` has no other caller) |
| `norm-answers/src/recorded.ts:120` (`bindsWithout`, in `boundOn:633`) | yes | the outcome is undetermined |
| `case-checks/src/bound.ts:142` (`bindsWithout`) | yes, `restingElse` | the leg says "undetermined" |
| `norm-answers/src/then.ts:175, 236`; `case-checks/src/ended.ts:55`; `success-records/src/rests.ts:141, 265`; `determinations/src/forces.ts:115`; `counsel-packets/src/stood.ts:45`; `following/src/policy-reads.ts:101, 123, 126`; `law/src/provision.ts:49, 81`; `analysis/src/compute.ts:279, 660`, `stated.ts:129`; `obligations/src/force.ts:197, 300, 425`, `rule-stands.ts:37`, `displaced.ts:50`, `ended.ts:122` | **no** | read by the call's sight, or list papers by the whole record's; nothing of theirs changes |

## 2. The mend
### 2.1 `substrate/norms`: `uncounted` reaches these too (about 25 lines, with B's removal of `ofEnds`)
1. `revisionsOf`, `laterVersions` and the rows of `inForceOf` (never the norm asked of) pass over a version that `uncounted` names. The last is for one meaning everywhere; `norm-answers` doesn't need it, so the reader may strike it.
2. `startDays` takes `asked`: a start by an event, or stated or captured in a document, that is `uncounted` gives no day. So a version whose text counts and whose day doesn't may have begun on any day: never "it hadn't".
3. `overridesSeen`: passed over where `uncounted` names the overriding norm **or the override itself** (it cites a letter of its own; the notice names the norm alone). In `overridesOn` an `until` event that is `uncounted` gives no day.
4. `correctionsOf` **steps over** one that is left out: the next after it is asked where it counts and shares the norm's key. Without a common key only the hidden one links them, so it is as none. Cutting the chain there, as a member's own sight does today, would hide a visible correction and make the answer falsely firm.
5. `supersededBy` stops at one that is left out: that an unstated start is the earlier is then not known.

`InForceAsk`: "`uncounted` counts for nothing: of what took a vote back, as `isTakenBack` says; and of the version's own end, each relation is as not recorded, each event gives no day, so what goes by it may have come on any, and the document of a stated end is as none; of a later version, a correction or an override, by its norm's id or its own, as not recorded, and of what gives its day alike."
One item more, since no read gives the versions to a call that can't wait (`versionsOf` and `normsIn` are ops; `norm-answers`' `versionsHere:482` asks `inForce` on every turning day for want of it):
```ts
/** Answers the other versions of a norm that the call sees: those of its instrument, and each that supersedes it or that
 *  it supersedes, step after step, oldest declared first; none that only one it may not see leads to. */
// canon:3nfd2b — Norms that share an instrument key are its versions
export const versionsBeside: (norms: Norms, ctx: CallContext, norm: NormId) => Outcome<readonly NormId[], NormUnknown> =
  reads.versionsBeside;
```
Overrides need none: `overridesAt` with `path: null` gives every standing one on any day, with its letter, its norm and `until`.

### 2.2 `substrate/norm-binding`: `mayEndBy`, and not a field of `BindingTurnsOn`
```ts
/** Something by which a norm may have ended, moved or given way, by the id that `uncounted` of `InForceAsk` and
 *  `without` of `bindsWithout` take; and the documents that show it, every one of which has to count for it to count:
 *  `null` for an event, whose own are `substrate/time`'s to tell. */
export type MayEnd = { readonly id: Id<string>; readonly documents: readonly Id<string>[] | null };
/** Takes norms, and answers at once all of these for them, each once: of each norm and of what supersedes it, step after
 *  step, every relation that ends, changes or moves it, with the documents of the norm that does; its stated end; every
 *  override, and the norm that overrides, with what ends that one; and every other version of the norm and of one that
 *  overrides it. Of each, the event or the document that gives its day stands by itself. Asked with the whole record's
 *  sight, for whoever leaves out what doesn't count: never kept, shown or counted. */
export const mayEndBy: (bindings: NormBindings, ctx: CallContext, norms: readonly NormId[]) => readonly MayEnd[];
```
- **Why beside `BindingTurnsOn`, against the notice's words and B6.** The two slices that leave something out ask it; its six other callers (`determinations` three times, `success-records`, `norm-answers/src/then.ts`, `obligations`) would pay for a list they throw away. No pin of `determinations` changes shape (`src/norms.ts`, `Lead`, stays: one of Port's packages less), and no old case that compares the whole answer turns untrue (`binding.cases.ts:657`, `held-to.cases.ts:173`). `norm-answers` works norm by norm (`uncountedOf`), which a list per lead doesn't serve. *Tradeoff:* whoever leaves things out has two reads to ask; the comment of `BindingTurnsOn` points to the second.
- **Whom it answers:** packages alone, with the whole record's sight, as `bindingTurnsOn`. A caller that names one id too many does no harm only where that thing doesn't count, so callers filter by documents and by nothing else.
- **Asked for:** the lead's norm, each of `laws` and the norm of each of `provisions`. By meaning its home is norms, which has no room (section 5).

**A trap: `without` would come to mean two things.** `boundOn` puts into it laws that *count* but stood otherwise (`doubted`), and norms that count but whose taking-in doesn't (`isLeft`). Were such a law also L's later version or override, L would pass over it and read firm, though Q's own papers show it. So `bindsWithout` gets a last argument, `silent?: ReadonlySet<string>`: norms that say nothing themselves but still count for how others stood. `forceOn` tests both sets; `versionInForce` gets `without` alone. About 6 lines; `boundOn` hands `doubted` and `isLeft` there.

### 2.3 Bounds and cost
- Depth is fixed: a norm, its successors, their overrides, those norms' versions. Overrides of an overriding norm are never asked, as `boundedAt` doesn't. Each norm is read once a call (a set, which also ends a loop).
- **Nothing is cut at a number:** a list cut short would leave a hidden version counted, which is the leak itself. `revisionsOf` and `inForceTurns` walk the same versions today.
- For a law with *k* other versions and *o* overrides, whose norms have *r* versions each: a relations read, an overrides read and two version queries for the norm and each successor, then two reads (`normOf`, `normDocuments`) for each of *k + o(1 + r)* norms. A law with none of these: about six reads. By eye that is less than `inForceTurns` of the same law, which reads each version's relations, records and events; not measured.
- A case with *N* norms of *F* laws: once per leg in `bound.ts`, not per day; in `norm-answers` once per norm and call (`onceHeld`), not per project or day. More distinct `uncounted` sets don't arise: one per project and norm, as now.

## 3. The table
Q's papers show L in force, its end not stated, unless said. "Leg": `bound.ts`. "Outcome": `boundOn`. NK: not known. *Firmer* rows need the sentence of 1304 in a case: a conflict with a record not shown.
| Only P's paper holds | Q today | Q after | Whole sight | A case then says of the government |
|---|---|---|---|---|
| 1 a repeal of L, past (B) | leg NK; outcome "not recorded" | **binds** | L is gone | *firmer*: "binds", "not followed" + the conflict |
| 2 a move; 3 a renumbering (B) | NK | **binds** | NK, `movedBy` | *firmer*: the same |
| 4 a later version, begun | NK | **binds** | NK | *firmer*: the same |
| 5 the day alone of a later version whose text Q sees | leg by the hidden day; outcome "not recorded" | NK | by that day | undetermined; **less firm** where the leg said "binds" since the day is still to come |
| 6 a later version, L a codifier's copy past its date | leg **binds**; outcome "not recorded" | NK | binds | **less firm**: undetermined |
| 7 a correction with another end | NK | **as L states** | NK | *firmer*: + the conflict; the entry may be the wrong one |
| 8 a correction that says the same | binds | binds | binds | as today; whether 1304 states a conflict goes by its own reads |
| 9 a correction, itself corrected by one Q sees, one key | NK if any differs | L against the visible one: alike, binds; else NK | as today | *firmer* only where the visible one agrees: + the conflict |
| 10 the same, no common key | NK if any differs | **as L states** | as today | *firmer*: + the conflict |
| 11 one of two later versions; the visible one has begun | NK | NK | NK | undetermined |
| 12 the same; the visible one begins after the act | NK | **binds** | NK | *firmer*: + the conflict |
| 13 an override of L's section | NK | **binds** | NK | *firmer*: + the conflict |
| 14 what ended a *visible* override: its event's day, its norm's later version or repeal | leg **binds**; outcome "not recorded" | NK | binds | **less firm**: undetermined |
| 15 repeal **and** later version (a law replaced) | NK | with one half alone NK still; with both **binds** | L is gone or NK | *firmer*: + the conflict |
| 16 a later version, L past its own stated last day | NK | **gone** | NK | *firmer*: at most "benchmark", where a record shows the office outside: + the conflict |
| 17 any of these of an act of adoption | NK | **the adoption holds** | as above | *firmer*: + the conflict |
| 18 a later version or an override of the **rule itself** | in force, already firm | the same | NK, or another version in force | **bare today**: 1304's alone, not made by this |
| 19 what counts in Q but may not go out | leg undetermined | undetermined (`boundOver` asks twice) | n/a | nothing firmer |

Rows 5, 6 and 14 are what a hidden paper makes firm today: the same leak the other way, in a published case. **In a determination** Q reads "not followed" with nothing beside it, as B1 has it (1275, reading 9): who may see P's paper has the norm's own answer beside.

**What 1304 has to hold for this; Port should have it before 1304 is written:**
1. It compares *which version* was in force, not `answer` alone (B2, point 1). Row 18 with row 15: V1 repealed and V2 in force by hidden papers. The whole record answers `in_force`, version V2; Q's sight `in_force`, version V1. By `answer` alone they agree, and the case says bare that V1 was in force. The test is `forceTold`'s: in force, and is it this one.
2. It asks by sight (`ownSight` against `whole()`) and not by lists, so versions and overrides are met with nothing more; the days are those of the whole record. Its cases want one of each, beside the repeal and the vote.
3. Row 9: Q's own sight cuts the chain where 2.1 (4) steps over, so 1304 may state a conflict where the project's answer stays NK. Harmless.

## 4. One change or two, and what may go before 1304
**One change with B, in one landing. Before 1304 nothing lands: plainly, nothing.**
- *One:* row 15 is the commonest true case, since a law is mostly repealed by what replaces it, and neither half alone mends it. Both change the same lines of `inforce.ts`, `uncountedOf` and `restingElse`, and the same sentence of a contract.
- *The norms part isn't inert.* Hidden later versions are in today's sets already: `restingElse` names `next`, `link` and hidden `laws`, and so does `uncountedOf`. If the vote, its letter and the new version are all P's, the moment `versionInForce` passes over that version a case says "binds" with nothing beside it.
- *The two reads with no caller* would be inert and right. But they take norms' last bytes, are proven by nobody's use, and make norms and all that stands on it run twice, against Bob's word on tests. The gain is a day of a worker's time.
- *Now:* 2.1 and 2.2 may be written on this branch and left unmerged, since 1304 touches neither package. I'd wait: `nxy87nzpv` (a provision withdrawn, "undetermined" in the same place of norms) also follows 1304 and wants the same file and the same bytes. Agree that order with Port first.
- *Order:* 1304 on main; then norms, norm-binding, norm-answers, case-checks as commits of one branch. `nb0k0387x` and `npn2recxk` close together.

## 5. Packages, sizes, old cases, new cases
| Package | Whose | Changes |
|---|---|---|
| `substrate/norms` | Port B | 2.1, about 40 lines with the read |
| `substrate/norm-binding` | Port B | `mayEndBy` in a file of its own, about 60 lines; `silent`, 6 |
| `slice/norm-answers` | **Port's** | `uncountedOf` adds what `mayEndBy([norm])` names and doesn't count; `endHere` asks with it alone (B); `doubted` and `isLeft` to `silent`; B4 and B7. About 25 lines, 15 of them B's |
| `slice/case-checks` | **Port's** | `restingElse` adds `mayEndBy` of the leads' norms, 6 lines in place of B's |
| `edge/words` | shared | `MayEnd` in `test/unmet-types.ts`, only if the check asks: it has no codes |

`slice/determinations` leaves B's list. `success-records`, `case-words`, `docket-signing`, `obligations`, `calendar`, `analysis`: nothing. **Migrations:** none; no table changes.

**Contracts** (bytes, counted on the text by `size.py` beside this; biome may move a few). norms: 99,967 now; the sentence of `InForceAsk` +317 (B alone +185), `endOn` −181, the item +446: **100,549, over the limit**. It fits only if five canon lines go that stand elsewhere in the same contract: `zpzwpr` and `4wr2yx` at `VersionInForce`, `zpzwpr` and `pegwa2` at `inForce`, `pegwa2` at `normHeld` (two of these carry an outdated title). Then about 99,960, and the next item of norms, `nxy87nzpv`'s too, needs the split first (BUILDERS rule 1). norm-binding: 83,301, then about 85,000.

**Old cases made untrue** (searched, not run):
- `norm-answers/test/workers/provisions.cases.ts`, last assertion (row 5): `open("not_recorded")` becomes `open("in_force_undetermined")`. The version's text counts, its day doesn't, so `ended` is "not_known" and L stays in. Its reader took it to stand under B alone, and there it does. Line 115 changes by B3.
- Walked and standing: norms `taken-back.cases.ts:142` (`[next.id]`: the reversal is still a sign), `:253`, `:278`, `:344`, `:375`; norm-answers `between.cases.ts:200, 213, 223, 241`, `taken-back.cases.ts` ("Harbour rules 19, 21": by the rule itself), norm-binding `open.cases.ts:86, 91, 104` (nothing left out). `case-checks/reversed.cases.ts` hides nothing.

**New cases**, each package's in a small file of its own (B's 3, 4, 7, 9 and its case for 1304 stay, with `mayEndBy` for `ends`):
- *norms* 1. A later version left out is as not recorded, in `ended` and past a codifier's date (rows 4, 6). 2. One whose day alone is left out may have begun on any day (5). 3. A correction left out, and one after it that counts, with a common key and without (7, 9, 10). 4. An override left out by its norm, and by its own id; its event left out (13, 14). 5. `versionsBeside` gives versions by key and by succession, and to a sight none that a hidden one alone leads to.
- *norm-binding* 6. `mayEndBy` names, of a law with a repeal, a later version, an override and that one's later version, each with its papers, and its days apart. 7. With both halves left out a replaced law binds as before (15). 8. A law in `silent` says nothing and still ends the one before it.
- *norm-answers* 9. Rows 4, 13 and 15 for an outcome. 10. A later version that counts, whose own standing is doubted, leaves L not known (the trap).
- *case-checks* 11. Row 15 in a leg: "binds" with 1304's conflict, which moves once the paper is opened to Q. 12. Row 14: undetermined where it said "binds".

## 6. Decided, worded as a ruling
**What only another project's paper tells of a law counts for nothing in a project, whatever it is: an end, a move, a later version, a correction or an override; and a case says beside it that a record not shown is in conflict** (technical, by a session of Port B, under Bob's delegation, items 208 and 243; none of it Bob's words).
1. *Both halves land as one, after 1304.* Tradeoff: until then a project goes on learning that something it may not see bears on a law.
2. *A later version counts by the papers of its text; its first day by the paper that gives it.* Tradeoff: where only the day is hidden, the answer stays "not known", and somebody may guess why.
3. *A hidden correction is as none, so the project goes by the entry that it corrects.* Tradeoff: that entry may be the wrong one. The case says that a record not shown disagrees; inside the project nobody is told.
4. *A visible correction of a hidden one is still held against the first, where both have one key.* Tradeoff: more answers stay "not known" than by a member's own sight.
5. *What only a hidden paper made firm is no longer firm (rows 5, 6, 14).* Tradeoff: a case that could say "binds" can't until that paper is opened.
6. *What bears on a law's end is listed by one read beside `BindingTurnsOn`.* Tradeoff: two reads for whoever leaves things out. *To undo it:* `uncounted` again passes over only what took a vote back and what ended the law.
**For Bob: nothing.** That the project goes by its own papers is settled (1275, reading 9), and that a case must say so too (1089, 1286). Decision 3 is the one he may want told, when 1304 is.

## 7. Seen beside it, not mended here
Read in the code, not followed to its end; each needs its own look and, if real, a notice on `slice/case-checks` (Port's):
- A **record that a law was known in force through a day**, and the **paper or event that gives a law's own first day**, may be another project's alone. `restingElse` asks only the documents of a law's *text* (`normDocuments`), so a leg may say "binds" by a hidden paper. `norm-answers` does ask both (`aloneCounts`). `mayEndBy` could name them too; `boundedAt` would then have to leave them out.
- A version **restricted by itself**, whose documents are open, isn't told by documents. It counts as visible: the answer stays "not known", as today, and never gets firm. Whether an **escalation's letter** may go out on such a rule (B2, last point) stays with Port.
