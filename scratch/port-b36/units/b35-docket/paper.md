# The docket says something that isn't so any more (`nb37g643z`), and a way to a deletion (`nayna2wx2`)

On paper only; nothing was run. Read at origin/claude/br-p1-u7 (104cb4ee3a). br-p2-joint (7ba194d91b) was compared, and sm-b35-s (c982bac6ad) for the files it touches. Lines are those of br-p1-u7.

## 1. What is so today

**`nb37g643z` stands, all three parts.** `lateDisclosuresOf` (slice/case-checks src/late.ts) tells only what differs:
- `:103` passes over a calculation that is neither `stale` nor `differs`, without a word;
- `ofAnother`, `:157-170`, knows only open flags and gaps that stand;
- `:107` and `:167-168` give none of the three an `of`. So slice/docket-signing (`othersOf`, src/owed.ts:115-127) can't ask whether the docket's last word is otherwise.

P1 mended an outcome and an act alone (`outcomeBorneOut`, `:65`).

| | Today | After |
|---|---|---|
| The public reads | The owner's signed words in the entry, such as that a figure in a case about an office comes to something else now, or that work it rests on was flagged. They stay after that stopped being so, with no end | The same until an owner signs; then the entry reads as taken back, with the reason, or a later entry tells how it stands |
| Of whom | The office that the case is about, whose case reads weaker than it is; or the other team, whose work reads as flagged or incomplete | the same |
| Who in the team is told | Nobody | Every owner of the project: a To-do, a row on Docket, a row on the project's page |
| Passed by? | Yes, for good | No. A To-do can't be set aside (`kernel/notice`); where the feed lets one be muted or snoozed, the rows on Docket and on the project's page stay. It ends only by an entry, a taking back, a newer or withdrawn edition, or the thing being so again |

Nothing in public changes by itself (`ar00xf`, `5zc3q9`): an entry is an owner's signed word.

**A second fault, found beside it and mended by the same lines: the keys have no edition.** Edition 1's entry answers `calculation_differs CALC-x`. Edition 2 is published once the calculation agrees, which it must (`v9cwcd`). Then it differs again: `answeredOn` (docket-signing src/conflicts.ts:464) finds the old entry and says "answered". Nobody is told, and edition 2 stands in public unanswered. A gap's key is the same kind of thing. `LateDisclosure`'s own comment asks for the edition in such a key.

**`nayna2wx2` stands.**
- ui/case src/rules-told.ts:72-87 puts every document of `cannotGo` under "Look on the page of each for what can be done about it", and `:103` leaves the act out. For `deleted_for_cause` that page has nothing to do.
- **The like, not in the notice:** an outcome left out for the same reason (`outWhy`, src/case-outcomes.ts:39-52) leads to the document and to the act, and neither has it.
- A document that a *finding* cites is right already: the fault carries `by`, and `onDocket` (src/case-mending.ts:281) leads to the entry. So the form, the way and the label exist.
- The notice's "whoever may not see that entry" is nobody: a deletion's entry is public. What differs is who may act, an owner of the project whose case it is on.

## 2. Rulings, each with its tradeoff (sessions', none of it Bob's words)

1. **An owner is told when an entry tells of a calculation, a flag or a gap that isn't so any more.** *Tradeoff:* somebody has to sign again; until then the entry stands.
2. **Each thing is told one way after another, and the docket's last word counts.** If it is so again after that, it is owed again. *Tradeoff:* a table that goes back and forth costs an entry each time, as with an outcome.
3. **It is told only of what an entry said.** docket-signing hands the reader the keys that standing entries of that edition answered. *Against:* a list of cleared flags from slice/import. That wouldn't do for a gap, which leaves no row when it goes. *Tradeoff:* an entry written freely, answering nothing (`disclose-else`), is never told of, since no program knows what it meant.
4. **Of a calculation, only where the call and the whole record both read it as standing.** The scheduler's own call goes by every reader's marks. So an owner who can't see the newer table isn't asked to take back what another rightly said. *Tradeoff:* while a mark stands for anybody, nobody is told.
5. **"Agrees" is never said.** A mark that lapses leaves `unchecked` as often as `agrees`. The words say that nothing shows a difference any more.
6. **A flag counts as cleared where the whole record has it open no more.** The owner is told that it was cleared, and neither its words, by whom nor why (`c0y74n`). *Tradeoff:* an owner who no longer sees work that cites the edition learns that it was cleared; the entry told everyone that there was one.
7. **A gap that changed its cause is told at once too, and the new one is owed beside it.** The words hold for both ("isn't missing now, or is missing for another reason"). *Against:* waiting until the leg lacks nothing, which leaves the first entry untrue without a word. *Tradeoff:* two To-dos for one part.
8. **Where no acceptance is in force, nothing is said to be so no more.** The owners have `acceptance_ended` already.
9. **Each key gets the edition at its end.** *Tradeoff:* an entry signed before would be owed anew. None exists: no first case is published (item 1399).
10. **One To-do sentence serves all without published words,** the act's too: `stated_borne_out`, worded anew. *Against:* a code for each, for which docket-signing's contract has no room. *Tradeoff:* the To-do names the entry, and the row on Docket says which thing it is.
11. **A document deleted as unlawful to hold is told with the entry that deleted it, and the way is that docket.** Every owner who is told the reason reads the same, whether or not they own that case. *Tradeoff:* somebody may open it and find that they can't act; the words say beforehand who can.
12. **It isn't said whether it was the document itself or one that it came from.** The sentence has both, always, so nobody learns that an original exists that they can't see.

