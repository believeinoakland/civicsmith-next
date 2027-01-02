# The screen that joins and parts two events: out of claude/sm-b28-joint, kept on claude/sm-b28-join-screen
- claude/sm-b28-joint: 52b7a2acbc (the revert of b9748019b), 56fb81074e (who must act). Pushed.
- claude/sm-b28-join-screen: 2b9f768f79, one commit on top of that. Pushed, no pull request. Its packages/ is byte for byte that of b695e54cf3, the joint before the revert.

## What went out
- ui/subjects: src/timeline-joined.ts and test/event-joined.test.ts; the two ops (merge_events, part_events); the forms "same" and "apart", `turnedSame`, the reading `happened` of the timeline; the events of `parted`, no longer asked by name.
- edge/words: the 14 words screen.timeline.same*, apart*, joined-by, joined-title, parted-by.
- With the screen's own code went two things that the page told of a joining made by another program: "Joined into this one: joined by .. on .." (`joinedOn`), and "Parted from another by .. on .." under "What was put right" (`partedFrom`). Both stood in timeline-joined.ts.

## What of a joining already made is still told
- `knownAt` (timeline-page.ts) came with b9748019b and stays: heading and forms name an event by an old id that the address has.
- "Another event was joined into this one, and is withdrawn with it." (screen.timeline.withdraw-joined), in the form that withdraws an event: no part of b9748019b.

## Sentences that now say what is so without the screen (in the revert commit, so both come back with it)
- screen.timeline.near-says: "If yours is one of them, it needn't be recorded again."
- refusal events_joined, its second sentence: "Leave it as one event, or choose other sources." (was "Part the two events, on the page of the event.")
- ui/subjects CLAUDE.md, rule 62: keeps its number, so 63 to 67 stand; says that no page joins two events or parts them. The list of files lost timeline-joined.ts.
- Left as they are: the names of the ops in edge/words acts.ts (merge_events, part_events, split_event), since every op has one.

## Who must act (docs/engineering/slices/port/owed/)
- b27-twice.md: heading and first line; sm-b28-split.md: its `substrate/time` * is now a line for each item.
- b28-keepers.md, new: slice/understanding, organisation-forms, office-acts, and `optionSeen` of slice/plans, which the reader's 605d26617e changed. It speaks of claude/sm-b28-keepers, which must be in before the merge.
- b27-dayless.md: "slice/plans * comments alone" became "the rest is".
- `canon merged --dry-run` on the joint: no contract notice. To be run again once keepers and figures are in.

## When it comes back in (Port, 1396)
1. Merge claude/sm-b28-join-screen once the joint is on main, or cherry-pick its one commit. It brings back the two sentences, rule 62 and the first line of b27-twice.md.
2. What figures and keepers bring may meet it in ui/subjects CLAUDE.md, timeline-own.ts, timeline-page.ts, timeline.ts and edge/words.
3. `njtpakgw0` (report 1, part 2) closes with it, not with the joint.
4. Then run test/event-joined.test.ts once.

## Run
- Types of ui/subjects and edge/words with all beneath them: green on both branches. biome ci of the joint: no error.
- No test file: the only one that the conflicts touched is event-joined.test.ts, deleted on the joint. By reading, no other test names what went. The changed code of ui/subjects and edge/words is covered by their suites, which the last reader runs at the joint.
- pr.md not changed.
