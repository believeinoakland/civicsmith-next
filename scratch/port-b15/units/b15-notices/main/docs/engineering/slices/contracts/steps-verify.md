# `slice/steps`: blind check of the contract

22 December 2026, commit `e46402ac` on `claude/contract-steps`. Read: the package's keys and every entry cited in `contract.ts`, the four standards groups, `contract.ts`, the notes, the parts used of the contracts it rests on, and the old requirements and investigation document. No package test exists or was run. One type probe was compiled outside the repository; where it is cited, it confirmed the claim.

**Held up:** every citation's title matches the canon and every cited entry is settled; `biome check` passes; no open notice; no old id, TODO or SQL; clock and randomness are passed in; no act of the system judges an outcome or moves a question's strength; the assistant is admitted to no authored act.

## Defects

### V1 · defect · `packages/slice/steps/contract.ts:258-264`

`StepDoer.run` is `null` in exactly one case, a run over a hidden project, so the null itself says that a hidden project exists and worked on this step, with the name of the member who started the run (`startedBy`) beside it.

*Evidence:* A team question's step is handed to a run over hidden project P. Every member reads `{by:"system", run:null, startedBy:"ana"}`; for a run over a question or a discoverable project the run is named. `slice/inquiry` words its own null as covering both "none" and "may not learn of it" (inquiry/contract.ts:1217). The package's own rule 3 (CLAUDE.md) and the header (lines 15-16) promise the opposite.

*Breaks:* m3nb22, ccqk4y, 1249ha, 5cnh6y; old steps R3 ("the same whether taken in a hidden project or in none")

### V2 · defect · `packages/slice/steps/contract.ts:295-301, 1188-1198, 1042-1044`

A day held by an action the caller may not see is told to them (`heldByAction: true`), and the overdue report is then withheld from them. `ActionReader.holdsDay(step, day)` takes no context, so steps cannot do otherwise.

*Evidence:* A hidden project's action holds the day of a step on a team question. Every member reads `heldByAction: true`; when the day passes, nobody outside the project is told by either clock. Creating the hidden action changes an outsider's answer. Probe: `Parameters<ActionReader["holdsDay"]>` has length 2, neither a context.

*Breaks:* m3nb22, yw3b6b; 2227vx (an overdue one is reported once); xenz0n

### V3 · defect · `packages/slice/steps/contract.ts:277-285`

`OutcomeShown.foundSince` is not taken through the call's sight: "whether something the step looked for has been found since it was judged". A find the caller may not see turns it true. `foundLater` (line 322) does say "that the call may see".

*Evidence:* A document limited to project P answers a team step's absent look. A member outside P reads `foundLater: null` and `foundSince: true`, and so learns that something hidden was found.

*Breaks:* m3nb22; the header, lines 13-15

### V4 · defect · `packages/slice/steps/contract.ts:250-256, 249, 418-423`

`referStep` can refuse because of a question the caller may not see, so the refusal tells of it. `seen_apart` is judged over all the step's questions, and `questions_over` counts them all.

*Evidence:* A step serves Q1 and Q2, both limited to one private project. The asker opens Q1 (`makeTeamQuestion`). The team now sees the step, on Q1 only. A member refers team question Q3 to it: Q2 is limited and Q3 is not, so the answer is `seen_apart`, though both questions the member can see are the team's. Nothing says what a step is after one of its questions is opened, though `seen_apart` exists to stop that state.

*Breaks:* yw3b6b, m3nb22, m9mq7p

### V5 · defect · `packages/slice/steps/contract.ts:674-679, 687, 331-336, 703-705`

A wait on something the caller may not see is shown with `null` and its live state, not left out. It says that a hidden step or action exists and when it ends or is set aside. The `waiting` flag of every list says the same.

*Evidence:* `awaited_narrower` is judged only when the wait is set. Steps A and B serve private questions QA and QB of one project, and A waits for B. QA is opened: every member reads on A `{on:"step", step:null}`, state `waiting`, later `met` or `stuck`. An action whose project is made hidden later does the same. The refusal's own reason, that the wait "would tell them of it", then holds of the read.

