On substrate/time `withdrawEventRelation`, kind flaw. Weight 4. Read in the code on main 735553c0ac (src/event-acts.ts:931).
A member can withdraw a link between two events that they can't see: the act looks for the link by its id alone and doesn't ask whether the call sees what it rests on and its two events. So an id they have from somewhere, as from an older page, takes a link away from those who see it, and tells by its answer that there is one.
Should: a link that the call can't see is answered as one never held, `part_unknown` (8vc2p7), as `withdrawParticipant` does.
Found by reading the code; nothing was run.
