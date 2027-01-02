# Reading of `parts.md` (item 1266, flaw nh6e832yy), 30 December 2026

By reading; nothing of the repository was run. The comparing alone was sketched and tried on 77 pairs of paths: `parts-try/portion-relation.ts` and `try.ts` beside this file (`node try.ts`). Arch's answers (`arch-1266.md`) are in.
**Ready to build, in two steps, with the changes in 2. Step A can land once Arch has folded `pegwa2`; step B waits for a filter in slice/success-records.**

## 1. What stands
- The path governs, the passage never (two sections on one page have one passage). found/passages is the right place: it owns the path, and five packages need the comparing. Its only new thing is English unit words; no place is named.
- The table in 3 but for its moves (2.1); a list of its own for doubts, and the trap it avoids, which is real (`boundedAt` asks for a known-through record only while `first` is null); a firm end before any doubt; `null` unchanged; `overridesSeen` with `own` at most `undetermined`; `removed.ts` by the same paths.
- No override falls on itself: `same_policy` refuses one between a policy's own parts.

## 2. What must change
1. **A renumbering or recodification is no end** (Arch). Today it is one, of a whole norm too, and a member can record that from the rule's page (`relateLaw`, whole to whole). A public records act moved to new sections in 2023 then reads "not in force" for an act of 2024, and norm-answers says that the rule asked nothing. **This, not "5(a)", is the fault members can meet today.** In `endingOf` a move sets `first` and `open` as now (the days before it stay firmly in force), but never `last` or `boundBy`. From its day the answer is `undetermined`, reason `{ movedBy: FactId }`, unless a real end (stated, repeal, amendment) excludes the date. The move's `from` is the new place, as `addresses.ts` reads it. Not followed by itself: what it became may have been changed with it.
2. **An amendment of the very portion stays an end,** as `pegwa2` has it: that version's text is no longer the law, and a later version says what is.
3. **The paper's grammar would make whole codes undetermined.** It reads only a number and marks in parentheses. Oakland's code numbers `2.20.030`, then A, 1, a, i (its profile says so), and police orders II.A.1: nothing of that could be read, so a repeal of "C" would unsettle "A" and "B". Also to be read, all in the sketch: letters and numerals as heads ("A.1.a", "II.B"), points before marks ("2.20.030.A.1" is "2.20.030(A)(1)"), "subdivision (b)" and "subd. (b)", chains ("Article IV, § 3"), "5, first sentence" (within 5, apart from 6), doubled letters ("(a)" and "(aa)" are apart).
4. **False "in force" in the paper's `points`:** "2.20" is a chapter that holds "2.20.040", and "12" may be one that holds "12-3". Only one point added to a number without any ("832", "832.7"), or a capital ("5A"), makes another section. A second point or a hyphen: unsettled.
5. **`isLaw` for statute, regulation and ordinance alone.** For court and agency too "5.1" and "5A" are unsettled: a settlement's task 5.1 lies in task 5. The same for "5A" in a standard, a policy or a commitment (Arch named "5.1"; the ground is the same).
6. "5(a)(b)" and "5(a), (b)" are lists: unsettled. "12-30" and "12-40" are two sections, not ranges that overlap.
7. **A doubt whose event has no day gives `eventUndated`,** not `partChanged`: that is what is lacking.
8. `partChanged` carries the relation's id and no day or path (a day may go with its document, and determinations pin answers). The page reads both from the relation.

## 3. How often "undetermined" will be read
- An instrument is one section where a key is made (`instrument.ts`), so a change of one subsection reaches that section alone, and never a whole code. A change always has to be recorded in that very norm; without one nothing moves.
- With 2.3 a sibling stays in force: "(c)" repealed leaves "(a)", "A" and "B(1)" as they were. Undetermined: the rule cited as the whole section "5" after "5(a)" was changed (right); a rule cited in two ways of writing within one norm ("(b)" and "2.29.010(a)"); a part with a name ("Part 3", "Purpose") beside numbers. Each has a way out (4).
- **False "not in force":** only where a bare "(a)" was held of one section and "(a)(1)" of another in one norm. Rare, accepted.
- **Nobody meets partChanged today:** no page holds a portion, and the page that relates laws gives `path: null` at both ends. Only the ops can (`hold_norm_portion`, `relate_law`, `record_policy_override`). So step B is not urgent, and its ways out lack a page too (6, notice 4).