*Breaks:* m3nb22, yw3b6b; the header ("left out of every list and count")

### V6 · defect · `packages/slice/steps/contract.ts:1188-1198, 703-705, 711-716`

The central case of `tbh9sh`, a step waiting for a records request, cannot be judged outside the team's sight. `awaited_narrower` promises to compare who sees the step with who sees the action, and the slot offers only `seen(ctx)` and `seenByAll`.

*Evidence:* A step in project P waits for P's own request. The same people see both, but `seenByAll` is false, so steps must either refuse a wait that tells nobody anything, or allow one it cannot check. The same holds for a step on a question limited to P. The slot needs the action's project, or a comparison with the step's place. Probe: `keyof ActionReader` is `seen | seenByAll | answered | holdsDay`.

*Breaks:* tbh9sh, 981gac; a promise no implementation can keep

### V7 · defect · `packages/slice/steps/contract.ts:441-456`

`step_worked_on` is refused for a find or a cost recorded on a step nobody started, whether or not the caller may see the find. The refusal then tells of it.

*Evidence:* A member of P ties a document limited to P to a planned team step. A member outside P sees `state: planned`, no product and no cost, and `deleteStep` answers `step_worked_on`. The one thing left that explains it is something hidden.

*Breaks:* m3nb22; the header; tq4y33

### V8 · defect · `packages/slice/steps/contract.ts:1100-1116, 1106-1107, 537-551, 1119-1125`

Which looks are a step's, when a run does it, is contradictory. `handToRun` gives the run's looks to the step "until the run ends", which reads as taking them away afterwards, while `StepLook` says that a look a run made for a step is there. Nothing ties a look to one step: a run may do several (`runLeft` ends "each step the system was doing in it"), so every look belongs to all of them.

*Evidence:* One run does S1 and S2. An absent look made for S1 shows on S2 as well, and its later find is brought to S2's questions. If a member takes S1 over, what the run looks for afterwards still counts as S1's until the run ends. The log requires the authority `run`, so steps alone could keep which step a look was for, and offers no item for it.

*Breaks:* n52q25 (what a step produced stays), txwjk4, ysgr1e

### V9 · defect · `packages/slice/steps/contract.ts:1049-1052, 159-165`

The same find is told to a member several times: the item is one for each look answered, not for each find.

*Evidence:* A step records "looked, absent" at one address in March, April and May. In June the document is captured. `answeredAfter` answers each of the three earlier looks ("a look that found its subject absent … is answered once"), so each follower gets three Noticed items about one document. Two steps on one question that looked for it double that.

*Breaks:* n6g1rj ("once each"). Old steps R23 keyed each entry by step and later observation, not by earlier look

### V10 · defect · `packages/slice/steps/contract.ts:1042-1044, 290-299, 732, 503-505`

An overdue item can be raised for a step that was set aside, and all three acts it offers are then refused.

*Evidence:* The item is for "a step whose day has passed with the step not ended", and `StepDay.stands` reads `past` likewise. `set_aside` is a state apart from `ended` (line 270). `endStep`, `setStepDay` and `setStepAside` each refuse a set-aside step with `step_closed`.

*Breaks:* 13278s (a Status item in the queue is actionable), 2227vx

### V11 · defect · `packages/slice/steps/contract.ts:545, 532-551, 1007`

`StepLook.subject` is `AsData<LookSubject>`, which has no way to say that words were expunged. Once `expungeWords` removes a described subject's words from the log, the step must go on showing its own copy or answer something untrue. `expungeFromStep` leaves those words to "the log's own act", which does not reach the copy steps keeps to hand over.

*Evidence:* Type probe: `{kind:"described", words:null}` is assignable to the log's `SubjectSeen` and not to `StepLook["subject"]`. A look not yet taken by the log, or refused by it, has no `LookId`, so no act at all removes its words.

*Breaks:* 2tmbhk (an expunging removes the rows from live state and history), etn4a5

