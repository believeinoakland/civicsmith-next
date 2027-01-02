flb2-y1: built in substrate/time, committed on claude/sm-b2-y1 (dbf7633c4, a465222d7), not pushed. pnpm check packages/substrate/time passes; biome is clean.

DONE
- contract.ts: ChangesSeen<Handle, Change>, eventMovesSeen. src/moves-seen.ts (new), table moved_for (new, step 1 of its own, exported, SAYS_NOTHING in the readings). setOff keeps one row for each source of each cascade, in the move's own transaction: source, the clock before and after, the kinds of reader (documents seen, documents not seen, by id). No day, no word.
- Deleting, expunging and purging a document leave the row; sight is judged at the asking, and the contract says so. A complete copy brings it. A cascade from before the table is withheld.
- One case, in test/workers/sight.cases.ts, walks the page's cases for Ann and Bo: open move and back, hidden paper gives way, a move only Bo reads, participant named by a limited paper, expunged, purged, released, unknown instant.
- Pages: owed/flb2-y-what-moved.md (the design, copied), owed/flb2-y1.md.

THE DESIGN AGAINST THE CODE
- It has time read a cascade's instant from the record's feed. cascadesSetOff refuses a call that doesn't see every project, so a member's act can't. Time reads its own clock before and after cascade and matches between. This rests on time and the record having one clock: app/plane gives one, and TimeStart now says so.
- It keeps the limited documents alone. Kept are all those the move turned on, open ones too: else one limited afterward would still be told to all.
- The kinds in movedSince are by sets of projects; the ones kept are worked out by document, only for a move that sets off a cascade.

CONTRACT CHANGES (92,689 bytes; gain 2,480, where the task said about 2,000)
- ChangesSeen, eventMovesSeen: new, no users before the second unit.
- TimeStart: its comment alone, "the clock, the one that the record was made with". merged --dry-run: used by edge/words, ui/find, ui/subjects; no notice would be raised.

NOTICES
- Taken: none was open on the package. nn1h913mj and njyba7fef stay open for the second unit.
- Raised: ngtystjtm, flaw, on timeRebuild. A purge not told of yet when a copy is taken is never told of in that copy. Seen by a scratch case; on main before this unit. Not mended here: the purged day is gone in the copy, so a mend has to choose whom to flag without it. BUILDERS.md rule 6 lets work land past a flaw it doesn't touch, but the building skill (item 440) says no code merges past an open notice on its package: whoever lands this decides which holds, or has it mended first.
- `canon notices --below` also listed, before this one: nnkv475yw and np0cg8nfd (substrate/entities), nep78n9wa (found/jurisdictions), n6nye132s (kernel/record-declared). I didn't read them.

MENDED BESIDE THE TASK, WITHOUT A TEST OF ITS OWN
- In a copy put back, the first act on an event told again of a purge already told of, where it had taken the document of an attestation's passage alone. settlePurged now leaves only the document's id of such a passage. A scratch case failed before and passed after; it isn't in the repository, since the task allows one test only.

TECHNICAL DECISIONS
1. Whether a document gone could be seen is asked of bundleHistory, not of wholeRestriction and purgedBundle: purgedBundle stops telling once a copy is put back, and a purged document would then read as open. Tradeoff: one record read for each document gone, at each asking.
2. Sight is judged at the asking on both sides. When a paper that governed throughout is released, a move that only Bo had read is withheld from him from then on, since by what he sees now the day never moved. Tradeoff: he isn't told of a day he once read. It follows "as they stand at the asking".
3. Two causes over one event at one instant (a moved day and a corrected participant in one import) are answered alike, seen where either is: the name has no cause, and both are told as event_moved.
4. The kinds are worked out for every order in which documents could be seen. Tradeoff: more work for an event attested by many documents, at a move only; not measured.

FOR THE SECOND UNIT
- Hand eventMovesSeen the time's handle, the reader's own context, and each event's source as the flag has it (an absorbed event's id or a participant's too) with the instant time set it off: setAt or a later event's at in the meaning scope; at of the CascadeSetOff for a replayed one, which whoever replays must keep.
- norms and norm-binding take ChangesSeen from here. bundleHistory serves them for documents gone.

QUESTIONS FOR BOB: none. Decision 2 is a reading of the design's own rule.
