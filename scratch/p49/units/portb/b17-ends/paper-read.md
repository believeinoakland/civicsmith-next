# Reading of `paper.md` (1275, 1276), 30 December 2026

By reading, against `arch.md`, both notices, `m2h4y2`, `m1nrdd`, `ajxk3v`, `qseccr` and the code at 7da207067. Nothing was run. A session's readings, none of Bob's words. NB = `substrate/norm-binding`, N = `substrate/norms`.

**READY to build, with what stands here over the paper.** Its two rules are right and its table (2) holds but for 4 and 6 below. Three things in it would still have answered falsely firm: 1, 2 and 5.

## What governs over the paper

**1. No portion holds the passage: the whole, asked `asRule: true`** (paper 3, step 3 said the whole as today). A held portion has ONE passage, on one page or paragraph at most, or the whole document. So a section that runs over two pages is held by its first alone, and a passage cited on its second page is `disjoint` from it. The paper then reads the law firmly in force though that very section was repealed. `asRule` makes any change of any part a doubt. It is the way out for a passage over two sections, a partial overlap, another `run` of one page, `unreadable`, another document of the text, a named path the call isn't told is held, and a hidden portion. So **the whole "it may bear" branch of step 2 goes**, and with it open point 4: nothing is asked of `found/passages` but `extentCovers`.

**2. Which portions hold it** (`src/provisions.ts`): a named path that is held: that one. Else each portion of `portionsOf` whose passage is in the same document and covers the one cited (`extentCovers(portion, cited)`), less every one within which another of them lies (`portionRelation(this, other, isLaw)` is `within`; `unsettled` keeps both). So of 5 and 5(a) only 5(a) is asked: 5(b)'s repeal then casts no doubt on it, and 5's own repeal still reaches it in N.
   If several are left: all in force, in force; all ended, ended; **anything else can't be told** (the paper let one repealed among them decide. Portions held as "page 3" each hold every passage there, so 6's repeal would have ended what 5 imposes).
   `LAWS` (which kinds number sections apart) is N's constant: write the same three kinds once in NB, naming N's.

**3. What a provision says, one function for all three facts** (`provisionOn(...)`: `"holds" | "gone" | "not_known"`):
   | The answer of N | Imposition, incorporation | Adoption |
   |---|---|---|
   | `ended: "yes"` | gone | gone |
   | not in force by its start (`excludedBy: "start"`) | gone | holds: its own start decides that |
   | `in_force` | holds | by `ended` alone |
   | else `ended: "not_known"`, `overridden`, `undetermined`, or an end that isn't `ended: "yes"` (amended) | not known | not known where `ended` says so, else holds |

   So an *amended* section, or a law whose version ended since a later one began, no longer says "nothing imposes it": the new text may impose it still. With an office recorded as outside, that read as a firm "doesn't bind" (`benchmark` by `outside`). An imposition not known is `in_force_undetermined`, as now.

**4. `ended`, exactly** (N, `src/inforce.ts`), the first that fits:
   1. `yes`: past the last day that a relation of role `repeals` leaves it (of what is asked or around it, by `endingOf`, so neither one that may be a move's nor one that `hasLeft`).
   2. `not_known`: a later version may have begun: any of `revisionRows` whose `ended` in `revisionsOf` isn't `no`, less the corrections told of below. This goes before a *stated* end: a code's version is given an end because the next one came, which may adopt or impose still.
   3. `yes`: past the stated last day, again none that may be a move's.
   4. `not_known`: past the first day of any band of an end; of an amendment, a move, a doubt; an override of what is asked that isn't surely ended or out of force; a stated end that is an event with no day (every day); a repeal by an event with no day, from `startDays(repealing norm).earliest` on, or every day where that is `null`.
   5. `no`.

   Then the corrections: from the version forward by `successorOf`, step after step to the last, only each that `corrects` the one before, or starts on the same known day (`laterThan` is `no` by `supersedes`). `ended` is the common answer, or `not_known` where they differ. **Never by "every version of which `laterThan` says no"**, as the paper can be read: that takes in each earlier version, which has ended, and the wrong declaration that this one mended, and would cast doubt on every act with an older version.
   The start is no part of `ended`. `inForceTurns` adds the turns of those corrections and that one day of a repealing norm.

**5. A later edition (open point 1): it belongs, and stays.** Arch's rule says that an adoption "is never read firmly as binding after a sign of its end", and the notice names this very case. `editionInForce` already answers that the adoption which began last decides (`inForceOf` in standards), so `binds` calling the old edition binding contradicts main itself and can say falsely that a rule was broken. Exactly:
   - A sign, for an adoption A of norm X by body B: a standing adoption by B (rule: one body), seen by the call, of another norm Y that is an edition of the same, whose start may be later than A's: its latest day is after A's earliest, or either isn't known. **Not** where both start on one same known day or at one same event.
   - Y is an edition of the same where the two have one instrument key, or one supersedes the other at any number of steps, or the slot's reader says so.
   - From the first day on which that one may have started (every day where its start event has none). Not known, never `gone`, though Y's adoption ended itself. One whose *act* is an event with no day is no sign.
   - **One left out by `without`** (the adoption's id, its body, its act, its events, or Y) **is no sign.** The paper forgot this, and a paper that doesn't count in a project would have spoken there.
   - It stands in `facts` of the entry (`is: "adoption"`), so that whoever leaves out by document leaves it out, and hears of its withdrawal by its id. `events` and `days` as the paper has them.
   - An older edition adopted later is a sign too, and an adoption by a body above or below never is.
   
   **An adoption by a vote** ends by that sign alone. That is right under Arch's rule: no sign, no doubt. The way out for a member who holds the repeal (hold the motion's text as a norm with its last day, adopt by it, withdraw the first) needs no new op; build none.

**6. A repeal's own reach.** Only a statute, a regulation or an ordinance can be repealed by a relation (`LAW_KINDS`, law's `start.ts`). A resolution or a policy held as such ends by its stated last day or by a declaration that supersedes it, so the corrections in 4 are needed and not extra.