## 3. Contract text

**slice/docket-signing** (99,328 bytes here and on P2; 672 left; this takes some 420):
- `LateDisclosures` gets a third argument, `said: readonly string[]`. Comment: "`said` is each key that an entry of that edition which stands answers, by which it tells what isn't so any more."
- `LateDisclosure`, at "One that reads `borne_out`": "...or that what an entry told, such as a calculation that differs, isn't so any more, with `says` `null`."

**slice/case-checks:** `LateDisclosureCode` gets `calculation_holds`, `flag_cleared`, `gap_otherwise`. Comment: "the other way about, of what an entry of the edition told: nothing shows any more that the calculation comes to something else, the flag was cleared, or that gap is there no more as it was."

**slice/case-check-forms** (93,055 bytes; some 300 more): `by?: EntryRef` on each of `RuleUnstated.cannotGo` and on `OutcomeOut`. Comment: "`by`, of one `deleted_for_cause`: the entry that deleted it or what it came from, where an owner of that case can let it in again; left out where somebody just did."

No table, no op, no migration.

## 4. Functions and lines

**docket-signing src/owed.ts, `othersOf` (`:111`), some 12 lines.** `saidOn(state, ref)` reads `late` from `ANSWERED` by case and edition, where it isn't null, less those taken back (`takenBackBy`), and goes in as the third argument. Nothing else there changes. items.ts already makes `stated_borne_out` of `says: null`.

**case-checks src/late.ts (179 lines), some 65 more:**
- `soNoMore(code, of, values, since)`: key `${of} borne_out`, `of`, `stated: { says: null, reads: "borne_out" }`; `since` is the edition's publication, which docket-signing moves up to the entry's.
- Calculations, `:95-109`: `of = "calculation_differs <id> <edition>"`. One that differs gets key and `of` alike. One that doesn't is told where `said` has `of`, and `calculationIn(state, { wholeWithin: ctx }, id)` is neither stale nor differing.
- `ofAnother`: the same of each flag and gap, key `<code> <finding> <leg> <flag or digest> <edition>`. Then, of the keys in `said` with that leg's prefix, each whose thing isn't there now. Flags are asked of `acceptedWork` with `state.given.whole()`, only where `said` has one. Gaps are asked of **all** of the leg's gaps, those that the edition states too, never of the late ones alone.
- The choice itself is a pure function (`noMore(said, prefix, now)`), tested without a world.

**case-checks src/deleted.ts, new, some 15 lines:** `deletedBy(state, document): EntryRef | null`, over the document and `materialBehind`. left-out.ts:253 and moved.ts:154 each have that same loop and take it from here.
**case-checks src/notices.ts, `outcome_left_out` and `rule_held_by`, some 15 lines:** where the reason is `deleted_for_cause`, `by` is put in. So settling.ts and slice/success-records stay as they are.

**ui/case, some 35 lines:**
- parts.ts: `toDeletion(by)`, taken out of `onDocket`, which uses it.
- rules-told.ts `behind`: the deleted ones stand apart, each by name with its reason, the new sentence and the way; the others stay under "Look on the page of each".
- case-outcomes.ts `outWhy`: the same after the reason. ceremony-notices.ts:236 has it by that.
- docket-owed.ts: nothing. `borneOut` and `lateSaid` draw any code.

**ui/projects:** no code; `entriesUntrue` goes by `stated.reads`.

## 5. Words (edge/words)

| Where | Words |
|---|---|
| `calculation_holds` | Nothing in your team's record shows any more that the calculation {calculation} comes to something else than the edition says, and an entry on the docket says that it does. |
| `flag_cleared` | A problem that was flagged in another team's work was cleared since, and an entry on the docket tells of it. |
| `gap_otherwise` | Something that an entry says was missing from another team's work isn't missing now, or is missing for another reason. |
| To-do `stated_borne_out`, anew | Entry {entry} on the docket of edition {edition} says something that your team's record doesn't show any more. Take that entry back with a reason, or add an entry that says how things stand now. |
| `screen.project.entry-untrue-means`, anew | Each of these says something that your team's record doesn't show any more. Take the entry back with a reason, or add an entry that says how things stand now. |
| `deleted_for_cause`, anew | It, or a document that it came from, was deleted from what your team has published, because it is unlawful to hold. |
| `screen.case.deleted-let-in`, new | If that was a mistake, an owner of that case can let it be published again, with a reason, at the entry that deleted it. |

