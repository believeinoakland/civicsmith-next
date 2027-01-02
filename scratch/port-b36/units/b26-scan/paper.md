# The scan keeps each day that some reader reads (n370tc324)

**Held against the code: true.** `anchorOf` keeps one day of an event, by the attestation that governs in the whole record; `readAs` takes whoever can't see that one as reading no day. `readInstance` goes by the first attestation *that the reader sees*.

F is the first meeting placed, S the second. Minutes are due ten days after; today is 21 December. "Open" and "limited" are papers; the first named governs F. Ann sees the limited one, Bo doesn't.

| F's papers | S | Ann reads | Bo reads | told till now: Ann, Bo | told now |
|---|---|---|---|---|---|
| open 15 | 1 | not due | not due | no, no | the same; nothing more is kept |
| limited 15, open 15 | 1 | not due | not due | no, **S** | no, no |
| limited 1, open 15 | 2 | F | not due | F, **S** | F, no |
| limited 15, open 1 | – | not due | F | no, **no** | no, F |
| limited 1, open 2 | – | F by 1 | F by 2 | F, **no** | F by 1, F by 2 |
| limited 15, none else gives a day | 1 | not due | S | no, S | the same |
| limited 15 to A, limited 1 to B, open 15 | – | A: no | B alone: F by 1; Bo: no | no, **no**, no | no, F by 1, no |
| open 15, not found in its passage; limited 15 gives the same | 1 | not due | S (F undated) | no, **no** | no, S |

**Shape.** `Observed.anchors` holds, for one event, several anchors one after the other, in the order in which they govern; each reader goes by the first whose paper they see. A second is there only where the one before is limited, and none comes after an open one. So the ordinary event is kept as before, byte for byte, and what expunging, a file that gave way, and `countedBy` do by anchor holds for each day by itself. An old row is a row with one day each; the next scan finds it differs and adds the full one.

**Whence the days, with no change in substrate/time.** The event is read again (`eventListed`, `eventOffs`) as whoever sees all but the governing paper, and so on until an open one governs. That gives the day, and whether the event was off judged by *that* day, which the whole record's answer can't.

**What is smaller?** Judging again by `readInstance` when the feed is read takes back the false notices only. Who is never told has no row, no day found and no position to read on from, so the scan must know their day anyway; and two judges would stand side by side. Not taken.

**What ends.** A notice raised from S stands till now even once F, before it, gives that reader a day. It must end there, else what was wrongly raised before the change would stand for good. So a notice stands only while the stage is timed from its event.

**Who learns what.** Each reader is judged by anchors whose papers they see. Of the others nothing shows: not in a position (random ids), nor a count; each day that came due has a row of its own, so the day told is that of the reader's own paper.