**7. The reason.** An adoption that may have ended is **`adoption_undetermined`**, not `date_undetermined`: "because a date it needs can't be told" is false of an amended act or a later edition. `startedBy` becomes `holdsOn` and gives `{ started, unsure: BindingUndetermined | null }` (its start: `date_undetermined`, first; its end: `adoption_undetermined`); `Holder` and both callers take it so. The line in `edge/words` for `adoption_undetermined` becomes "because it can't be told whether what put it in force for this body still did". An incorporation not known keeps the same code.

**8. Incorporations in `workedOut`.** Work out each relation's provision once, in `gathered`. Gone: carries neither "binds" nor doubt, and isn't counted by `would`. Not known: where the incorporating norm binds or may, doubt and never "binds". It is still named in `restsOn`, and gathered on (the answer names it as it names an adoption that ended); `basisOf` stops only at one that holds.

**9. `without`:** an adopting act named there makes the adoption count for nothing, in `groundsOf` and in `holdersOf` of `src/from-above.ts` both.

**10. The feed** as the paper has it: other editions last among `norms`, by the whole record, and not in `namedBy`, which is what `rowSeen` goes by: put there, a hidden edition would hide the adoption.

**11. standards.** As the paper. `end_undetermined`'s words: "because it can't be told whether the last adoption had ended".

**12. Point 8 (one chapter): not here.** It is a flaw of its own and older: `incorporate` can't even record a chapter (`to.path` is `null` always), and `binds` isn't asked of a portion. Raised as `n10egwgh5` on `substrate/standards` `incorporate`; none was open. It can say "not followed" falsely, so Arch should set it before the walk.
**Point 7: no new notice.** `n2455b02g` on ui/subjects is open and is that very thing (no page holds a part or names one at either end). After this unit it weighs more: a doubt by 1 is cured by holding the section, which no page can do. Say so to the coordinator.
**Point 6:** raised as `nb0k0387x` on `bindsWithout`; it makes nothing firmer. **Points 2, 3, 5, 9:** as the paper has them. 9: one sentence at `whomItBinds`, "whether one holds on a day is `binds`' to tell".

**13. More than was asked, out:** the four mends in Port's packages (below); the "it may bear" branch; the order "(2) `br-every-day` first" as a condition: with the form below nothing of Port's is waited for.

**14. Checked and right:** the day of the repeal is the first day after; the stretch argument for `daysToAsk` (between two days an adoption only begins, since every end and every sign is a day); sight (4 to 5 of the paper, by `relationSeen`, `rowSeen`, `portionSeen`); nothing stored is migrated and nothing becomes firmer; an adopting act that was itself moved, adopted or imposed is read by its own bounds alone.

## The contract forms

**N.** Drafted and counted on today's file: **99,943 bytes, 57 left** (count again before the edit; if it doesn't fit, trim comments of these two items and split nothing). `PortionUnknown` stops nobody: no caller hands the code on.
```ts
export type VersionInForce = {
  readonly answer: InForceAnswer;
  readonly ended: "yes" | "not_known" | "no";
  readonly knownThrough: readonly KnownThrough[];
  readonly laterVersions: readonly Norm[];
};
// versionInForce's ask:
ask: Partial<Pick<InForceAsk, "path" | "asRule">> & { readonly norm: NormId; readonly date: string }
// refuses NormUnknown | PortionUnknown | DateMalformed
```
Comment: "`ended`: `yes` past a repeal, or its stated last day; `not_known` from the day it may have ended, or been amended, moved, overridden or changed in part, or a later version begun, or where its correction differs; else `no`, though no end is stated." And: "another version of its instrument that covers the date too changes `ended` alone."