## 4. The way out of each, checked in the code
| Undetermined since | Way out | Works today |
|---|---|---|
| 5(a) was changed, 5 is cited | cite 5(b): hold it, choose it for the rule | yes by the op; no page holds a part. A list may not match narrower words (`ruleWords`); then the words stand without an outcome |
| the same | add the text as it stood on the day | **not by itself.** The old version still reads undetermined, so `amongVersions` says that no version decides. The member must also record that the new version amends the old one, **whole**, from that day (`relateLaw`, page there): the old is then out and the new one decides. "5" must be held in the new version (op alone); of the whole norm all of it works from the pages |
| 5 was amended, 5(a) is cited | the same; or, where the amendment prints another part alone, withdraw the relation and record it on that part | yes; the second by the op |
| 5 was renumbered or recodified | cite it where it stands now, the `from` of the relation | whole: yes, from the pages. A part: by the op |
| "Part 3" repealed, "12" cited; two ways of writing | withdraw it, and record it on each section by its own number | by the op. So one does exist; its words may wait until after the walk (Arch) |
| an override of 5(a), 5 is cited | cite the part it leaves alone | by the op |
| an override in doubt by its numbering | withdraw it, and record it on the part as the rule writes it | by the op |

I don't propose that a later version decide by itself over an old one in doubt: `9zvv73` says that the later is not preferred.

**Words** (`edge/words`; ours to add):
- `screen.standard.moved-by`: "because it was renumbered or moved to another place in the code. Cite it where it stands now:", then a link to the relation's `from`.
- `screen.standard.part-changed`: "because a part of it, or something it may be part of, was changed or repealed, so it isn't known whether it still reads as here. Cite a part that wasn't changed, or add the text as it stood that day and record that it amends this one."
- ui/subjects puts before it, from the relations it has read (`readings.temporal`), the path and the day: "5(a): repealed on 1 July 2024". ui/matter has read no relations and shows the general sentence.

## 5. If norms lands alone
- **Step A: nothing breaks.** Every package takes a relation on the whole norm already. Obligations: a duty of a moved law goes from "nothing owed" to not known, which is right; `ended.ts` needs no line, since a move ends nothing any more.
- **Step B:**
  - **slice/success-records `src/rests.ts:112`: must be first.** An answer on 5(a) would turn on a paper recorded on 5, and what is told outside wouldn't name it, though it may be one that mustn't go outside. The only one that blocks.
  - slice/determinations: doesn't block. norm-answers works every rule out anew at any change of norms, so outcomes move; only "this rule was changed" is lacking beside them, as today.
  - slice/norm-answers: doesn't block. It counts by all relations of the norm (`factsOf`), and overrides by the read.
  - substrate/obligations `actsOn`: worse only where 5 is repealed and then amended or renumbered later. Five lines, ours: **in the same pull request**, not for the renumbering that the paper names, which falls away with 2.1.
  - ui/subjects `standard.ts:534` and ui/matter `rule.ts:102` stop compiling: two lines each, in the step that adds the reason.

## 6. Order for the builder

**Build this, step A** (substrate/norms; after the days' pull request; needs Arch's fold of `pegwa2`, and its new title in the citations; some 20 lines of code, 60 of tests, 10 in ui and words):
1. src/inforce.ts: `RelationEnd` gets `moves: boolean` (kind is `renumbers` or `recodifies` by `roleKinds`); `endingOf` as in 2.1; in `boundedAt`, just before `boundNotStated: "end"`, a move whose `first` is null or before the date gives `movedBy`. `turns` stays: both days of a move are among them.
2. Contract: `| { readonly movedBy: FactId }` with its half sentence in the comment; `normHeld`'s "an adopted relation that ends the whole of it" becomes "an amendment or repeal of the whole of it". Counted with two cuts (the bracket in `startNorms`, the last sentence of `overridesAt`): 99,861 bytes.
3. The two pages' lines and words; the notice says that `reason` has a new member.
4. test/workers/parts.cases.ts, new: recodified whole, the day before firmly in force with no end stated, from its day `movedBy`; a repeal beside it wins; `ended` false; a move at an event known to a month.
Run: `pnpm once` of it, then `pnpm check` of norms, obligations, norm-binding, ui/subjects, ui/matter, edge/words, once.

