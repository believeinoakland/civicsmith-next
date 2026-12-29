# `slice/contradiction`: report on the code

23 December 2026, branch `claude/s-contradiction`. Written to the contract as merged, over the real packages below it. How it is built is in the package's `CLAUDE.md`; the choices of the contract are in `../contracts/contradiction.md` and aren't repeated.

**Done.** Every item of the contract is bound: 28 ops, the handle's reads, the readers and the one slot, five kinds of item, two kinds of work, the dimension, the consumer. Nothing waits for another package but the slot: until `slice/assistant` fills `registerMeasured`, no judgment of the assistant's is held; and none of its recommendations is, until `RESPECTS_NAMED_MIN` has a mark. A member does all of it without AI.

## Contract changes

`slice/assistant`, `determinations`, `docket`, `case-preparation` and `understanding` import this contract. None names an item below but by the types `SideShown` and `ToDisclose`, which are as they were.

| Item | Change | Why |
|---|---|---|
| `forgetContradicted` | gone; the consumer reads capture's `documentsGone` | capture expunges in the corpus' transaction, which a package of the meaning scope can't join: it throws. **`slice/understanding`'s `forgetUnderstood` has the same fault** |
| `ContradictionStart` | `capturing`, `hidden`, `demandKinds`, `whole` new | the feed above; a run over a hidden project; listed demands (`9vk4q9`); a conflict's standing told to who sees one side |
| `contradictionOf` | answers a promise | a document's date is read only by an op. `slice/determinations` will call it |
| `Raised.reason`, `corrected.reason`, the mark `stale`'s, `ConflictResponse.text` | may be `null` | an expunging removes them |
| `Evidence` | `{ leg }` added | a leg that shows a difference may rest on a calculation or a rule |
| `wrongSubject` | from `sayHowTheyDiffer` to `TurnedOut`'s `differ`; `kind_unfit` covers it | the first takes only duties, whose sides are never in a document |
| `expungeFromCandidate` | `demand_kind_unlisted`; the same words go from every act of the candidate | as every other package |
| `contradictionsExpungedUnderHold`, `restingReader`, `CONTRADICTION_REBUILD` | new | `5qbxm3`; limiting a document afterward; tables made from others |
| `SideUncitable`, `contradictionsChangedAfter` | comments | an op's refusal can't carry inquiry's code; a page may be empty and go on |

## Tests

**75 here:** 71 cases in workerd over the real packages, 3 on what is declared, 1 on the shapes a model is told. All pass; `biome check` is clean, no citation is stale, and the five packages that import this contract type-check.

*Old tests:* 154 in 15 files, triaged by title, none copied, since they call the old door and fixtures. *Dropped (38):* the routes, factory, words and fixtures (16), the gate's corpus and its recorded runs (12: `found/ai-gate`'s and the assistant's), the prompts' packaging, the registry's battery, purge declarations and the like (10). *Changed,* as the contract rules: one candidate for two sides whichever rule paired them; any two sides may be flagged; an unseen conflict says nothing of its kind; no review is called for at 95%. *The rest* are proved anew.

*Not tested:* `version_legless` and `text_malformed` of a falsifier through `concludeCandidate`; a team with thousands of candidates; a real copy put back (its tables are emptied by hand).

## Notices taken

All 14, to close with the pull request: `nfkq3f9vx` `n31744m9t` `nv7esz6wf` `n1ntsqss7` `n2z3ysqsj` `n443p1r68` `ncjrqkft9` `ncmf57ha7` `neqcd1db2` `nf7xwer42` `nz7exqkar` `nz973tn96` `nd067bec1` `ne9bsjwxr`. `8qveea` and `abaztj` are cited now; the contract had met the rest.

## Decided here, each with its tradeoff

