# The reason of a voter who left stays while the vote on a removal is open

Item 1084 (Bob, 27 December 2026): "Nobody may while the vote is open." This overturns decision 5 of pull request 1150 (item 1140 (5)), a session's reading, by which the reason of a voter who had since stepped down was no part of the open vote.

It was so in both packages, each shown first by a test that failed: in `kernel/members` such a reason could be expunged with the older words; in `kernel/authority` it was deleted with the vote as the voter left.

## What changed

- `kernel/members`: a voter who administers no more leaves their vote marked as counting no more (`open` 2) for as long as another's vote on the same administrator is open. `expungeMemberWords` keeps its reason back like the others, and `waiting` or `removal_vote_open` says so. Once the vote is over it can be expunged like any other.
- `kernel/authority`: the vote of one who owns the project no more still goes, and its reason is held in a new table, `held_reasons`, for as long as another's vote on the same owner stands. `expungeWords` refuses it with `removal_vote_open`.
- No reader, refusal or type changed; the comments of the two acts did. The sentences of the screens and of `edge/words` stay true as they are.

## Decisions (by the session, none of them Bob's words)

1. **The vote of one who left counts no more and is told to nobody, but its reason is held until that vote is over.** The ruling speaks of the reasons given in the vote, not only of those that still count. *Tradeoff:* whoever is refused is told that the vote's reasons wait, and not that one of them is of somebody who left.
2. **A vote is over once nobody's vote counts, or the one it is on administers, or owns, no more.** When the last voter leaves, nothing is open that anybody is told of. A later vote on the same person is a new one, and holds only its own reasons.
3. **Once a vote on an owner is over, the reasons given in it go with the votes, as before,** the held ones too; the project's history keeps the reason that a carried removal is recorded with. Keeping them would hold words that nobody can read.
4. **Whoever comes back as an administrator or an owner votes anew.** Their old vote never counts again; its reason stays held beside the new one.
5. **Nothing changes for the founder's votes and the last one's.** A vote on the founder, on the last administrator or on a project's last owner isn't open, so its reasons can go. If the last one's own vote on themself opens again as another joins them, the reasons still held wait again with it.
6. **The voter who left is refused like everybody else.** `9vk4q9` makes no exception for whose words they are, nor for the ground.
7. **Votes closed before this are sorted by a migration** (`removal_votes`, step 3): one cast on whoever faces an open vote now, since they last ceased to administer, is taken as cast in that vote. Where all the voters had left in between, a reason of an earlier vote may so wait too long; the other way, one could go for good too soon. In a project such reasons were deleted already, and nothing brings them back.

A deleted project takes its held reasons with it. They are exported to administrators alone, as the votes are, and come back with a copy put back; a copy taken before this gets the migration as its rows come in.

## For the canon

Nothing to fold: `yf9zdg`, `qhktnd` and `9vk4q9` read so already. The ruling that records this says that it takes the place of item 1140 (5).

## Must act

Nobody (`docs/engineering/slices/port/owed/sm-b10-votes.md`).

## Tests

One new case in each package for the voter who leaves, comes back and leaves again; one for the migration.

## Notices it closes

`nqc5wzp9n` kernel/members, `nbkm6aqnk` kernel/authority.

It leaves four open on these packages, none of them of this change: `n7zqrtcgy` and `n9dgq1jqx` (item 1142, said there to be built in pull request 1159), `n1g5mwgz1` (item 1147, said there to be built in pull request 1160) and `nvda4j8r5` (item 1122, whether scanned pages with tables are read by AI).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