### V12 · defect · `packages/slice/steps/contract.ts:1003-1025, 922-924, 990-997`

A proposed step that was declined or never taken up cannot be expunged. `expungeFromStep` needs a step, and reaches only "a proposal about the step"; a proposal for a new step is about none. The reason given on declining has no route either.

*Evidence:* The assistant proposes a step whose `work` or `why` holds what may not be held. A member declines it. The proposal is kept (`b386fv`), and its id fits no expunging act in the package. `slice/inquiry` reaches a suggestion "held or set aside" by its proposal's id (inquiry/contract.ts:1874-1876).

*Breaks:* 9vk4q9, etn4a5 ("Silent retention is never the answer"), 2tmbhk

### V13 · defect · `packages/slice/steps/contract.ts:93-101`

The purge promised cannot be done by the store, and part of it would destroy shared work. (a) "A purge of a question [clears] its place in each step, and the step with its last question": a purge clears rows by one bundle column and runs no package's code, so it cannot tell a last question. (b) "A purge of a project clears the steps taken in it": `takenIn` uses the same words for steps on team questions.

*Evidence:* `TableDeclaration.bundleColumn` is one column (kernel/store/contract.ts:282) and `purge` clears "those whose bundle column names the bundle" (841-842). Read with line 319, purging P deletes a step on a team question that other projects refer to. Old R22 kept this to "project-placed steps".

*Breaks:* qyq0pc, n52q25; kernel/store's `purge`

### V14 · defect · `packages/slice/steps/contract.ts:1077, 1079-1090, 1110-1116, 680-683`

Three items answer at once what can only be read by waiting. `stepOf`, `workLeft` and `handToRun` are synchronous and answer whether a step waits, which for a document depends on what has come from an address that the call may see. The one read of that, `heldAt`, is an op, and `call` answers a promise. `handToRun` may also be inside another package's open transaction.

*Evidence:* steps.md names `heldAt` as what serves a wait for an address. No item of `intake/capture` that takes the `Capturing` handle answers by address under a call's sight. Either the three items answer promises, or `waiting` leaves document waits out, or capture offers a synchronous read, which steps.md does not ask for.

*Breaks:* kernel/ops `call` (contract.ts:635-640), intake/capture `heldAt` (1353); a promise no implementation can keep

### V15 · defect · `packages/slice/steps/contract.ts:1005-1009`

Whether an expunging waits for a litigation hold depends on "the step's project", which is undefined for a step on questions. If it is the project the step was taken in, a refusal differs between a step taken in a hidden project and one taken in none.

*Evidence:* A hold stands on Q alone. A step on a team question taken in no project is covered by any hold, so the confidential ground is refused. The same step taken in hidden P is asked of P alone, and goes through. The member learns that the step has a project it does not show.

*Breaks:* The header, lines 15-16; ccqk4y; 5qbxm3 (what belongs to no document, project, action or case is covered while any hold stands)

## Gaps

### V16 · gap · `packages/slice/steps/contract.ts:850-880, 509-517`

The history cannot show what an outcome was, though `judgeOutcome` promises "the earlier ones staying in the history". `StepAct` has no field for the outcome, the day, the cost, what was awaited or what was tied.

*Evidence:* "helped", revised to "dead_end", reads as two `outcome_judged` acts with a question and a note and no value, and the first judgment is lost to every reader. `day_set` and `cost_added` name no day or amount, and `removeStepCost` promises "its history keeping it". Probe: `keyof StepAct` is `act | did | by | at | wrote | question`.

*Breaks:* 5sa174, jehs3j, e4s6q4; old R5 ("each change kept with who and when")

### V17 · gap · `packages/slice/steps/contract.ts:922-924, 972-989, 381-411`

A step taken up from a proposal loses the project it was taken in. `planStep` takes `project`; `StepProposal` and `acceptStep` do not, though `acceptStep` "plans the step as `planStep` does".

