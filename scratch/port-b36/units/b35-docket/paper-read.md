# Reader's findings on paper.md (`nb37g643z`, `nayna2wx2`). This governs over the paper

Read blind first (my own list, at the end), then compared. By reading alone at origin/claude/br-p2-joint (7ba194d91b), with br-p1-u7 under it; nothing was run, no code changed. Lines are those of br-p2-joint. **READY TO BUILD, as amended here, on main after P2.** arch-answers.md governs over this file; nothing in it conflicts with it (§6). Where this file is silent the paper stands.

## 1. What must change

### F1 (weighs). The keys stay as they are; an entry answers for its own edition alone
The paper's second fault is real: an entry on edition 1 silences the same calculation on edition 2 (`answeredOn`, docket-signing src/conflicts.ts:436-480, reads `ANSWERED` by case alone). Its cure, the edition at the end of each key (ruling 9), is overruled. It makes every entry from before count anew, rests on "no team has published yet", and mends only the keys somebody thought of. `ANSWERED` has the edition in each row already (tables.ts:79, indexed by case and edition). So:
- `answeredOn`'s argument for a late one becomes `{ late, of?, edition }`, and its query gets `AND edition = ${what.edition}`. The query for a conflict (`finding`, `candidate`) stays: that one answers for the whole case, as the contract says.
- `otherwise` then always is of that edition. In src/owed.ts:120 the comparison `otherwise.edition !== ref.edition` goes, and `edition` from `last` and `otherwise` with it. owed.ts:115 passes `edition: ref.edition`.
- src/unsure.ts:279-282: the comment says that an entry answers for its whole case. Make it "a conflict is answered for the whole case, so one on an earlier edition counts". The code stays: of a late one it errs toward "the docket may say so already", and only after a copy was put back.
- Contract, `LateDisclosure`, last sentence ("What answers a key answers it for every later edition, so a key of what each edition states anew has the edition in it"): "What answers a key answers it for the edition that its entry is on, and for no later one." It is shorter, which the contract needs.
- An act's key keeps its edition (`act_withdrawn <id> <edition>`): harmless, and its tests stand.
- Nothing signed before is owed anew. For-arch's question 3 falls away, and so does "the builder has to stop".

Outcomes need nothing: one carried belongs to one edition (success-records src/outcomes.ts:79-83) and a rule's has the edition in its id (rules-over.ts:181).

### F2 (weighs). "Holds again" is asked in three sights, not two
Ruling 4 asks the call and the whole record, and says that while a mark stands for anybody nobody is told. That is true of marks that *figures read otherwise* (`marksRead`, substrate/analysis src/calculations.ts:1065). It isn't true of a table that *superseded* an input. Such a mark goes by what the whole record sees and lapses there (`askedAnew`, `tableCauses`), while whoever doesn't see the paper that undid it still reads the calculation as stale (`movedFor`, :1274). Owner B, who sees that paper, would be told to take back what owner A is owed, and A would be owed it again, without end. The contract of `LateDisclosure` forbids just that ("only where what all of the project see bears that out too").

So a calculation is told as differing no more only where **all three** hold:
1. the call reads it (`calculationIn(state, { of: ctx }, id)`), and it is neither `stale` nor `differs`;
2. the whole record does (`{ wholeWithin: ctx }`), with the same answer;
3. the project's own sight doesn't read it as `stale` or `differs`: `calculationForCase(state.given.analysis, ownSightOfRules(state, document.project), id)`, asked directly as src/calculations.ts:214 does, not through `calculationIn`. Where that sight can't read the calculation at all, 1 and 2 decide.

2 and 3 are asked only where `said` has the key. What is left: two owners, each with a limited paper that the other lacks, could still each be told otherwise; and where the record holds a reading of some other project that stands, nobody is told. Say both in the ruling.

A flag and a gap need no third sight: whether one is open doesn't depend on who asks, once asked by `state.given.whole()` (slice/import src/flags.ts, `citing`; acceptances.ts:254). The whole sight is *needed* for the flag: an owner whose question's leg was withdrawn gets an empty list from `acceptedWork`, which would read as "cleared".

### F3 (weighs). Words that claim more than is known
- **`calculation_differs` itself** (edge/words slice-case-checks.ts:32) says "comes to something else now". It is told of `stale` too, which says only that an input reads otherwise; nobody has worked anything out again, and the result may be the same. An owner is led by it to sign that in public, of a case about an office. Anew: "The calculation {calculation} can't be relied on as the edition has it: something that it was worked out from reads otherwise now, or it came to something else when it was worked out again."
- `calculation_holds` as a code says what ruling 5 forbids. The code is **`difference_gone`**: "Nothing in your team's record shows any more that the calculation {calculation} reads otherwise than the edition has it, and an entry on the docket tells of a difference."
- `flag_cleared`: it is the flag that was cleared, not the problem. "A flag on another team's work that the edition rests on was cleared since, and an entry on the docket tells of it."
- `gap_otherwise`: as the paper has it.
- To-do `stated_borne_out`: a docket is the case's and not an edition's. "Entry {entry} on the docket says something of edition {edition} that your team's record doesn't show any more. Take that entry back with a reason, or add an entry that says how things stand now." It is right for an act too.
- `deleted_for_cause`: `unlawfulOver` (slice/public-docket contract.ts:996) also answers for other copies with the same bytes and for an archive. "It, another copy of it or a file that it came from was deleted from what your team has published, because it is unlawful to hold."
- `screen.project.entry-untrue-means`, `screen.case.deleted-let-in`: as the paper has them. The latter ends "... at the entry that deleted it, on the docket of that case", since it may stand without a way (F5).

