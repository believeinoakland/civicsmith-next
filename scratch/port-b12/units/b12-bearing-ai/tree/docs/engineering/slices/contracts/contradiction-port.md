# `slice/contradiction`: report on the contract

22 December 2026, branch `claude/contract-contradiction`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist; the canon had its entry (`v08051`) already. It is scaffolded as the merged ones are: package file, project files, `CLAUDE.md` with its 3 keys generated, root reference, lockfile. `contract.ts` is written with `declare` items and no `src/`: the two sides; pairing; judging, by a member or the assistant; whether an AI is measured; a candidate, its weight, state and marks; recommended respects; the member's acts; the question a candidate becomes and its conclusion; conflicts with an unseen record; items; expunging; what a case discloses; and what other packages and the root take. The notes are `contradiction.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) do not apply in this mode. The package's `CLAUDE.md` and `contract.ts`, to be read first, did not exist.

**Tests.** None kept, dropped, added or run (`RULES.md` 6). For the build, from the old `test/m/contradiction` (named by file and requirement; not read line by line):
- carry over: `pairs` (each rule, what is not formed, the bound), `propose` (every refusal; a second judgment writes nothing), `present` (weight, state, marks), `acts`, `projects` (the unseen conflict, asking, naming, responses), `measures`, `flag`, and the gate's corpus with its recorded runs;
- drop: `declared-ops`, `factory`, `words`, the prompt's packaging, the weight told in an unseen conflict;
- new: each answer equal, field by field, with no hidden project on the other side, one, and three; a private matter told of as any hidden project, and waited for only as `ConflictAsking` says; a side held no longer and its return, the duty standing throughout; reopening; a question set aside giving its duty back; a duty without a project; two last askings at once; a member's judgment over the machine's "no conflict"; a machine's "record" on two sources refused; expunging a document and what showed a difference.

**Checked.** The package type-checks, once also with unused names refused, and `biome check` is clean. Every cited title was read from the canon while writing. No other package was changed, so none was type-checked.

**Contract changes elsewhere.** None made while writing; two small ones at the landing, below. Asked for in `contradiction.md`. These block part of the code:
- `slice/inquiry` (used by no code yet; `slice/steps`, `case-drafts` and `import` are being written against it): `openFor` takes legs; a typed read of a question's held claims; projects' conclusions without sight, with their changes in the feed.
- `kernel/authority`: whether a project is a member's own private matter.
- `slice/assistant`, not written: fills `registerMeasured`.

One smaller one should not wait: `slice/case-document`'s `DisclosedContradiction` can't state what `kz6rn4` and `w6sevv` ask, and the format is permanent once a case is published.

**Can be built now:** flagging, reading, marks, the acts on the spot, dismissing, reopening, recommendations by a member, `opposite_roles`, expunging.

**Notices.** The package has none open. No other package was changed, so none was taken.

**Decisions.** 20 that a member would meet (17 to 36) and 11 of structure, each with its tradeoff (as the Fixes below left them). Those that most deserve a second look: a member's word alone making a duty (17); a private matter not waited for (24); a project told that its side was found wrong and not why (27); an AI's unmeasured judgment refused and not kept (choice 9).

**Questions.** For Bob: none found. Technical: T1 to T7, each recommendation followed meanwhile, except that T1, T2, T4 and T6 depart from or add to the canon's words, so their folds come before the build.

**Provisional.** `nb602r` (open): the threshold is the one constant `FALSE_CONFLICTS_MAX`; the rules that wait for a test are the one list `KEYS_AWAITING_TEST`.

**Not read.** The old source but for `derive.mjs` and the head of `contradiction.mjs`: behaviour comes from its requirements, read whole, and its two design documents. Of the contracts it rests on, the parts used here. The specifications not at all. `slice/steps`, `case-drafts`, `import`, `registers`, `understanding`, `determinations`, `projects` and `assistant` have no contract on this branch: what is said of them is inference from the surveys.

**For the blind check, where a fault is likeliest:** what `unseenConflicts`, `askToResolve` and `named` tell of a hidden project; an item shown "where the member may learn of no project"; a state read otherwise by who may not see the question; the order that decides a state; `conflictsToDisclose` and `whole` where a private matter is left out; evidence somebody can't see; a candidate over a side limited to a project; `concludeCandidate` landing with `concludeFor`.

## Fixes