*Evidence:* A member working in discoverable project P accepts a proposal on a team question. Nothing says whether `takenIn` is P, the run's project or `null`. The feed `stepsChangedAfter` gives its `project` from the same fact, so P's milestones and counted weeks miss it.

*Breaks:* emcsgr (with the project it was taken in, if not hidden), 1249ha, mdtadz

### V18 · gap · `packages/slice/steps/contract.ts:929-948, 318-321, 333`

What a member proposes is labeled the machine's. `proposeStep` admits a member's session, by which the member's route returns its work, and its promise is "holds it apart, labeled the machine's" whoever sent it. `StepListed.proposed` then says that the machine proposed the step.

*Evidence:* `askForSteps` sends the request to the member "who may do it"; what they send comes back through `proposeStep`. `OpenProposal.machine` can say `false`, and this doc comment says otherwise.

*Breaks:* 0xnnfv, 72p2gr; kernel/work `Proposed` ("reads who proposed from its call context's class")

### V19 · gap · `packages/slice/steps/contract.ts:445-456, 675-683`

Nothing says what becomes of a wait whose awaited step is deleted or purged. "Nothing of the step stays", yet other steps may wait for it, and `Awaited` has only `null` for "may not see". Neither `waiting`, `met`, `stuck` nor `undetermined` is defined for it.

*Evidence:* B waits for planned step A. A is deleted, which no refusal prevents. B then reads `waiting` for ever, or an undefined state, and `workLeft.awaited` stays true, so `slice/projects` never says that nothing is left.

*Breaks:* 981gac, psdvea

### V20 · gap · `packages/slice/steps/contract.ts:445-456`

Deleting a team step from its one question deletes the team's step. For a step placed on the team, the question must be named, and with no other question referring "nothing of the step stays", though the step also stands for the team.

*Evidence:* A team step planned by one member is referred to by one question of another's. Deleting it "from" that question removes the step for everybody. The rule removes "only this question's reference" where something else still holds the step.

*Breaks:* tq4y33, emcsgr

### V21 · gap · `packages/slice/steps/contract.ts:1042-1044`

An overdue step may be reported to nobody. It goes to who set the day and who does it, and to all who see it only where neither is an active member. Someone active who can no longer see the step still counts as told.

*Evidence:* In a project's step, the member who set the day, and does the step, leaves the project and stays on the team. The item is not shown to them, since it is "seen only by who may see the step", and the fallback does not apply.

*Breaks:* 2227vx (an overdue one is reported once)

### V22 · gap · `packages/slice/steps/contract.ts:1049-1051`

A member who stopped following a question is still told of its later finds if they did the step: the item goes to followers "and to the member who did the step", with no exception.

*Evidence:* `followQuestion(question, false)` answers `follows: false`, and the find arrives all the same. Neither the contract nor steps.md says so to the member; only muting is left.

*Breaks:* 0ffgc0 (each member may stop following a question)

### V23 · gap · `packages/slice/steps/contract.ts:825-848, 318-319`

Which steps `steps({of:"project"})` answers is not said: only those placed in the project, or also those on questions that were taken in it. The words "those taken in a project" are used of both.

*Evidence:* If both, the list tells who sees hidden P which question steps were taken in it, which rule 2 of CLAUDE.md and `takenIn` ("hidden, whoever asks") deny them. If only the first, a discoverable project's page misses the work done for it. The header's "answers as one taken in none, whoever asks" is likewise untrue of a step placed in a hidden project, whose `place` names it.

*Breaks:* ccqk4y, emcsgr

### V24 · gap · `packages/slice/steps/contract.ts:781-796, 807-817`

A shared cost already told, once one of its projects is made hidden, tells of the change. The project is "left out of it", so with two sharers the owner reads a shared cost that names their own project alone, beside messages signed by the other's owner. It is not said whether `writeToSharers` still reaches the owners of the project now hidden, or whether its owners may still write.

*Evidence:* A and B are told; B becomes hidden. A's owner reads `projects: [A]` with B's owner's messages. A shared cost is defined as two or more, so the single name is itself the sign.

*Breaks:* 26b6nt, yw3b6b, 1249ha

