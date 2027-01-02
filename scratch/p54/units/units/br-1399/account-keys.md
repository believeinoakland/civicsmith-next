# 1399, the keys and kept ids of events (notices ndfph1hqe, n1sxj0yc2): claude/br-1399-keys, off 98c39d4d69
Types green (slice/case-checks, ui/case, and what they build, slice/case-check-forms among it); biome clean. **No test was run.** Read by nobody but its writer.

**First: most of n1sxj0yc2 was built already by item 1395 (bbe8ae6ad3).** The draft keeps the id that the member knew (`Eyes.event`, judge.ts:408, by the keeper's `knownAs` = `eventKnownAs`), and case-checks compares by the id that stands (timeline.ts:182, `eventNow`). Only "two kept ids count once" was open, in four places (marked NEW). slice/case-drafts is not changed, so its suite isn't due by this; it has no case of its own: case-checks' cases go through its real `writeDraft`.

## Every place (A, B: two ids; B stands once joined)
| Place | Old key | New key | Joined | Parted | Who sees what |
|---|---|---|---|---|---|
| case-checks event-keys.ts NEW: `eventKey`, `connectionKey` | not made any more | `event\|EVT-…`, `DUT-…\|EVT-…` | a timeline event's by B, a connection's by the event its leg rests on | each its own | owners, in wants and notices; app/plane's door (1400) can now name the id |
| conflicts.ts `acknowledgedBy`, standing.ts | NEW: read where no act is kept under the new one, by how it stood with the old name (the name is hashed into `stood`) | read first | kept under A, and now named by B: asked again, as before | found again | nothing new |
| pins.ts `pinsOf` (a prepared case, a copy) | NEW: read as the new one, so nothing voids by it | as is | by the id it was prepared with | same | nobody |
| moved.ts `acknowledgedMoved` | NEW: an act under the new name counts as later than one under the old | as is | - | - | nobody |
| acknowledge.ts (the op) | a page opened before is refused `shown_moved`, and read anew | taken | the door turns A into B for who knew only A | | the owner |
| notices.ts `conflict_stated`, checks.ts `contradiction_undisclosed`, `ruleOfKey` | come through `pinsOf`, so new only | compared whole; of no rule | | | |
| `endKey` (`DUT- OCC-`), `actKey`, `ruleKey` | have blanks and no event's id | left | | | |
| case-drafts judge.ts `eventsOf`, sight.ts `known` | | | A kept as the member knew it | A again | unseen to who never knew A (`sees`, `knownBy`) |
| case-checks timeline.ts, `making.cite`, `isTold`, `eventsBehind` | | | by B already | A out, B in | |
| timeline-out.ts `timeline_events` | | | NEW: `event` and, where two kept ids are one, `also`; no id that the caller didn't know | each alone | `also` only to who knew both |
| ui/case case-timeline.ts `eventsBack` | | | NEW: puts back under all; before, the first press changed nothing | | owners |
| `Making.placesOf` NEW (account, statements, people, facts, open words) | | | a text that cites A and B cites one place, no longer the same one twice | two | readers of the case |
| event-apart.ts `eventApartKept` | | | NEW: two connections of one finding, on A and on B, state one conflict | two | owners |
| moved.ts `questionMoveTold` | | | NEW: a flag's source and the kept ids, both by the id that stands | as kept | nobody |
| pins `eventsOut`, `eventsStood`, `actsStood` | | | asked by `eventListed`, which finds B by A | `eventsOut` is A again; a timeline event composed while joined was kept as B, and the parting changes the timeline, so the case is judged again | nobody |
| case-preparation, docket-signing, success-records, review-copies, edge/words, app/plane | keep, parse and show no such key; a published case holds neither key nor event id | | | | |
| ui/case case-tensions.ts | uses the key whole, as a row's key and in the op | fits (`CSS.escape` in ui/shell) | | | |

## Cases, not run
- slice/case-checks test/joined-since.test.ts (three): left out, joined, parted; two left out that are one, with who knew only one, and a sentence citing both; an acknowledgment kept with a blank, its prepared case, and one given anew.
- ui/case test/joined-out.test.ts (one): put back under both.
- Each act was held against its op's refusals: `holdEventFound` (time event-found.ts:55 to 95: the same documents and days as timeline-out.cases.ts; the limited note as saysIt's, which ann sees); `mergeEvents` (event-acts.ts:717 to 725: two different events that ann sees, a reason); `partEvents` (parting.ts:37 to 52: ann saw a paper of each side, `theirs` empty); `writeDraft` (case-drafts drafting.ts:135, 194 to 211: the stamp just read, no owner's part); `acknowledgeForCase` (acknowledge.ts:37 to 81: an owner, `shown` of that very composition; `asked` is always true of a conflict).
- Least sure: the acknowledgment's row is rewritten by hand to the old form (an UPDATE of `thing` and `stood`).
- Older cases, by reading: none holds the old key's form or compares a whole `timeline_events` answer; timeline-out.cases.ts's merged event keeps its words, since `also` is only there for two.

## For Arch, nothing built
1. An owner who sees only B, where another left out A: the draft says "unseen" to them, and the case they compose tells the event. To leave it out would tell them that it was joined to something. So it was before.
2. An acknowledgment under A isn't carried to B once they are joined; it is asked for again. So it was before.

`canon package-keys --check --since origin/main` names fleet/agent, found/ai-jobs and slice/filings, none of them changed here; to be looked at once origin/main is in.
