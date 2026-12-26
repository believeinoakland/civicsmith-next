bn-2: done, committed on claude/bn-2 (worktree /home/user/bn-2, on claude/bn-1); not pushed, no pull request.

Notices met, for closing with the pull request: n10tfk990 (time), nsq30m5nw and n69amy59s (norms; the second came in after the task was written, asks for one change with the first), np4h1wrxp (money-sums). Raised: one flaw notice on `substrate/time` `startTime` (below).

What was done
- substrate/time: src/moved.ts (new) is the one judge of whether an act moved an event's date, for whoever reads it: it reads the held days and every status before and after the act, and compares the when and what dateGiven answers, reader by reader. One cascade (`date_moved`) an event, in the act's transaction, and none where nothing moved. Through it go setStatus, attest, setWhere, taking up a proposed participant, chooseGoverning, mergeEvents, splitEvent, importSourceRows and the rebuild after a purge. `daysMoved` is gone.
- The like of the flaw, mended too: a first day (attest and its kin), for all or for whoever sees no other; a status by a source's row; the id of a canceled event absorbed in a merge; a purge that takes the canceling notice, also where a split left the status with another event, or an act comes before the alarm.
- substrate/norms: portionOf, portionsOf, forcesOf, knownThroughOf, inForce (and factSeen, by which the record resolves portions and forces) answer the scheduler's call as normDocuments does (`textKnown`). The text itself, detail parts, isMeasure and the search are unchanged.
- substrate/money-sums: summable admits the scheduler's class; reconcile too (the like): slice/contradiction and slice/contradiction-acts ask it in whatever call they are read, and take a refusal for no difference. That either asks it in the scheduler's call today was not verified.
- Tests: two new cases in time (events, purge), one widened (import status), one new in norms and in money-sums. Two expectations in time were changed: the cascade of a repeated marked import is of that call alone (as its contract says), and acceptTimeProposal answers `cascade`.
- pnpm check of the three packages passes; biome is clean; the packages that use the changed answers type-check (not their tests: ci runs them). `canon merged --dry-run`: no contract notice raised.

Contract changes and users
- time setStatus, attest, setWhere: answer `Event & { cascade }`; acceptTimeProposal: `{ made, cascade }`. Additive: no user changes. CascadeReach says when a date moves; comments of importSourceRows and mergeEvents in step. Users: some ten packages' tests, ui/find, ui/subjects, edge/words. Must act: none.
- norms and money-sums: comments and the class admitted alone. Must act: none.

Technical decisions, with the tradeoff
- A first day given where there was none, and a day given again, count as a moved date, by the task's words; the code said before that a first day was no move. Tradeoff: more flags on what cites an undated event.
- A when that moves while the event is canceled still sets the cascade off, though dateGiven answers none both times: the contract promised it, and a finding may state the day. Tradeoff: a flag that a package dating by the event has no use for.
- `moved` of importSourceRows stays the events whose when moved (an existing case asserts that a status isn't told there); a canceled one stands in `cascade` alone.
- Readers are told apart by the distinct limits on the documents behind an event, branched on only where the answer turns on one. Tradeoff: the work can double with each distinct limit on one event; exact, and few such limits are expected.
- Of several rows of one import that attest the same event, the date before the first and after the last are compared: one cascade, and none where they moved it and back.
- An act on an event that a purge left stale tells of the purge first, as a cascade of its own; the act's answer holds only its own reach.

Left for others (the unit's page has it: docs/engineering/slices/port/owed/bn-2.md)
- The notice raised on time `startTime`: an attestation may rest on a dated fact of one document and a passage of another; a purge of the second takes the day or status for every reader and no cascade tells it. It needs a table with a migration, which this unit was not given; the notice says how. Found by reading, not by a trial. It stands open on a package this branch changes, so whoever lands it judges it against BUILDERS.md, rule 6.
- n69amy59s also suggests a kind of standard with kept text in tools/world and a case in slice/determinations: not written, since they are outside the three packages. nsq30m5nw's case through citeLeg likewise; both are shown at the level of norms.

Possible questions for Bob: none.