### V25 · gap · `packages/slice/steps/contract.ts:553-568, 1127-1137`

`recordProduct` promises nothing on being called again, or for a thing already tied by hand. It runs apart from the act that brought the thing in, so its caller has to repeat it after an interruption.

*Evidence:* The assistant commits a capture and is stopped before or after `recordProduct` answers. A repeat may tie it twice. `tieProduct` says "what is tied already is answered as it stands"; this item does not, nor whether `byHand` turns false, on which `tie_recorded` depends.

*Breaks:* 5awp35, p5p0rd, t6kyg6

### V26 · gap · `packages/slice/steps/contract.ts:906-914`

`followChoices` does not say that a question the caller can no longer see is left out.

*Evidence:* A member followed a question limited to P and has left P. The read promises "the questions the caller has chosen to follow", so it answers an id that every other read refuses. The header's rule covers a question of a step, not this list.

*Breaks:* yw3b6b, m3nb22

### V27 · gap · `packages/slice/steps/contract.ts:687-694, 711-716`

A wait on a step does not name the project it was set in, and `setStepWait` does not ask for it.

*Evidence:* `1249ha` lists a wait among what names the other project when it is discoverable. `slice/inquiry` does so for its own (`WaitShown.setIn`, inquiry/contract.ts:1969). The omission is not in steps.md; T4 speaks of the entry's links only.

*Breaks:* 1249ha, sfza3r

### V28 · gap · `docs/engineering/slices/contracts/steps.md:28 (item 15), steps-port.md:14`

Two departures from the investigation document Bob approved (K2417) are given as differences from the old code alone, while T1 relies on that same document. It says that a waiting step "shows what it is waiting on and opens when that is done"; item 15 lets it start. It says that a step's day carries its basis, "a law's clock, a meeting, or the member's own choice"; the contract drops the basis and calls every day "never a deadline of government" (contract.ts:289).

*Evidence:* docs/architecture/BIO_Investigation_v0_1.md:74-75 in the old repository, both marked [detail]. The canon entries 981gac and 2227vx are silent. The notes should name the source departed from, as T1 does, so that the coordinator can judge it.

*Breaks:* BIO_Investigation_v0_1.md §3; RULES.md 4

## Standards

### V29 · standard · `packages/slice/steps/contract.ts:534-537, 549`

The comment on `logged` contradicts the act. It is `null` "until the log has taken it, or where the looker's own words alone say what they did", but `recordStepLook` says every look is taken by the log a moment later. No second case is defined anywhere.

*Evidence:* A reader cannot tell what a lasting `null` means, nor what a step shows of a look the log refused (`carryLook` can refuse) or counted without a row.

*Breaks:* xh1y8s (a contract item's comment is its promise)

### V30 · standard · `packages/slice/steps/contract.ts:1033-1035`

`FoundLaterCode` has two codes and one meaning: "that something a step looked for is there now; and how it is known, by the later look of the same thing". Which is the summary and which the derivation is not said, so the words cannot be bound with confidence.

*Evidence:* `CitationMovedCode` in slice/inquiry names what each group of its codes is for.

*Breaks:* xh1y8s, 19f91f

### V31 · standard · `packages/slice/steps/contract.ts:250-253`

The comment on `SeenApart` has a line of 166 characters, left unwrapped by an edit, and its sentence "A step both served would show …" does not follow from the case before it ("or the step was taken in a project").

*Evidence:* Every other comment in the file is wrapped at about 120. `biome check` passes, since it does not wrap comments.

*Breaks:* vg78jc, xh1y8s

### V32 · standard · `packages/slice/steps/contract.ts:445-448, 1201-1202`

Two doc comments give refusal codes in prose: "A question not named is refused as arguments malformed" and "no step waits for an action (`awaited_unknown`)".

*Evidence:* The codes are to be listed once, in the type, with their meaning on the code's own declaration. `AwaitedUnknown` (706-707) does not say that it also covers actions while no reader is registered.

*Breaks:* xh1y8s
