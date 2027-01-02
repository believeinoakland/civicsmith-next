**`carryOutcome` tells the same as `holds`.** Weight 2. Found by reading, on the joint of `claude/sm-b26-cure` (60f9813967); not by a test.

Way: a member withdraws the event of a harm or a cure, as recorded by mistake; another paper, which they can't see, still holds that event. They ask to carry the outcome to a case. It is accepted where such a paper counts, and refused `nothing_to_carry` where nothing else holds the event.

Cause: `subjectSeen` (src/outcomes.ts) takes the harm or the cure by the call's own sight, and since that branch one that was told to the member before the withdrawal is told them still. `outcomeRefused` then goes by the whole record. Before, both cases were refused alike, `consequence_unknown` or `cure_unknown`.

To mend, with `holds`: in `subjectSeen`, where the harm has `event_withdrawn` among `stirred`, or the cure reads `because: event_withdrawn`, refuse `nothing_to_carry` before the whole record is asked. Breaks: 8vc2p7.