1. **What a document leaves here goes a moment after it, not with it.** Nobody is answered any of it meanwhile. If a litigation hold is placed in between, what a *confidential* document left waits for its release (`5qbxm3`). *Against:* words stay in the tables a while.
2. **Whether a passage, a rule or an amount is still held is looked at once a day for the feed;** a reader is told at once. *Against:* `slice/understanding` hears up to a day late, and the alarm fires daily.
3. **A pair is judged as it stands when asked;** the index only finds it. *Against:* each asking reads the owners again.
4. **Reopening undoes one act:** a duty a member made and then explained takes two. An explanation given after another takes its place, so one reopening returns the conflict to open. *Against:* two steps where one might be expected.
5. **Two projects' conclusions on one question are plurality whatever label was given,** `undetermined` too. *Against:* the label shows only in who raised it.
6. **A lead taken up has no mark** beside its sides, since `lead` says that nobody has looked. *Against:* a reader must open the question's list to know.
7. **`amount` is never offered as a fact on a respect:** that two figures differ is the conflict itself.
8. **A conflict that a member raised or acted on keeps its document from being limited afterward;** what a machine alone found doesn't. *Against:* the member must settle it with the document open.
9. **A wrong subject is reported after the conclusion commits,** since the report is another package's op. *Against:* a stop between the two loses it.
10. **One rule goes through at most 2,000 pairs the reader may see for one asking,** and says it was cut.
11. **A list works out every candidate's standing each time.** *Against:* slow with many thousands.

## Questions

None is Bob's, and none was raised. On items 399 and 400: nothing here is taken from a source; a member may write in `reach` how they themselves can be reached, only if they choose, and may expunge it.

## Left for others, for `OWED.md`

- **`slice/understanding`:** `forgetUnderstood`, as above. *Met on landing, in its contract* ("Landing").
- **`slice/inquiry`:** a question opened here whose candidate went with an expunged document can only be set aside, since nobody but this package concludes it. A way to hand it back would let a member conclude it.
- **`substrate/money`, `substrate/norms`, `slice/content`:** feeds of facts recorded and withdrawn, and of what stopped being held, would end the daily look. **`substrate/time`:** which of several dates is a document's own.
- **`slice/assistant`:** `registerMeasured`; sends `MACHINE_INSTRUCTIONS` word for word, which are new texts and so never measured. **`found/ai-gate`:** items for both, by key.
- **The composition root:** `bindQuestionOpener` for this package; `whole`, `hidden`, `ownMatter`, `demandKinds`; `contestedReader`, `restingReader`; its name in `CaptureStart.resting`, **not** in `forgetters`; `contradictionsExpungedUnderHold` to `slice/action`; `CONTRADICTION_WORK`, `CONTRADICTION_ITEMS`, `CONTRADICTION_READINGS`, `CONTRADICTION_REBUILD`.
- **The screens:** that asking a project's conflict to be resolved can't be undone and may name it, and that a member's first act on what a hidden project's run found opens it to all.

## Fixes

23 December 2026, after the blind verification (`s-contradiction-verify.md`). All 16 are fixed; half of V9 is rejected, and one code of V14 cannot be reached.

- **V1, fixed.** The acts on a conflict are read in one place, `actsSeen`, which leaves out one through a question, or on a recommendation, that the call may not see; every answer is worked out from it.
- **V2, fixed.** By the same: an item counts only the acts its reader may see.
- **V3, fixed.** `joiningSeen` answers what joined two sides for `readCandidate`, the item and `howJudgmentsFared` alike; a lead whose joining is not the caller's to see is counted under no key.
- **V4, fixed.** An expunging, or a setting aside, is kept with the question or recommendation it was through, and is seen by whom that is. Words that go because they are the same as those named are told gone to those who saw them, without the reason.
- **V5, fixed.** How a recommendation was decided is read from the acts the call may see and kept nowhere else, so what is taken in a private matter leaves it open to everybody else.
- **V6, fixed.** `WORDS` holds a row for each text, so the same words go wherever an act on the conflict wrote them, a recommendation's among them, and nothing else that act wrote goes.
- **V7, fixed.** The consumer compares where a conflict stands with what the feed was told last: a question reopened is heard of at once, a passage withdrawn or a question purged within a day.
- **V8, fixed.** A lead that was a duty when a project asked is told to that project as `ended`, so that the exchange can be read; to one that never asked it is a lead, and told not at all. No project is named on a lead.
- **V9, fixed for expunging,** which opens the conflict to all. **Rejected for `askForRespects`:** it asks for work, writes nothing on the conflict, and is none of the acts `CandidateAct` lists. The contract and `CLAUDE.md` now say so.
- **V10, fixed.** The question a side is of shows nothing, nor does a second leg that rests on the same as a side.
- **V11, fixed in the code.** The contract holds every text to one line, as `slice/inquiry`'s does, whose words these stand beside.
- **V12, fixed.** A lead on an amount read from no passage offers `dismissLead` alone.
- **V13, fixed.** A passage shows a difference only while it would be held as a side: its document in use too.
- **V14, fixed,** for every code named but `version_legless`: `slice/inquiry` writes no version without a leg, so none can be concluded on. `place_refused`, `not_citable_now` and `leg_uncitable` are unions; one code of each is shown.
- **V15, fixed.** Two documents of different kinds are paired in a case; `hidden.cases.ts` holds every answer a member is given of a conflict to be the same before and after what is done in secret.
- **V16, fixed.** Both comments say only what is there.