None says that anybody broke a rule. What an owner then writes goes through `wordsAccuse` (docket-signing prepare.ts) like every entry.

## 6. Races, copies, cases published before

- **It changes between preparing and signing.** `answersOwed` is asked as the entry is prepared. An entry that says "it holds" and is placed after it differs again is the docket's last word, so the difference is owed at once. The taking back of an entry does the same (`until`). No lock is needed, and none is added.
- **Two owners at once:** the first entry ends the other's To-do; the second's preparing is refused `nothing_owed`.
- **The pass that marks a calculation hasn't run yet:** the caller's own reading is asked live, so at most another owner sees the To-do for some minutes.
- **A copy of the team put back:** as with an outcome. Where a row of `ANSWERED` is lacking, nobody is told; where a later entry may say it, `listing_unsure_more` comes first.
- **Editions before the newest:** no To-do (`otherwise.edition`, owed.ts:120), as with outcomes. Their page leads to the newer edition.
- **Copies that others took** (a download, a print, another team's import) keep the entry as it was. The later entry has its own day and number; whoever checks the docket again finds it. Nothing can reach a print, and no screen says otherwise.

## 7. Cases

New files, small:
1. case-checks `test/late-no-more.test.ts` (plain): `noMore` by key. A flag gone, a flag open, a gap gone, one of another leg, one with another cause, a later "borne_out" key among those said, and an edition stated apart.
2. case-checks `test/workers/late-holds.cases.ts`: a calculation differs, an entry says so, the cause lapses: told with the right key and `of`. Without an entry, nothing. Stale for the whole record and not for this call: nothing.
3. docket-signing `test/workers/said-given.cases.ts`: the reader is given the keys of standing entries of that edition alone, and none of one taken back. Each way it ends is in `borne-out-owed` already and isn't written again.
4. case-checks, in `judging.cases.ts` beside `:417`: a rule held back by a deleted document has `by`; once it is let in, the rule isn't held by it.
5. ui/case `test/way-to-paper.test.ts`: a deleted document leads to the docket and not under "Look on the page of each"; beside another paper, each has its own way. `test/outcomes-why.test.ts`: the same of an outcome. `test/borne-out.test.ts`: a calculation with no act to name.

Old cases to bring up to date first: case-checks `test/late.test.ts` (the key's pattern and the call of `gapLate`) and `after.cases.ts:414` (the key has the edition).

**Suites due, once, at the joint:** slice/case-checks, slice/docket-signing, slice/case-check-forms, ui/case, ui/projects, edge/words. Types besides of slice/success-records and ui/matter, which read `OutcomeOut`.

## 8. Size, order, others' lines

Some 145 lines of code, 15 of words, 190 of tests. Two commits, which don't need each other: `nb37g643z` first, then `nayna2wx2`.
- **P2** changes late.ts:34-38 (`LEFT_OPEN`), slice-case-checks.ts:67 and `:181`, and `OutcomeOver` in the contract (`not_after`): beside these lines, none the same. src/owed.ts is alike on both. Build on main after P2.
- **S** touches none of these packages but edge/words (items.ts, screens.ts; other entries) and ui/projects (project.ts). Whichever lands second takes the other in.
- **Landing Y** compares numbers between editions (`nbydh7e3q`) in case-checks, and not in late.ts.

## 9. The same gap on other published things

| Published | Is somebody told once it isn't so? | What I propose |
|---|---|---|
| **An entry discloses a conflict in the record, and the conflict is settled** | **No.** `undisclosedPage` gives only conflicts still owed, and for a conflict `answeredOn` knows no "otherwise" (conflicts.ts:464). The docket goes on saying that the record contradicts a finding about an office | A notice of its own on slice/docket-signing, weight 3. Not here: who may be told that a hidden side was settled wants a paper, and the contract has no room until it is divided or cut |
| An edition itself says that a conflict is unsettled or a flag is open | No. It is true of its day | None: `ar00xf` leaves the edition, and a later one resolves it |
| An entry in an owner's own words that answers nothing | No, and no program could | Say it in the ruling (3) |
| An open flag on work that the edition rests on, once the question's leg was withdrawn | `acceptedWork` leaves it out for that caller (slice/import src/flags.ts), so the docket reads "owes nothing" | Arch's question 2 |
| A letter that was sent | Port's unit 6 | none here |
