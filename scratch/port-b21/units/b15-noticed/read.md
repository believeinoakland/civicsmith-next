# First reading of claude/sm-b15-noticed

Decided from the notice and the entries first: each reader is told what the duty comes to by the matches they see, once, at the pass that finds it so.

1. MENDED. A payment whose limits can't be told (a table read through a crosswalk that is itself limited) counts as seen by every reading. Once it was taken back, the change rested on no match and was told to all: "overdue" a second time to whoever was told before it was matched, a second "pending" (a hint), and "overdue" to whoever reads the duty as met by an earlier match. main kept these from them by `isTakenBack`; the mark is written again for this case alone, and only where the row would be untrue or a repeat to them.
2. Written down. After an event's status changed, a duty discharged by an exception and then matched otherwise is told with the cause "source_changed", not "matched" (`isCalledOff` in `causeOf` asks for any discharged state, not for one called off). The event did change too; no state is wrong.
3. Written down. Where an earlier seen match under finding 1 is then taken back too, whoever sees only that is told nothing more: silence, never false, as on main.
4. Right by the entries: Bo told of the overdue payment (6t0dsw: his page says so already, and the row is that of a record without the match); Bo told that a duty is owed no more (xpbt1b); a canceled event's "discharged" resting on no match; late changes past four projects answered as nobody's in `changeLimits`.
5. The waiting second is sound: a pass's instant is the floor of its beginning, and the next is due a second after the last one's end, so never in the same second. Each pass records at least one row of those that wait, and a row recorded is its reading's last at the next pass, since both ask with one sight. No row at every pass.
6. Live deadlines go by the last change told to and seen by the call. The feed names the duty alone to slice/reevaluation, as before.