**NB, for Port. The smaller form that is right: `laws` keeps its type, and one field is added.**
```ts
export type BindingTurnsOn = {
  readonly norm: NormId;
  readonly facts: readonly BindingFact[];
  readonly lines: readonly Id<string>[];
  readonly days: readonly string[];
  readonly laws: readonly NormId[];
  readonly provisions: readonly { readonly norm: NormId; readonly path: PortionPath | null }[];
  readonly events: readonly EventId[];
};
```
- `laws`: each that imposes it, **and each act by which an adoption named was made**, on whose own force that rests. Same type, so obligations, case-checks, norm-answers and success-records compile untouched, and today's keepers and those that leave out by document take the adopting acts in by themselves.
- `provisions`: of each imposition, each adoption by a norm, and each relation that takes the norm in, the portion by which it does: **`null` where none held is known to, so that what was done to any part bears.** Asked as `{ path, asRule: true }`. It repeats nothing of `laws`, which stands for the whole.
- `days`: `inForceTurns` of each of `provisions` as so asked, of each of `laws` whole, and what the paper adds.
- One package stops: `slice/determinations` `src/norms.ts`. The smallest mend keeps its pins as they are: `type Lead = Omit<BindingTurnsOn, "days" | "provisions">` and `({ days: _, provisions: __, ...lead }) => lead`. `br-every-day` doesn't touch that file.
- Port takes up, as the paper's 7 with `provisions` for the changed `laws`: norm-answers `ruleDocuments`, success-records `bindingRests`: the papers of each provision at its path, for `null` those of every part; determinations: pin `provisions`, compare by norm and path, and hear each of an adoption's `norms` (`moves.ts` takes the first alone); case-checks: nothing but its held checks from before.

`adoptionsFor` (with `ended: "no" | "not_known"` on each, those that ended left out), `EditionsReader` and `registerEditionsReader`: as the paper. `startStandards` answers a slot already filled as `registration_refused`.

## Cases to prove (the paper's 8, with these changes)

1. N, `ended`: the paper's 1 and 2, and: a stated end with a later version begun (`not_known`); a repeal with one (`yes`); an act with an *older* ended version and one it corrected (`no`); a correction of a correction; two versions neither of which states a start; an override that has ended (`no`).
2. The passage on the second page of section 5, held by its first alone, 5 repealed: undetermined, not "binds". The same with a passage over 5 and 6. With nothing done to any part: binds.
3. 5 and 5(a) held, the passage in 5(a): 5(b) repealed, binds; 5(a) repealed, gone; 5 repealed, gone.
4. Portions 5 and 6 both held as the whole of page 3, 6 repealed: undetermined.
5. An amended imposing section, and an office outside the norm: undetermined and not a benchmark. The same with it repealed: a benchmark.
6. The incorporating section: gone, not known, and a second that stands.
7. Each row of the paper's table (2), once, on the day before, the day of and after; for the body and, in one, for its department.
8. A repeal in June and an act "in 2024": undetermined by `daysToAsk`.
9. Later edition: a vote then another edition; one same day; one same event; the same edition again; both starts undated; the later one withdrawn; the later one in `without`; by a body above: no sign.
10. `without` with the adopting act, for the body and for its department.
11. Sight: field by field equal for who may not see the repeal, the later adoption, or the portion's passage; the adoption still seen by who may not see the other edition.
12. `bindingTurnsOn`: `laws`, `provisions` (a path, and `null`), `facts` with the later edition, `days` each day on which 2, 7 or 9 turn. The feed, recorded, withdrawn and expunged.
13. standards: the paper's 13.
Old cases first: those the paper names, `held-to.cases.ts:170` and `:193`, `binding.cases.ts:631` and `:711` (exact `bindingTurnsOn`), and any that has a law amended whole or a version ended by the next (now `in_force_undetermined`, was `not_recorded`).

## Canon texts, over the paper's 9
To `m1nrdd` add: once that section was amended, or a later version of the law may have begun, it is undetermined, since the new text may impose it still. Where no recorded section holds the passage cited, any change of a part of the law since leaves it undetermined. In the new entry, "a later version of the act may have begun" is a sign even where a last day is stated for the old one.
