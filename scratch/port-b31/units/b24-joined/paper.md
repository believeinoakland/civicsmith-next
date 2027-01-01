# np05e9esh: what was matched to a joined event's duty goes on counting (drawn 1 January 2027 on claude/sm-b24-twice, 8e71973bf3)
K(X) is the key of the duty's time that event X sets running; B was joined into A, which stands. Nothing was run; all of it was read in the code. "obl" is substrate/obligations/src, "time" substrate/time/src.

## 1. What is so now
- After the joining the time has K(A) alone (obl/occurrences.ts:799). Matches are read by that one key (:576, asked at :589 and :801), so what was matched under K(B) counts for nothing, and the duty reads "Overdue". K(B) is `occurrence_unknown` (obl/named.ts:189-199: `recorded` finds A, whose key isn't the one asked, and `amongEvents` :146 holds ids of standing events alone).
- **The mirror of it is a leak today:** whoever sees only B is answered A's id, so they read what was matched under K(A) before the joining, with its reason.
- Three more read by the one key: the recorded changes (`transitionsFor` :602, `standingOf` in transitions.ts, `stateKnownOn` :918), so a plan's step that waits on K(B) loses its history and "Noticed" may tell the same lateness a second time; and measured evidence (section 5).
- `Event.aliases` names every joined event to whoever sees A. It stays as it is: amounts (obl/condition-read.ts:34), calendar and office-acts go by it.

## 2. The smaller rule, in substrate/time: which ids are the call's
`eventIdsSeen(time, ctx, id)` answers A and each event joined into it, each with `since`: the moment from which what is kept under that id is of something the call sees; `null` for always. Text word for word in b24-time/draft/edits.py ("np05").
- Per attestation that the call sees: its owner (`ownerOf`, time/links.ts:88) and the id asked each lead up to the one that stands (`wayUp`, time/pieces.ts). `since` is the latest joining on the two ways below where they meet (`merged_into` in `CHANGE`), none where the id is the owner or the owner was never under another. Of several attestations the earliest counts.
- | Whoever sees | under K(A) | under K(B) |
  |---|---|---|
  | both | all | all |
  | only A | all | since the joining |
  | only B | since the joining | all |
- Why "since" and not "never": from then on it is one event with two papers, and a match on any event is read by whoever sees any paper of it. So nothing made since tells that there were two. What was made before would, and is left out.
- By what the call sees NOW: once B's last paper is purged, B's matches count for nobody, as B's own duty would have been gone. Nobody is told why, but `triggerRemoved` says that something went.

## 3. What substrate/obligations does with it (one new file, src/event-keys.ts)
1. `keysOf(state, ctx, obligation, trigger)`: the keys with their `since`; the one key where the trigger is no event, or `resting.aliases` holds no event's id, so that an ordinary duty costs no query more.
2. `matchRows` takes the keys and drops what was made before `since`. `deriveOccurrence` reads the rows by the call's own sight, and `datesBy` filters them again by each reading's (`own`), since the recording pass derives once for several readers. `matches: matchesOf(rows)` stays unfiltered there: it says only by which projects readers differ (`limitsOfMatches`). The joined event's own limits are among them already (`limitsOfEvent` goes through every attestation).
3. **Two that contradict each other:** the latest governs (`seq` runs through the whole duty). One taken back takes with it only what it had corrected under the same key: `governingOf` judges each key's rows by themselves, then the latest that governs counts; where none does, the latest taken back is told. Else a match on B, taken back long before the joining, would undo A's.
4. **Written under the caller's own id:** the first with `since` null, A before B. So whoever sees only B has their match again after a parting. A taking back is written under the key of the match that it takes back, so that whoever sees only B reads that too.
5. `Match.occurrence` and `Occurrence.key` are always answered as K(A); an old key is named to nobody.
6. **The old key:** `triggerNamed` takes K(B) for A's time only where B's `since` is null; else `occurrence_unknown`, as for a key that never was. `amongEvents` tries the standing ids first, and only then those of events with something joined.
7. Overdue-now (:155, where `resting` is read before the match), rests.ts:344, stands-on.ts:132 and matching.ts:85 pass the trigger instead of a key. `stateKnownOn` finds it from the recorded change of the key asked.
8. Recorded changes: `transitionsFor`, `standingOf` and `stateKnownOn` read all the keys by the same `since`, dropped before `changesTold` and not as "hidden". A change keeps in `rests` under which id and when its match was made, and `metSeen` asks that again, for B's paper may be limited later (whom.ts:85 likewise).

## 4. What follows, asked one by one
| | |
|---|---|
| Parting | Each reads its own keys again. A match by somebody who saw both, made since, stays with A, as all else that came since; it isn't told in `apart-says` today: "What was matched to a duty meanwhile stays with this one." is added there (ui/subjects, commit 3 of joining) |
| Another joining on top (C into B into A) | One rule, by the ways up; no case of its own |
| B of another kind or body than the duty waits for | The kind is A's for whoever sees A: the duty gives no such time any more, as today. Not changed |
| A hold | Nothing is moved or rewritten; the rows stay as they were |
| Expunging one of the two | A's papers gone: the id stands through B, and what was matched before under K(A) falls for all. `takeRecorded` empties keys made of a day alone, never of an event |
| The feed, and who works it out again | No cascade is added. The pass (within the hour) records what changed under K(A); the duty's feed reaches whatever cites the duty by its id, K(B) too (slice/reevaluation/src/feeds.ts:115). Where nothing changed, nothing is told |

## 5. The same untruth by measured evidence (commit 3, separable)
A calculation named for K(B) is asked for by K(A) (substrate/analysis calculations.ts:886) and is hidden besides, since `startedSeen` (evidence.ts) holds A's id against B's. So a measured duty too reads "Overdue". Obligations asks the sources once for each key whose `since` is null; analysis compares with the id that stands, and only where the event is the call's by `eventIdsSeen`. No contract text. It is in no notice: one on substrate/analysis is to be raised.

## 6. Contracts, commits, landing
- Exact texts: b24-joined/draft/edits.py. `occurrenceAt` and `matchOccurrence` +266 bytes; `Match` in substrate/obligation-forms +439 (it has room).
- Room without dropping a duty: the 25 and more refusals that `declareObligation`, `reviseObligation` and the taking up of a proposal share are named once (`type FieldsRefused`, not exported, like `PutRightBy` in time): **-923**, so 99,252. In time the ten that six acts share (`type Attesting`): **-826**, so 99,364 with `eventIdsSeen`. The builder looks first that edge/words test/unmet-types.ts still finds each code.
- Commit 1, time: refusals once, `eventIdsSeen` (60 lines, tests 90). Commit 2, obligations (150, tests 220), with its CLAUDE.md lines 43 and 59. Commit 3, evidence (30, tests 50). **1 and 2 land before, or with, the joining and parting of sm-b24-twice; those can't land without them.** 1 and 2 need nothing of b24-time. 3 may follow, but before a team measures a duty.
- Cases, each for who sees A, B and both: met under B; taken back of B; B's taken back and A's stands; contradiction; the old key; a match since, by each; parted; a day of each kind; the pass records no second "overdue"; C into B into A; B's paper limited later, purged, expunged.
- Arch: a line under nee22w, that a match stays with the event it was made of and counts for the one that it was joined into.

## 7. Left out
The lines "met by" in Explore (neighbours.ts:134, removed.ts:356) go on by each key: after a joining a corrected one may stand beside the other. They name no time. `transitionsOf` asked by one key answers that key alone, as its text says. Live deadlines follow at the next pass.
