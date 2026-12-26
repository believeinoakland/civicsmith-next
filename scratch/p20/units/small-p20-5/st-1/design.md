st-1, the design (read against the whole contract).

Fact -> its one holder: which act on a question an event under a flag is of -> the new table `replayed`; whether an
event is told a call -> `flagEventsSeen` (src/flag-events.ts), over `movesSeen`; what of a stance's flag is still open to
a call, and whether the flag can go -> src/flags.ts, asked by look-again.ts, items (through it), stanceFlags, lookAtStanceFlag.

1. Table `replayed` (project, bundle, gained, source, set_off), written by `project-cascades` in the replaying transaction,
   for every bundle `replayCascade` answers as flagged, whoever keeps it, where the event is an act on a question
   (`source_status`, source an INQ). `gained` = the newest instant of `flagOn` there. Rows of a flag gone (gained before
   the standing flag's setAt) go at the next replay. It is not made again: the record replays no cascade twice, so in a
   copy put back it could not be known; exported (says nothing), left alone by the rebuild, cleared by purge.
2. `flagEventsSeen(stances, ctx, project, flag)`: each event, those of one source, cause and instant as one (else their
   number tells): `seen` / `withheld` / `nobody` (withheld from the whole record's context too, or nothing kept), or
   `not_asked` where it is no act on a question. For the journal and projects too.
3. A stance's flag for a call = its events not withheld and not settled; each event has its own name (question's stamp
   holds one for each), one cause `flagged` for all, `last` of those. Nothing of a withheld one moves last, stamp, name, item.
4. A look settles names: `looked_again`, `concluded`, and now `flag_looked_at` (its `settled`). The record's flag is
   cleared when every event is settled or `nobody`; else it stands, unsaid. The race check compares what the call sees.
5. Like of the flaw: an event on another question under a flag that an expunged version drew (told as `untold`): the same
   rule. lookAtStanceFlag cleared the whole flag; stanceFlags/`last`; rebuild. thinkingOf tells no lookAgain: fine.
