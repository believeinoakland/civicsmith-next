On `slice/question-reading` `flagOf`, kind flaw. Weight 2, since it may tell of a paper that the member can't see. Found by reading the code, not by a run; so on main today.

A question that stands on an event says "may have changed" to a member who sees the event but not the paper by which its day moved, or by which a participant was put right.

Cause: `flagOf` (src/flag.ts) shows a flag's event where the member sees a leg that it reached and the thing it happened to (`sourceSeen`). It doesn't ask `eventMovesSeen` of `substrate/time` whether the member can see that the event moved. `slice/determinations` (`flagsTold`) and `slice/success-records` do ask it.

Example: an event whose day everybody can see. A paper limited to one project is read and gives it another day. A member outside that project opens a question that rests on the event, and is told that it moved. They look at the event and find the same day as before: so they learn that something they may not see bears on it.

What it breaks: aqdamk, m3nb22.

To mend: for a cause that time set off, the event of a flag is `seen` only where `eventMovesSeen` answers "seen", asked by its source, instant and cause; else it is given as any other event that the call can't be told of.
