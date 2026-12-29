# Contract of `slice/escalation`

Written 22 December 2026 (harvest map §6 items 65, 68, 143, 208, 235, 243, 309-371; survey G §2.4, §3.1, §4; `action.md`, `determinations.md`). Contract only, type-checked; no test run. "Old" is the read-only repository.

**In short.** A member opens an escalation of one determined breach, or says why the team doesn't pursue it now. It moves through seven stages by members' acts alone. The page says what each next stage needs, what met it and how long ago. An escalation ends only when every norm is complied with again and what the breach did is put right; it can also wait, be stopped, and be reopened.

**Against the survey.** As it divides them. Two of its reads are gone: the kinds of action available come from `slice/action`'s `actionKinds`, and the conditions for attaching at stage 7 are the dry run of attaching.

## What a member would meet

### Settled, with the source
1. Seven stages and nine edges, none skipped (`q91sqq`, `0r1tpf`). A met condition proposes; a member advances, or declines with a reason, and the proposal stays with its age (`nrznn4`).
2. Opening takes a reason, a live noncompliant determination, and a member who has joined its project; one open or suspended at a time (`7bv7sp`; Bob, item 68). The system may put together what the record holds for the reason, labeled its work (`wd1f1s`; Bob, K1019).
3. Saying why the team doesn't pursue a breach is refused wherever opening would be (`299cvm`).
4. An action is attached once, at stage 2, 5 or 7, with a reason (`jytemd`). One sent on an override's grounds joins only once it rests on the determination, and the override shows (`q2r0v7`, `mpqwbt`).
5. Stage 7: five purposes, a norm pursued, and two refusals for the wrong office; where nobody can tell, it is attached and says so (`8fq4m4`; Bob, K14).
6. Time never moves the clock stage without a stated date, or where no reply is owed, and the page says so (`ksjztj`).
7. Moving one that isn't open, and stopping one that is over, are two codes, for Bob's two sentences (`0qs7q8`, `414594`; Bob, item 65). A suspended one is stopped directly.
8. It ends by a member's act, once each norm has a later compliant determination and the consequences read addressed; none recorded blocks it (`v2vz12`; Bob, K172). An ended one is never reopened, and its determination is not escalated again.
9. Published: openings, moves, attachments, ends, stops with their day, and reopenings. Evaluations, declines and suspensions aren't (`62dj9f`, `nnqd0j`).
10. An attached action the reader may not see meets no condition for them (`bhb6we`). Two members can read different proposals.

### Decided by the session, with the tradeoff
11. **When a determination takes the escalated one's place, the escalation goes on with it.** `slice/determinations` already carries the harm and the cures over. Where the new one finds no breach, no next stage is proposed any more, and it stands until a member ends it, once the consequences are addressed too, or stops it. *Against:* "one determination" (`s0wwq3`) becomes one line of them; and an escalation nobody ends stays on the list.
12. **While the determination reads undetermined, the page says so and nothing stops.** Only the first edge needs a live one, as the canon has it; one that finds no breach is 11. *Against:* a team can press on something that is being looked at again; an action's own gate still judges what is claimed.
13. **An evaluation is in force for the reply it judged.** Once stage 4 is entered again, none is until a member judges, and the page says so; stage 5 likewise looks at something sent since it was entered. Otherwise a new reply would find the next stage proposed already, on the old reading (old code did the same for stage 4). *Against:* one more evaluation for a second reply that says the same.
14. **Only the office's own words are a reply here,** as `slice/action` tells them apart. *Against:* a reply whose speaker can't be told meets no condition until a member settles it.
15. **Only a date the other side owes, and that has passed for certain, meets the clock stage.** *Against:* an uncertain date proposes a few days later.
16. **At stage 2 the action must speak to the office that acted.** *Against:* notice to its parent body doesn't count.
17. **An attachment can't be taken back** ("never edited", `maxbp9`). *Against:* a mistake stays, and its replies count. The screen shows everything first.
18. **An action may be of another project than the determination,** if the member may see both; whoever can't see it is told that something is withheld. *Against:* one more thing two members see differently.
19. **Attaching and evaluating are allowed while it is suspended;** only its moves wait. *Against:* "suspended" isn't still.
20. **Ending takes a reason, is allowed at any stage and from a suspension, and never from a stop** (it is reopened first). *Against:* one act more for a stopped one that turned out well.
21. **Reopening is refused while the determination has another escalation.** A new one may be opened after a stop. *Against:* the old code allowed only reopening.
22. **A proposal's To-do goes to the first who can see what met it: whoever took it up, whoever opened it, the project's owners;** else it is with nobody yet, shown so to the members who can. It goes away once declined. *Against:* a declined stage is seen on the page alone.
23. **An action attached to an escalation the member can't see can be attached here too.** Refusing would tell of the other one. *Against:* whoever sees both finds one action at two escalations, where the canon has one.
24. **"None" is refused while a reply waits to be judged, or while nothing says that a reply is late.** *Against:* a member who knows that nothing came records the silence on the action first.
25. **The attaching of another project's action is in no published record.** *Against:* that record is short of a step.

