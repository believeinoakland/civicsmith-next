# Findings (blind)

V1 (defect) packages/substrate/time/src/moved.ts:173 `readers`
The kinds of reader are worked out by splitting on every document, open ones too, with no early end and nothing remembered. `daysThen` goes through each earlier postponement a reader sees, so the splits double with each postponement stated by a document of its own. Probe (workerd, all documents open, k postponements, then rescheduled and the new day chosen): the last act took 0.4 s at k=8, 1.0 s at 10, 4.5 s at 12, 14 s at 14, all inside the act's transaction. `compared` ends at the first attestation open to all, so before this change open documents cost one reading. The package's own CLAUDE.md forbids "every way to combine them, which doubles with each status". The platform ends a storage operation at 30 s: from about 15 the member can't record the day.
Source: contract chooseGoverning/setStatus/attest/merge; fn7snk, tnxf4b (an act that can't commit tells of nothing); 56px7a.

V2 (defect) packages/substrate/time/src/moved.ts:97-108 (`readAs`), kept at :174, answered at src/moves-seen.ts:76
"Saw no attestation of the event" is read the same as "saw the event without a day". An event attested by a hidden paper alone (the 5th) is openly attested, the same 5th: nobody's day changed. Ann is answered `withheld`, Bo, to whom the event was `event_unknown`, `seen`. An event first held by that same open statement sets off no cascade and answers `withheld`. So the answer differs by whether something hidden was there before, and Bo is told a day moved that he never read.
Source: 8vc2p7, m3nb22; eventMovesSeen "seen by whoever it moved for". CascadeReach's "given a first day" is of an event read without one.

V3 (gap) packages/substrate/time/src/moves-seen.ts:76, contract.ts eventMovesSeen
Whoever comes to see more stops being told of a move that was theirs. Open 5th; hidden paper makes it the 3rd; open words then make it the 3rd: Bo read 5 then 3 and is `seen`. The paper is released (or Bo is let into the project): the same move is `withheld` from Bo, from then on, though both open statements it was on are his to see and it did move for him. If he looked between the two, nothing tells him the day he judged by is another (the hidden paper's own move is of before his look).
Source: ChangesSeen "told to whoever may see all that it was on, as things stand now, so that what was released since is told then"; eventMovesSeen "seen by whoever it moved for". The contract doesn't say this is lost.

V4 (standard) packages/substrate/time/contract.ts TimeStart
The comment of `TimeStart` was changed (the clock must be the record's), an item the task doesn't name; a changed item raises a notice for its users.
Source: the unit's rule 3.
