The comment on `Mandate` says that an address a redirect leads to "is judged by a request or a sweep as any other". A member's own request to capture an address (`intake/gathering`, `registerNamedRequests`) can't keep that: it names one address, so a request that waits its turn would be refused at the first redirect to another, where the same member's call there and then, under no act, follows it.

What `intake/gathering` does, and its contract now says: an own request covers its address, and wherever a redirect leads from there as the source's own answer, to be captured while it is open. No caller directs a fetch by that: the source named the address in its answer to the one the member named (rsmtt6).

How sure: seen in both contracts.

Recommended: the comment says "by a sweep, and by a request another package keeps, as any other; a member's own request to capture an address covers it, as that member's own call would". The type and the code of `intake/fetch` need no change, since `covers` is told how the address was reached.

Raised by the unit w4-gathering (docs/engineering/slices/port/owed/w4-gathering.md).
