## 1. On `splitEvent`, kind flaw. Weight 2.
Two events joined by mistake can't be parted again. `mergeEvents` (src/event-acts.ts, from line 670) moves every relation of the absorbed event to the kept one, withdraws those between the two, and makes the absorbed id an alias. `splitEvent` (from 767) moves the attestations named, with their participants and choices, to a new event: the relations stay with the kept one, those withdrawn stay withdrawn, and whatever cites the absorbed id (a duty, a question, a finding) goes on reading the kept event. So one act of a government would keep the links and duties of another.
Should: whoever joined two events, or any member, can take that back with a reason, and each has again what was its own, by its own id (c8rw4e, vydbpq).
To do: an act that takes a joining back, from what `merged_in` and `merged_into` of the log and the join itself keep of what moved. Until there is one, no screen offers `mergeEvents`, and an event entered twice can't be put right (njtpakgw0, part 2).

## 2. On `correctParticipant`, kind flaw. Weight 3.
Somebody recorded as having taken part in an event who took none can only be replaced by somebody else: no op withdraws a participation. And once one is corrected, no read tells who stood there before, who changed it and why, though all of it is kept (`replaced_by`, `replaced_author`, `replaced_reason`).
To do: withdraw a participation, with a reason; and answer with an event what was corrected or withdrawn of who took part, as far as the call sees what stated it.
