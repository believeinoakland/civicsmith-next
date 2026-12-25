# Contract of `slice/steps`

Written 22 December 2026 (harvest map §6 items 200-202, 208, 243, 309, 311, 313, 339, 340; survey D §1 to §5 and §7; `SURVEY.md`; `inquiry.md`, `looks.md`, `find.md`, `network.md` for what each expects here). Contract only, type-checked; no test run. "Old" is the read-only repository.

**In short.** A step is work done toward an answer. A member looks for one that already does the work, plans one, starts it, ends it, and says for each question whether it helped or was a dead end. It names what it looked for and what it brought in; it may wait for something, have a day and a cost. The assistant proposes steps, and does one that a member hands it. When something a step looked for in vain is found later, those who follow its questions are told once.

**Against the survey.** The package does not use `slice/find` (structure 3), and takes one slot from `slice/action` in place of two (structure 6). A question's own waits are `slice/inquiry`'s, which has them.

## What a member would meet

### Settled, with the source
1. A step on questions is seen by whoever sees one of them, one in a project by who sees that project's thinking, one for the team by every member. Nobody chooses (`ccqk4y`, `emcsgr`).
2. A step on a question shows who planned and who does it, by handle, and the project it was taken in only if that is not hidden (`emcsgr`). The rule names no exception for a hidden project's own members, so they are not shown it either.
3. A step is never a leg, evidence or an action (`g46wna`). What it brings becomes evidence when a member cites it.
4. Before a step is planned, steps like it are looked for, and the question refers to one instead (`ddebj4`). See 12.
5. Each question has its own outcome, judged by a member, "not yet judged" until then, the assistant's steps included (`e4s6q4`). A later find moves none; a member may (`jehs3j`).
6. A step nobody worked on is deleted, from the one question where others, or the team, still hold it; one that was worked on is set aside (`tq4y33`). Only a step that ended is done (`a796a9`, `psdvea`).
7. A circle of waits is refused, and shown (`981gac`).
8. A day that nears changes only how the step looks; a day that passed is reported once (`2227vx`), and by the action's clock where that holds the same day (`xenz0n`). A reminder is its asker's alone (`sfza3r`).
9. A cost is the team's own figure, with no AI use in it (`np08vw`). Owners who share one are told the total and who shares, unless a hidden project does (`26b6nt`).
10. An owner told of a shared cost may write to the others once told, under their handle, naming no project (the investigation document Bob approved, "Sharing a cost"; K2405, K2417). The canon entry left it out (T1).
11. Everybody who has joined a project drawing on a question is told of finds, in the queue, once each; each member may stop, or start on any question they see (`n6g1rj`, `0ffgc0`). Nobody learns who follows. The member who did a step is told too, unless they stopped following its questions. One find is one notice, however many looks or steps it answers.

