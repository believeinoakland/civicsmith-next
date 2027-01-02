# Reading of J2b by R-B: substrate/norms, norm-binding, time (`keptAt`, `atRemoved`), calendar (`writtenAs`)

**SOUND after one commit of mine** (branch claude/sm-b28-normsread; only substrate/norm-binding). By reading, but for what "Ran" names. pr-j2.md was open before I read the diff, against b28-build.md: my view isn't blind of it.

## Mended
1. **(weighed) A binding could read undetermined where it held.** `laterEditions` (adoption-ends.ts) told by the text of the kept start whether two editions were adopted at one event. Since J2b each adoption keeps the id that its member knew, so two from one joined event may have two ids. Where the event's day is known only to a month, each then read as perhaps ended by the other: "adoption_undetermined", for everybody. Two ids could stand there before J2b too, where one adoption came before the joining; J2b makes it commoner. Now the events are compared by the one that stands. New case in event-joined.
2. **A kept id was let out by `bindingTurnsOn`.** Its `events` gave the kept ids to any call, not to the whole record alone: obligations force.ts, rule-stands.ts and determinations grounds.ts ask it with a member's sight, and `standsOn` passes on those that were withdrawn. So the hidden id could be named to whoever knew only the other, and determinations would count an adoption's own event as a further one. Now by `knownAs`. Two assertions added to the older case. pr-j2.md's ruling 8 said otherwise and is corrected.

## The questions
- **Learning of a hidden event by what was declared by its id:** nothing more found. Relation, start, end, enactment, detail, override, search, force, what went, adoption, reliance and proposal are each asked with the instant of their row, and answered by `knownAs`. What went goes by `knownBy`, which is empty for who never knew it. The uptake's own words aren't answered by any read of a proposal.
- **In force, or not, by a day they can't see:** no. An event not told is "not stated"; a day is always read by `eventOf` with the call's own sight.
- **"Not stated" for whoever was rightly told before:** only who came to the joined event by a paper added after the joining, as agreed (paper-read 1). Taking a joined-in event's papers out by a split, which would do it to all, is refused (`events_joined`).
- **Engine reads with kept ids:** `boundSeen`, `basisSeen`, `readBound` and `relationEnds` stay within norms; each `eventUndated` and override end leaves by `knownAs`. `takenBackBy` and `Undoing.event` are the id that stands, which whoever sees the event reads anyway.
- **`keptAt`:** a norm made in the very millisecond of a joining, or with the clock behind it, is dated one millisecond after it, only where its maker would else not be told of it. The order is true, the millisecond isn't. Nothing in norms or norm-binding turns on it but what `readBefore` and `lastFor` compare, which stay right. calendar's `writtenAs` does the same as before.
- **`atRemoved`:** right. An id guessed of a hidden event tells only of statements that named that id.
- **slice/norm-answers:** still meets it. It asks everything as the whole record, which knows each event by the id it was kept by, so `mayEndBy`, `events`, `eventUndated` and `uncounted` are of one id. case-checks' `bindsWithout` too. counsel-packets leaves out relations alone. The feeds of moved days and of reversals tell all ids of an event (time cascade.ts `idsOfEvent`, relation-feed.ts `idsRead`).

## For the coordinator, not mended
1. Weight 1: `uncounted` and `without` match an event by its kept id alone, while `mayEndBy` and `events` answer the known one. They differ only for a call that knows the event by another id. No caller leaves events out with such a sight today. For the whole record they could differ only where the absorbed event's own first paper was purged and a law was then kept by that id after the joining.
2. case-checks' mark over a measured breach holds the ids of events, so a held check over a joined event may fall due once after this landing. Nobody is told anything untrue.

## Ran
Types of norm-binding: green. test/event-joined: 2 cases, passed at the first run. Nothing else; biome ci clean.
## To run at the joint
norm-binding whole (both mends are in it), with the list in left-j2.md. Who uses `bindingTurnsOn` beside that list: slice/determinations, case-checks, norm-answers, success-records.