### Truly Bob's
None found.

## Choices of structure, with tradeoffs
1. **One op advances and declines, and one suspends, resumes, stops and reopens.** *Against:* four refusals not every change can meet.
2. **No consumer.** Everything due is worked out when it is read. *Against:* each read of an open escalation asks `slice/action` for its attached actions' entries and dates; for the build, batch by escalation.
3. **Reads others offer as ops are asked through `kernel/ops`' `call`,** in the member's own context: `correspondence`, `clocks`, `determinations`. Items are then right for each reader. *Against:* asynchronous, so an act checks again that nothing moved before it commits.
4. **Codes shared with `slice/action` are its types,** not said again here. *Against:* a rename there reaches here.

## What other packages must offer or change
**Must change first**
- **Who registers `cites`** among the record's kinds of edge (`x3ec1n`): settled. `kernel/record` does, and its `CITES` is used as it stands; none is given at start.
- `slice/action`, `slice/determinations`: nothing but their code. `breachStands` doesn't say which determination took the place of a superseded one; `determinationOf` does, under sight, and is enough for a project's own members.

**Smaller**
- `slice/case-signing`: `registerOpened` has more takers: here, `slice/filings`, `slice/plans`.
- `found/jurisdictions`, data: an office is `elected` or `oversight` by role and body. The reader matches it to the entity as `seedOffices` does; an office not seeded reads undetermined.

**What blocks the code.** The code of `slice/action` and `slice/determinations`. The stage table, declines and the exit can be written with stand-ins.

## Technical questions
- **T1. `vgb53y`** and **`62dj9f`** are provisional. *Recommend* settling both as written; the contract follows them.
- **T2. `jd70fs`,** "the latest is the one in force", and 13. *Folded 23 December 2026 (`cqwrjhana`).* In `ksjztj`, stage 4: "To 5 and to 7: the evaluation in force, made since stage 4 was last entered, reads denied, partial or none." In stage 5: "To 6: an attached action is sent, counting only what was sent since stage 5 was last entered." In `jd70fs`: "the latest is the one in force, until stage 4 is entered again on a new reply."
- **T3. `s0wwq3`** and 11. *Folded with it:* "Where another determination takes that one's place, the escalation goes on with it." *Still to fold* (`folds/t08`): what holds where the new one finds no breach.
- **T4. `8ja2qh`:** the stages as questions are words, at the edge. Nothing here.

## For the build: where a fault is likeliest
A proposal that tells of an unseen action by its age or by a refusal; `already_attached` for an unseen escalation; the second time round 4, 5, 6; an uncertain date; a cure ended after the escalation did; a determination replaced by a compliant one of the same act; `escalationActs` for a confidential action's attachment; two members advancing at once.