### F4 (weighs for the build). A caller that the paper misses
`test/workers/borne-out-told.cases.ts:24-26` of case-checks calls `lateDisclosuresOf(...)(ctx, at)`: give it `[]` as the third argument. Made-up readers in docket-signing's tests take fewer arguments and need nothing. With F1 `test/late.test.ts` and `after.cases.ts:414` stay as they are; the paper's "old cases to bring up to date" is this one alone. Before the first run, look in `family.cases.ts` (:360-380, :600-665) for a late one answered on edition 1 and expected to count on edition 2; I found none.

### F5 (small). `nayna2wx2`
- `outWhy` is called twice. At case-outcomes.ts:98 `out` comes from slice/success-records and never has `by`. So: wherever the reason is `deleted_for_cause`, the sentence `deleted-let-in`; the way only where `by` is there.
- `OutcomeOut.by`, comment: "only in a notice of the owners' check, and left out where somebody just let it in".
- `deleted.ts` takes the place of `isUnlawful` in moved.ts:154. **left-out.ts stays as it is**: nobody asked for that.
- ui/matter src/carrying.ts:105 (`causeOut`) shows the same reason's words: they change with edge/words, and nothing else is due there.

## 2. What to build, in order

**Commit 1, `nb37g643z`.**

docket-signing:
1. contract: F1's sentence; at "One that reads `borne_out`": "...or what an entry told, such as a calculation that differs, isn't so any more, with `says` `null`"; `LateDisclosures` gets `said: readonly string[]`, "each key that an entry on that edition which stands answers, by which it tells what isn't so any more". Hold the file under 100,000 bytes (99,328 now).
2. conflicts.ts, unsure.ts (comment): F1.
3. owed.ts: `saidOn(state, ref)`: `late` of `ANSWERED` by case and edition, not null, ordered by entry, less those for which `takenBackBy` answers an entry. `othersOf` gives it as the third argument. It is read before the wait, and `answeredOn` after it, so an entry placed between is counted rightly.

