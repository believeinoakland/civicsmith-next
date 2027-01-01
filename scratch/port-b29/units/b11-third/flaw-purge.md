<!-- For the coordinator to raise: `canon notice substrate/obligations startObligations <this file> --kind flaw`. The item is `startObligations`, which describes and registers the consumer `obligation-transitions`. Found by reading; one failing run of the writer of b11-third fits it. -->
What goes wrong: after a document is purged that gave a day to the event by which a law ends, `obligation-transitions` can record a change that isn't so, for every reader. A duty that nobody owed any more, its due day past, is recorded "overdue"; it is a live deadline again, and `overdueNoticed` tells of it. The next pass, an hour later, records it "discharged" again. Neither row is ever rewritten. That goes against `6t0dsw`. Where the purged document was limited to a project, the members outside it are told a change by a document they could never see, against `8vc2p7`.

Why:
- A purge leaves the event's days stale until time's consumer `when-rebuild` has run (`packages/substrate/time/src/rebuild.ts:15`, phase 40). `obligation-transitions` has phase 40 too (`packages/substrate/obligations/src/transitions.ts`, `PHASE`). Within a phase the order is by name (`packages/kernel/scheduler/src/state.ts`, `ordered`), so `obligation-transitions` runs before `when-rebuild` at the same firing.
- While the days are stale, `eventOf` refuses `when_stale` to every call, whichever attestation went (`packages/substrate/time/src/events.ts:451` and `:706`). `substrate/norms` reads that refusal as no day (`packages/substrate/norms/src/state.ts:175`, `whenOf`) and answers `undetermined`, `eventUndated` (`packages/substrate/norms/src/inforce.ts:244` to `:246`).
- `endReader` takes no duty away on a doubt (`packages/substrate/obligations/src/ended.ts`, `isPast`), so the consumer reads that the law hasn't ended, and records how the duty stands without that.
- An occurrence's own event is guarded: where it is stale, the instance is marked unread (`packages/substrate/obligations/src/named.ts:45`). The event behind a law's bound, or behind a relation's effective day, isn't.

When: only where the hourly pass is due, under way, or marked by an act at the firing that follows the purge. A purge alone doesn't mark it. A deletion is safe: `when-expunged` rebuilds at phase 35.

What would mend it: give `obligation-transitions` phase 41. It then runs after `when-rebuild` in any firing that reaches both. A firing that starts in the middle of the registry, the one before having spent its budget, can still run them the other way round (`packages/kernel/scheduler/src/firing.ts`, `rotated`), so it is surer to derive nothing for an obligation while an event behind its source's answer is `when_stale`, and mark it unread as for its own event. The case: a law ended by an event that two documents date, the due day past, one document purged, and the clock set an hour on before the firing. No change may be recorded.

Older than claude/sm-b11-third: origin/main at a079c321e has the same phases and reads the same way.

Who must act: `substrate/obligations` alone.