### Decided by the session, with the tradeoff
12. **A step like another is held until the member says it is other work.** They are shown up to 50 that share at least half their words, and refer to one or go on. It never refuses for good. The old code planned it and showed the others afterwards. *Against:* one more act, sometimes over a step only alike in words; and two steps worded differently are missed.
13. **A step can't serve a team question and one limited to a project** (`seen_apart`), nor can a project's own step serve a question. Otherwise a member's private work would show to the team. Once a private question of a step is opened, the step is the team's to see; other questions of the team's may refer to it, private ones no longer. *Against:* the same work may be done twice, unless the question is opened first.
14. **When a private question becomes the team's, its steps show with it,** notes and handles included, since a step is seen wherever its question is. *Against:* nothing of the work can be kept back. The screen that opens a question should say so.
15. **A wait holds nothing back.** A waiting step can be started. This departs from the old code, which refused, and from the investigation document Bob approved (`BIO_Investigation_v0_1.md` §3, K2417), marked there as a detail: a waiting step "shows what it is waiting on and opens when that is done". `981gac`, which came from it, says nothing of opening. A wait may also be out of a member's sight, and a refusal would tell of it. *Against:* somebody may start too early, with the wait in view.
16. **A wait for a step that was set aside is stuck, not met.** The old code counted it as met. A milestone reads it the same way (`psdvea`). *Against:* a member must take the wait off.
17. **A wait for a document with no address ends when a member says it came.** *Against:* nobody else is asked. With an address, it is met by a document the reader may see, so two members can read it differently where the only copy is limited.
18. **Nobody is told that a waiting step has become ready;** its page and lists show it. The canon names no such notice. *Against:* a member may find out late; a reminder is theirs to set.
19. **A wait on something a member can't see is not shown to them at all,** nor that the step waits. So a project's step may wait for the project's own records request (`tbh9sh`), and a wait stays unsaid when a question is opened or a project hidden later. *Against:* others may start a step that somebody knows to be waiting.
20. **Any member who sees a step on questions, or for the team, and contributes may act on it:** reword, end, set aside, delete, add a cost. In a project, those who joined. The history names each. *Against:* two members can undo each other.
21. **Starting a step somebody is doing asks the member to take it over,** in so many words. *Against:* a step whose doer left waits until somebody does.
22. **"Someone working on the question" is any contributing member who sees it.** *Against:* a colleague from elsewhere can judge a step. A narrower test would have to refuse by projects they may not know of.
23. **A step for the team or in a project has no outcome** unless a question refers to it: an outcome is what it did for one question (`x75mph`). The old code gave one. What was learned goes in the note on ending. *Against:* "helped" can't be said of an interview.
24. **An overdue step is told to who set the day and who does the step,** both once; to everybody who sees it where neither is still there to be told. A step set aside is not overdue. Where an action's clock holds the same day, only those who see the action are left to it. *Against:* others see it only on the page.
25. **A member's look is recorded only when they say so, on a step they have started,** and dated no earlier than the step. *Against:* one more act to have "looked, absent" on the record; without it a member's searching is not kept (`x2ecqv`).
26. **Every tie of a product to a step stands by itself** (harvest map §6 item 555): each member's by hand and each act's, shown by whom, when and how, and told in the history when it is made and when it is withdrawn. A member takes back their own at any time; an act's goes by the package whose act it was (`productWithdrawn`); the product leaves the step with its last. A document rests on a member's tie for as long as one stands, so it isn't limited meanwhile (`72kdx3`). *Against:* a member who finds a wrong tie of somebody else's, or of a run, can't take it off the step.
27. **A reference made by mistake can be taken back** while nobody has judged the outcome, though the step was worked on, and never from the last question the member can see. *Against:* the history alone then says that the question once referred to it.
28. **A step may be reworded at any time,** the earlier words kept. *Against:* others who refer to it are not told.
29. **What the machine proposes is a step or a reference to one,** and a member takes it up. The assistant then does a step only when a member hands it over with a run. If the run is stopped, the step is set aside with why. *Against:* two acts to have one step done; the screen can offer both together.
30. **A shared cost already told stays when a hidden project joins later;** no new one is told. When a project it names stops sharing or is made hidden, the whole notice goes, with its messages, from everybody, and nobody can write under it. *Against:* a total may go stale; and owners may see a conversation vanish, with no reason given.
31. **A search of the record finds the question, not its steps** (`aqb9q2`). Steps are found by `alikeSteps` and on the question. *Against:* words that stand only in a step's work find nothing.
32. **No warning when a step's work names a private person.** `q7x94s` speaks of an objective and a question. *Against:* a name can show across the team with no pause. The screen may ask inquiry's `personsNamed`.
33. **Limits:** 50 questions and 50 waits a step; 500 characters for the work, 2,000 for a note; seven days for "near", the old figure. *Against:* chosen, not measured.
34. **What may not be held is expunged by the act that wrote it,** by any contributing member who sees it, for good. A proposal goes the same way, whether or not it was taken up. The confidential ground waits while any litigation hold stands, unless the step is a project's own. *Against:* a member can remove another's words, by name and on a ground.

35. **A find is tied only to a step somebody has started.** Otherwise a find that some can't see would stop them deleting a step that looks untouched, for no reason they could read. *Against:* one more act before a chance find is tied.
36. **A step names the member who started the assistant's run, never the run.** A run named in some cases and not in others would tell of a hidden project. Who may see the run finds it from its looks. *Against:* one more step to reach it.
37. **A step's day carries a reason in words, not a kind.** The investigation document (§3, a detail) says that a date has its basis: a law's clock, a meeting, or the member's own choice. A law's clock is an action's (`xenz0n`), and `heldByAction` shows it; a meeting or a choice is said in the reason. `2227vx` is silent, and `qmmacp` keeps such a day from being a legal deadline. *Against:* days can't be listed by kind.
38. **Deleting a step that another waits for ends that wait without a word.** Only a step nobody worked on can go so. *Against:* whoever waited for it is not told.
39. **A step taken up from a proposal names the project the member was working in,** as they say it, never the run's.
40. **A project's page lists its own steps and, while it is discoverable, those on questions that were taken in it.** *Against:* a hidden project's members don't find the second kind there, but on the question.

### Truly Bob's
One: whether a step that waits for something may be started (15). The contract lets it, provisionally, against a detail of the document he approved; the question is in `FOR-BOB-steps.md`. One thing he should know rather than decide: by his own rule (D29, kept at K2418 (2)), an owner who can see that two projects share a costed step, and is told nothing, may guess that a hidden one shares it too (`26b6nt` against `m3nb22`). The contract gives no answer that says so, but the silence is there.

`e686gm` (what members call a step) stays open; the code says `step`.

## Choices of structure, with tradeoffs