22 December 2026, from `contradiction-verify.md`. 25 findings: 25 fixed (V19 but for one part), none rejected whole. The package has no code, so no test can catch any; the type-check and `biome check` pass, and the tests to write are named below. Where this section and the text above differ, this section holds.

- **V1, fixed.** `askToResolve`, `respondToConflict` and `conflictResponses` serve a member who sees both sides too, for each of their projects; `CandidateShown.asking` tells them how it stands. It is offered only where not every member may see both sides, so it says nothing of a hidden project resting on what all can see.
- **V2, fixed.** A member's flag or `record` judgment makes an undetermined lead of the team's own claims a duty (`saidToConflict`). `dismissLead` refuses "real, not pursued now" there (`real_in_the_record`).
- **V3, fixed.** Hiding a version changes nothing here: display alone.
- **V4, fixed.** No state `lapsed`. A duty stands until a member's act; `held` says which sides are held; `sayOneIsWrong` ends it in one step, on a conclusion too once its project has left it.
- **V5, fixed.** By V4: the latest act decides, and marks hold on a side held no longer.
- **V6, fixed.** By V4: disclosure goes by the pinned version.
- **V7, fixed.** `conflictsToDisclose` takes the publishing project and covers its conclusions, on the finding and under a leg. A mark on a claim holds for conclusions on that version; one on a conclusion is that conclusion's alone.
- **V8, fixed.** A private matter is stated at publication as any unseen record is: `w6sevv` excepts none. `otherLimited` tells a publisher who sees the other side that the case must not show it.
- **V9, fixed.** Said in `ConflictAsking`: it holds a side as any hidden project does, is named only if its member asks, and is not waited for where it only rests on what others may see. `everyoneAsked` is never true for one that asked alone.
- **V10, fixed.** `run` is gone from `Raised`, for everybody.
- **V11, fixed.** What a run over a hidden project judged stays there until a member acts on it; anyone else judging the pair is answered as if it were new.
- **V12, fixed.** An unseen conflict is a To-do that can't be muted.
- **V13, fixed.** A member of the project may expunge its asking and responses without seeing the other side.
- **V14, fixed.** `two_opinions` carries what is said beside each side, and gives the mark `qualified` with no difference.
- **V15, fixed.** `CandidateShown.joined` gives the key, what it joined them through and each side's role; `Pair` too.
- **V16, fixed.** `RESPECTS_NAMED_MIN`, `null` until Bob sets it after the first measuring run (`nyh9e4`); until then no recommendation of an AI is held. Measured over nothing is not passed.
- **V17, fixed.** The project is told that it ended, and whether its own side was found wrong (`standing`, the mark `found_wrong_unseen`), never who or why; its exchange stays readable.
- **V18, fixed.** The answer is paged, with no limit on the pages. What can't be read is said in the case and doesn't stop it.
- **V19, fixed but for one part.** `SidesOne` covers a claim and a conclusion on it, the same words, an amount and its passage, a rule and its passage. Rejected: passages that only overlap. Each says something the other doesn't, and those parts can conflict (`qbpers`); at worst it is a lead somebody dismisses.
- **V20, fixed.** Withdrawn, out of use or no longer held: the candidate stays, the side marked not held (`y69pab`). `forgetContradicted` reaches amounts and rules read from the document, and every word on the candidate.
- **V21, fixed.** The tuple's members are named; `unjudged` became `no_member_acted`; a door leaves out what would be refused; a plurality with both sides seen is said to be in no kind.
- **V22, fixed.** `KindUnfit`, with the condition for each kind.
- **V23, fixed.** `liesAt`: the project's questions and legs that rest on the side, at most 20 the member may see.
- **V24, fixed.** The assistant is given neither mark about an unseen record.
- **V25, fixed.** `Pair.noConflict` says who judged, which label, when and why; a member's flag stands over it.

**Contract changes.** All in `slice/contradiction`, for the findings named. No other package's contract imports it, so none is affected and none was type-checked. New: `JoinedBy`, `SideRole`, `JudgedNoConflict`, `RESPECTS_NAMED_MIN`, `AskingOf`, `ConflictAsking`, `LiesAt`, `SideNotHeld`, `RealInTheRecord`, `KindUnfit`, `ConflictEnded`. Gone: `CandidateLapsed`, the state `lapsed`. Changed: `Pair`, `Raised`, `CandidateShown`, `SideMark`, `Resolution`, `UnseenConflict`, `CandidateCode`, `CONTRADICTION_ITEMS`, `ToDisclose`, `Disclosures`, `conflictsToDisclose`, `askToResolve`'s answer, `ContradictionChanged`.