**Contract changes:** one new promise in `ShowsNothing` and `LegShowsNothing` (V10), one in `UnseenConflict` and `ConflictUnknown` (V8); and, in the comments alone, what the reads already owed: `startContradiction` (V7), `proposeJudgment` (V9), `candidateHistory` and `expungeFromCandidate` (V4), `openRecommendations` (V5), `howJudgmentsFared` (V3). No type changed, and no other package's contract names any of them.

**Decided here:** an expunging on a conflict that only a hidden project saw opens it, with its reason, to everybody who sees both sides, as any act does; *against:* a member may expunge without meaning to open it, so the screen says it first. A resolved, explained or taken up conflict is looked at once a day; *against:* one more reading of each, daily.

**Questions for Bob:** none. **For `OWED.md`:** the screens say, before an expunging of what a hidden project's run found, that it opens the conflict to all.

**Seen beside the findings, and left as the contract has it:** `restingReader` counts an act done in a private matter as a member's, so limiting a document may be refused for a conflict on which nobody else sees that anybody acted. It has no caller to ask the sight of, and the refusal keeps the private work whole.

## Landing

23 December 2026. `main` was merged in at pull request 303, with no conflict: only the lock file and pages of `docs/` could have met. One case here, on limiting a document, now gives the resting reader its third argument, every project, and asserts what it did. The whole tree type-checks. This package's tests were run again for that change: 84 pass, the 71 cases in workerd among them. `ci` runs the rest.

**After landing** (pull request 307): the projects under `asking` were answered in the order of the two sides, which follows ids drawn at random, so a case failed in `ci` by chance. They are answered by id now.

**Changed in another package.** `slice/understanding`'s contract had the fault this one had: `forgetUnderstood` was to join capture's transaction in the corpus, which a package of the meaning scope can't. It is gone. `understanding-orphans` removes the same words from capture's `documentsGone` instead; nobody is answered any of them from the moment the document is gone; and where the document was confidential and a litigation hold stands by then, they wait for its release (`5qbxm3`). It already had `capturing` at its start. No package imports the item, and `slice/understanding` has no code or tests to run beyond its type-check. The rest of "Left for others" isn't small or has no code to go in, and is in `OWED.md`.

**`slice/understanding` can't start yet.** Nothing of this package blocks it any longer. What does is the code of `slice/import` and `slice/docket`, whose handles it is given at its start: both are contracts alone. Each has the code of every package it imports in `main`, so they can be built side by side.

**Notices:** all 14 were read again on landing, and none needs more work.

**Questions for Bob:** none was raised. The two answers nearest to his are decided by the canon: that a member's first act on what a hidden project's run found opens it to all is `3b8zze`, and that asking names a private matter to the others is `pqp2ac`, which has the screen say so first.

## Text for harvest map §6

Recorded as item 413.

> **Where the record disagrees with itself, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-contradiction-port.md`, which holds every other point with its tradeoff). (a) *What an expunged document leaves here goes a moment after it, and nobody is answered any of it meanwhile.* *Tradeoff:* the words stay in the tables a while, and a confidential one's wait for any litigation hold placed in between (`5qbxm3`). (b) *What is done in a project hidden from somebody changes no answer they get:* the conflict stands for them as if nobody had acted (`m3nb22`). *Tradeoff:* two members may work on one conflict unknown to each other. (c) *Read by the session, from `72kdx3`:* a conflict that others see, and that a member raised or acted on, keeps its document from being limited to some projects; one a machine alone found doesn't. *Tradeoff:* settling the conflict doesn't free the document. (d) *Whether a passage, a rule or an amount is still held is looked at once a day for the packages above;* a reader is told at once. *Tradeoff:* they may hear a day late. (e) *Read by the session, from `3b8zze`, which speaks of questions and accounts of support:* a conflict that a hidden project's run found is seen only there until a member acts on it, and any act on it, expunging its words too, opens it to all who see both sides. *Tradeoff:* a member may not mean to, so the screen, not yet built, is to say it first.