1. **A step is rows, not a bundle.** Who sees it follows its questions, and one of those opens to the team by inquiry's act; a bundle's restriction is lifted only by a member's own release, so its steps would stay hidden. A deleted bundle would also stay in history. *Against:* the record's history, the litigation hold's focus and find's team texts don't reach it; history and expunging are kept here, and network needs a feed (below).
2. **Sight is worked out at each read,** by asking inquiry of each question. *Against:* up to 50 reads a step; a page of 200 needs them held for the call.
3. **No use of `slice/find`.** Steps are matched among steps, by folded words. *Against:* a second, simpler matching beside the search's.
4. **A member's look is given to the log by `carryLook` after the commit,** since the log is in the corpus. A run's looks stay under the run, which the log requires, and the assistant says for each which step it was made for (`recordRunLook`), since one run may do several. *Against:* a look shows on the step a moment before the log has it.
5. **Whom to tell is asked for one reader at a time** (`toldOfFinds`). *Against:* no package can list recipients; none needs to.
6. **One slot for actions,** in place of a due-date holder and a source of arrivals. It answers three things, each under the caller's sight. *Against:* `slice/action` fills all three at once.
7. **Shared costs are worked out once a day by a consumer and kept,** not derived. A derived item would vanish the moment a hidden project joined, which tells more than silence. *Against:* up to a day late.
8. **Every text is named by the act that wrote it,** so one expunging reaches all. *Against:* ids no member reads.
9. **The run's end is told by `runLeft`,** with no member's act: it states that work stopped, and judges nothing. *Against:* a second writer beside members.
10. **`was` carries what the member read of the one thing they replace,** never of the whole step: a token for the whole would move when an outcome they can't see did.
11. **`stepOf` and `handToRun` answer at once and leave out whether the step waits;** `workLeft` answers a promise. Whether a document came is asked of capture's `heldAt`, an op. *Against:* a caller in a transaction can't learn that a step waits.
12. **A purge clears rows by one column, so a third consumer (`steps-orphans`) removes a step whose last question was purged.** Nobody sees it meanwhile. *Against:* its rows are held a little longer.
13. **A look keeps no copy here once the log has it.** An expunging in the log then reaches the step. For the build: a look about to be expunged here is first asked of the log, by handing it over under its own message id, so that none is in both. *Against:* reading a step's finds reads the log.

## What other packages must offer or change

**Must change first, for part of the code**
- **`slice/network`**: a slot, or a read of `stepsChangedAfter`, to count weeks worked on steps. Its notes ask that such work be a write of the record; structure 1 says why it can't be. Until then a week of steps alone is not counted (`mdtadz`), and `network.md`'s row on this package is out of date.
- **`slice/inquiry`** needs its code: `questionOf`, `projectsDrawing`. Its comment on the opening of a private question now says that steps show too (14).

**Smaller**
- `slice/looks`: `registerAuthority("step", …)` fits. The comment on `ActAuthorityKind` now says that a step may be a project's or the team's.
- `find.md` expects `registerTeamText` from here: none (31).
- `intake/capture`: `heldAt` serves a wait for an address. A capture made for a step is tied by the screen with `tieProduct`, or, in a run, by the assistant.

**What the packages above do**
- `slice/projects`: milestones by `stepOf`, read when they are asked; `stepsChangedAfter` to say when a project's work went quiet; `workLeft` for "nothing is left to try".
- `slice/action`: fills `registerActionReader`, `holdsDay` under the caller's sight; starts the step when a member starts a records request for it, since a reply is tied only to a started step; on a reply, `recordProduct` with the entry's id, again until it is answered, and `productWithdrawn` with the same id once the entry is taken back.
- `slice/assistant`: `handToRun` at the member's start, `recordRunLook` for each look made for a step, `runLeft` at every end, `recordProduct` with the run's id, each again until it is answered; the run on a step it may show is its own read's; `toldOfFinds` before it raises a find.
- Whoever keeps the holds: `stepsExpungedUnderHold`.
- The root: `STEP_WORK` to work, `STEPS_ITEMS` to items, `stepTimeline` to time, the work order it gives inquiry.
- Beside it: nothing is expected of `slice/contradiction`, `slice/case-drafts`, `slice/import` or the registers' package. No step reaches a case.

**What blocks the code:** inquiry's code, and the capture and looks code it stands on. Nothing else. `slice/action`'s slot may stay unfilled.

## Technical questions

- **T1. `26b6nt`** lacks the owners' messages Bob approved. *Recommend, and written:* add "Each owner may write a message, which is passed once to the others; it carries its writer's handle and names no project unless they write one."
- **T2. `xy6e31`'s reason** says steps need search. *Recommend:* "Inquiry is already as large as a package is held to, and never reads a step."
- **T3. `emcsgr`** is silent on a step for the team that a question refers to. *Recommend, and written:* it stays the team's.
- **T4. `sfza3r`** is inquiry's for the wait and both packages' for the reminder. *Recommend:* leave the links.