**Tests the build owes for these:** a member of both projects, and one who sees both sides, asking for each; an asking alone, with and without a hidden project resting on the same side, answered alike; an undetermined pair of claims flagged, then dismissed as real and refused; a version hidden, rejected and accepted again with its duty standing; a pair a hidden run judged, read, counted, paired, marked and flagged by an outsider as if new; an unseen conflict ended each way; a finding with 201 conflicts; an expunging by a member who sees one side; each kind on each sort of side.

**For the coordinator.** One effect of following DEC-85's words (V8): a member who acts on a conflict inside their own private matter causes the other project, and later its published case, to say it conflicts with "a record not shown". Nothing of the matter is told. If Bob would except a private matter, the place is `ConflictAsking` and `conflictsToDisclose`.

## Landing

22 December 2026. `origin/main` merged in with no conflict; the lockfile needed no change. The whole tree type-checks and Biome is clean. No package was changed on both sides.

**Made in other packages, both settled:** `slice/basis` refuses a candidate's id (`CTD`) as a leg by the name "lead" (`gy0ky6`), with its case in `targets.test.ts`, the only tests run; `capture.md` names this package as the filler of `registerContested`.

**Left listed in `contradiction.md`:** everything else. The four that block part of the code are new reads or a new argument of `slice/inquiry` and `kernel/authority`, and `slice/assistant`, which isn't written. `DisclosedContradiction` is a change of the published format, its words, its checks and the checker together: it goes to a unit of its own, before `slice/case-preparation` is built and before any case is published.

**For Bob:** none, so no `FOR-BOB` file. The effect told of under "For the coordinator" follows `w6sevv` and `pqp2ac` as they stand.

**Notices:** none open on `slice/contradiction`. The two on `slice/basis` (`declareIdKind`, `parseId`: an optional argument for an earlier form's slug) were read against `src/values.ts` and need no change: it asks each kind by the value's own slug, for both forms.

### Text for a harvest map §6 item

**The contract of contradictions in the record** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/contradiction.md`, whose numbers are given here, each with its tradeoff there).
- (a) *Judging.* A member may judge a pair or flag any two things without AI (17). Two of the team's own claims that conflict are a duty, anything with a source on one side a lead (18). An undetermined pair of claims is a lead until a member says they do conflict (25). *Tradeoff:* one member's word makes a duty for others; anyone who sees both sides can settle it in one act.
- (b) *Settling.* Any contributing member who sees both sides may act (19), and what was settled on the spot can be reopened with a reason (20). A lead is only taken up or dismissed (23). Between two projects' conclusions a named difference needs no evidence (22). A question set aside gives the conflict back (31). A duty stands until a member acts, whatever became of its sides (16a). *Tradeoff:* two members can undo each other, on the record.
- (c) *Records a member can't see.* The project is told on its own side only, nothing of the conflict's kind (28), and at the end only that it ended and whether its own side was found wrong (27). A member's private matter that only rests on what others may see is not waited for unless it asks (24). At publication it is stated as any unseen record is (16). Asking can't be taken back (29). *Tradeoff:* less to go on, so that nothing hidden is told.
- (d) *The assistant.* An unmeasured AI's judgment is refused, not kept hidden (structure 9). What it is told stands in the contract with its digest (structure 8). A machine's lead alone doesn't make a document contested (30). *Tradeoff:* a run may be paid for and refused, so the assistant asks first.
- (e) *Shape.* A side is named and not copied; a candidate has an id drawn at random, so that nobody can test guesses against it; two sides have one candidate, whichever rule paired them; pairs are formed from an index (structure 1, 2, 3, 6). A candidate's id is never a leg, by the name "lead" (`gy0ky6`). *Tradeoff:* the index may lag by a moment.
- (f) *Folds owed before the build,* technical questions T1, T2, T4 and T6: the six pairing rules; "or what a rule says" in `sgy3p3`; the private matter in `pqp2ac`; the three reasons to dismiss, the respects of two conclusions, reopening, and a superseded side named wrong. T3, T5 and T7 are clarifications and links.
