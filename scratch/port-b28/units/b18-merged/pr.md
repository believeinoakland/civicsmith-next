A norm's next version is known where its enacting vote was merged into another record

Closes the flaw notice ncxnaaaq0 on `takenBack` of `substrate/norms`. A norm keeps the id of the event it was declared with. Once that event is merged into another record of the same vote, its relations stand under the other id, and three comparisons in `src/taken-back.ts` held the one against the other. Each now compares the ids that the events stand under, as the call sees them (`standingOf`, by `eventOf` of `substrate/time`).

What is said before and after, in each place:

- **Whether the later vote enacted the next version** (`enactmentTakenBack`). Before: "not known" from that vote's day on. After: the next version tells what came of it, and it is named as `next`.
- **Whether a later version was enacted by the vote that ended the norm** (`endTakenBack`, `link`). Before: that version wasn't found as the one between, so the end read "not known" until the third version had started. After: the end stands, by the version between.
- **Whether the vote that took the end back enacted a later version** (`endTakenBack`, `until`). Before: "not known" for good. After: "not known" until that version starts, then "not in force".

Each answer is now the one given where the vote was entered once. Before the merge nothing changes: two records are not taken for one vote until a member says so. A version that the call may not see, or that counts for nothing, still tells nothing. The events given to `takenBack` are read once each, though two of their ids name one event.

Decided: the comparison is mended where it is made, and only once something took a vote back, so that a norm of which nothing did costs no further read. No contract item changes.

Looked at with nothing to mend: `substrate/norm-binding` asks `takenBack` and compares no events itself, but for the ids that an asker leaves out, which it gives out in the same form; `substrate/like-cases` reads the standing id before it asks what reversed an act.

Two cases in a file of their own (`test/merged-votes.test.ts`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