**Build this, step B1** (found/passages; may go at any time): `portionRelation(one, other, isLaw)` and `PortionRelation` from the sketch, `src/portion-relation.ts`; its table as one plain test; `edge/words` test/unmet-types.ts. Some 120 lines, 60 of tests. Nobody uses it yet: raise the notices for Port and ours with it.

**Build this, step B2** (norms and obligations; not before success-records has its filter):
1. `relationEnds` takes the paths by `portionRelation`: `same`, and `within` for a repeal or a move, go to `relations`; `within` of an amendment, `around` and `unsettled` go to `doubts`; `apart` is left out. A relation on the whole is as today.
2. `boundedAt`, last of all: an answer `in_force` with the date past a doubt's earliest last day, or one open there, is `{ partChanged }`; with an undated event `{ eventUndated }`.
3. `overridesSeen` reads by `target_norm`, leaves out `apart`, and says of each whether it is firm (`same`, `within`); `overridesOn` caps `own` of the others at `undetermined`. `removed.ts:274, :281` by the same function, in one helper with 1.
4. `turns` takes `relations` and `doubts`. A case: no answer turns on a day not told, with a doubt in it.
5. obligations src/ended.ts `actsOn`: every relation not `apart` counts.
6. Contract: `partChanged`, `overridesAt`, `inForce`. With step A's cuts it comes to 100,194, so the paper's cuts of `NotAMember` and the seven codes' comments (400) are needed too: some 99,800. Then the package must be split before its next item.
7. Cases in parts.cases.ts: the paper's list, with "C" repealed leaving "A.1" in force, and the way out by a new version that amends the old one whole.
Size: 50 lines of code in norms, 5 in obligations, 130 of tests, 8 in ui and words.

## For Port
- **First, slice/success-records src/rests.ts:112** (blocks B2): `acting` takes every relation on the norm whose path isn't `apart`; by `portionRelation` of found/passages once B1 is on main. It may go ahead of norms: a paper too many does no harm.
- slice/determinations src/forces.ts:47 `actingOn` the same; src/moves.ts:82: the key is the path of the change, so grounds.ts:67 must look for each path of the norm that isn't `apart`, not its own alone. In no hurry.
- slice/counsel-packets src/stood.ts:49: a recodified law no longer reads as "ended" (step A). Look whether that mark should tell the move.
- ui/matter src/rule.ts:102: we change two lines there, since it doesn't compile otherwise.
- A rule judged by a whole norm: notice 1.

## Notices to raise (package, item: text)
1. **slice/norm-answers, `readNormAnswers`:** "A rule judged by a whole norm reads in force though a portion of it was repealed, amended or overridden by the day of the act: `inForce` with `path: null` leaves that out, rightly, since it says whether the law is in force. The rule asked may lie in that very portion, so an act can be told as "not followed" falsely. To mend: of a pair with no portion, where a temporal relation or an override stands on any portion of the norm by the act's days, the rule isn't known to have stood so."
2. **substrate/judgments, `standing`** (src/standing.ts:66): "A decision modified at "5" reads as standing unmodified at "5(a)": paths are compared letter for letter. To mend, by `portionRelation` of `found/passages`: `same` and `within` are modified; `around` and `unsettled` are undetermined."
3. **substrate/law, `readProvision`** (src/provision.ts:24) **and `addressesOf`** (src/addresses.ts:34): "An exception to "5" isn't read with "5(a)", and the way of "5(a)" isn't followed where "5" was renumbered. To mend, by `portionRelation`: `within` counts as the portion itself; an `unsettled` exception is read with the limit `related_undetermined`."
4. **ui/subjects, the rule's page:** "No page holds a part of a rule (`hold_norm_portion`), and the form that relates laws gives the whole at both ends. So nobody can record that "5(a)" was repealed, or cite "5(b)" instead, which is the way out that an undetermined answer names. To mend: a form that holds a part by its path and passage, and a choice of the part at either end of a relation."
5. **slice/success-records, `determinationsForCases`** (src/rests.ts:112): the text of the first point of "For Port". **slice/determinations, `NormShown`** (its mark that a norm changed, `fgqh1e`; src/forces.ts:47, grounds.ts:67): the second.