case-checks, src/late.ts:
1. `lateDisclosuresOf` takes `(ctx, at, said)`.
2. A calculation that differs: as today, with `of` equal to its key `calculation_differs <id>`. One that doesn't, where `said` has that key and F2's three hold: key `calculation_differs <id> borne_out`, the same `of`, code `difference_gone`, values `{ calculation }`, `stated: { says: null, reads: "borne_out" }`, `since` the edition's `publishedAt` (docket-signing moves it up to the entry's day).
3. `ofAnother`: each open flag and each gap as today, with `of` equal to its key. Then, for each thing that `said` names of this finding and leg and that isn't there now, the same with `borne_out`: `flag_cleared`, values `{ finding, leg, issue }`; `gap_otherwise`, values `{ finding, leg }`.
4. What is there now: the ids of `openIssues` of `acceptedWork(importing, state.given.whole(), ref)`, asked only where `said` has a flag of that leg; and the digests of **all** `missing` and `caveats` of the leg, whether the edition states them or not and whether their words were expunged or not. Never the lists already thinned for what is late.
5. `noMore(said, start, now)`, exported and pure: of the keys that begin with `start` (`issue_flagged <finding> <leg> `, with the space at its end, so that leg 1 isn't leg 10), what stands up to the next space, once each, less `now`. So a key with ` borne_out` at its end is read as the same thing.
6. Where no acceptance is in force, or the whole sight is refused, nothing is told beyond today's `acceptance_ended` or `null`.
7. contract: the three codes, with the paper's comment; `calculation_holds` there reads `difference_gone`.

edge/words: F3. ui/case and ui/projects: no code for this commit.

**Commit 2, `nayna2wx2`:** the paper's §3 (case-check-forms), §4 (deleted.ts, notices.ts, ui/case) and §5, with F3 and F5.

**Cases:** the paper's §7, with these changes. In 1, keys without an edition, and legs 1 and 10. In 2, one more: the call and the whole record read it as standing and the project's own sight doesn't, and nothing is told. In 3, one more: an entry on edition 1 answers the key, edition 2 is published, the same is told again, and **it is owed**. In 5, an outcome with the reason and no `by`: the sentence without a way. Suites and types as the paper lists them.

## 3. The questions asked

| Question | Answer |
|---|---|
| Can anything untrue still stand with nobody told? | Of these three kinds, not for an owner who can be told, but for F2's two rests. Otherwise yes: §4 |
| A To-do that nobody can end, or that comes back for ever? | Not after F2. Each ends by a taking back or an entry; `borne_out` is never owed where nothing is said, and a taken-back `borne_out` brings back the To-do on the first entry alone |
| A race between signing and a change? | None that weighs. An entry not yet kept is gathered anew (`nothing_owed`); one already signed goes on (prepare.ts, `gather`, `signed`) and is then the docket's last word, so what differs from it is owed at once |
| Two owners | The second is refused `nothing_owed`. If one takes back and the other adds, both stand and nothing untrue is left |
| Does the public see anything change by itself? | No. No path writes an entry |
| Entries and editions from before | Count as they did (F1). An entry on an older edition brings no To-do once a newer one stands, as with outcomes |
| A key that silences a later difference? | Across editions: mended by F1 for every kind. **Within one edition it can:** a calculation whose input changes a second time keeps its key, so an entry that gives a figure may be out of date. The record doesn't know the new figure, since nothing recomputes by itself. Said in the ruling, not built |
| What is smaller and as true? | F1. `said` as a third argument is the least that works for a gap, which leaves no row |

## 4. The gaps left out

1. **An entry tells of a conflict that is settled since.** It may wait for its own paper: who may learn that a hidden side was settled is a real question, and the contract has no room. But **weight 2, not 3**: it is word for word what `nm1svmrq5` was given 2 for (untrue, in public, of an office), to be done before a first case is published. It can't stand longer than that, and `ar00xf` must say meanwhile that it isn't built, as the paper's fold does.
2. **An open flag goes silent once the leg is withdrawn.** It may stand as a notice, weight 4 as proposed. With F2 it can't make this unit say "cleared" wrongly.
3. **One that the paper lacks:** a first-shelf entry of kind `outcome` (a success, a harm addressed, a cure: slice/public-docket contract.ts:708, filed by slice/docket) is the team's free words, tied to no record. If that outcome falls, nobody is told. As with an entry that answers nothing, no program can know it today. Name it in ruling 3's tradeoff; no notice unless Arch wants the tie.

## 5. The paper's rulings

Agreed: 1, 2, 3 (with §4.3 in its tradeoff), 5, 6, 7, 8, 10, 11. **4 amended** (F2). **9 overruled** (F1). **12 amended** in its words (F3): three cases, not two. On 11: the contract of `unlawfulOver` says that no reader is told that the document given is the one deleted. The words keep to that by never saying which of the three it was, and a finding's fault names the entry already.

## 6. for-arch.md, and Arch's answers (arch-answers.md, which governs over this file)

Arch answered while I read: folds 1, 2 and 3 and the ruling yes, one landing as item 1436 after P2, questions 1 and 2 raised as notices. I agree with each fold and with all four questions; nothing in them is Bob's. What F1 to F3 do to them, for Arch to take in with the folds:
- **Fold 2 (`5zc3q9`):** Arch's "a calculation, a flag, a gap or an act" is true as it stands. With F1 it is true of an outcome as well, so "an outcome" could be put in; that is Arch's to say.
- **Question 3:** Arch allows the keys to get the edition. With F1 they don't need it, nothing signed before counts anew, and the check whether a team has published falls away.
- **Fold 1:** "a calculation that differed" may stand; after F3 "that was told to read otherwise" is nearer.
- **The ruling:** with 4, 9 and 12 as §5 here has them, and F2's two rests and §3's second change within one edition among the tradeoffs.
- **The notice on a settled conflict** stands at weight 3. I would give 2, as `nm1svmrq5` had; the time set, before a first case is published, is what matters and is the same.

## 7. My own list, made before the paper

| What the public reads | How it becomes untrue | Who is told | Key | What the key can silence |
|---|---|---|---|---|
| An outcome or an act is over | the record bears it out again | owners, since P1 | `outcome_over`, `act_withdrawn` | nothing: `of` |
| A calculation differs | an input reads as before, or a recompute agrees | nobody | `calculation_differs <id>` | the same on a later edition (F1); a second change (§3) |
| A flag on another team's work | it is cleared | nobody | `issue_flagged <finding> <leg> <flag>` | a later edition (F1) |
| A gap in another team's work | it came, or has another cause | nobody | `gap_found <finding> <leg> <digest>` | a later edition (F1) |
| A conflict in the record | it is settled, purged or expunged | nobody | the finding and the candidate | its being settled (§4.1) |
| Free words, or an `outcome` entry | anything | nobody | none | all of it (§4.3) |
| A new edition is quoted, a response is listed | taken back, or the filing's own rules | owners | the number, the filing | nothing found |
| A document was deleted for cause | an owner lets it in again | members, at the entry | the entry | nothing; not part of this unit |
