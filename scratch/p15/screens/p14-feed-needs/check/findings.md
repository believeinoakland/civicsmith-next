V1 defect packages/kernel/authority/src/participation.ts:148 (contract.ts OwnerlessProject / OwnerlessProjectsReader)
`since` is MAX(deactivated_at) of the present owners. A project can become ownerless without a deactivation: ann (owner) is deactivated at t1; bea, the other owner and active, leaves at t3 (leaveAsOwner refuses only where ownersOf().length <= 1, and counts inactive owners). The project then has no active owner since t3, and the reader answers t1, a time when bea was active and in charge. The same where the active owner is removed by vote. The type promises "since when" none is active.
Breaks: OwnerlessProject's promise in contract.ts; vabm8t.

V2 gap packages/kernel/authority/src/participation.ts:45 (removalBallot), src/ballots.ts:9, contract.ts BallotTally / OwnerRemovalBallot
Deactivated owners are in `eligible` and `awaited`. BallotTally promises the count is "among those who may act on it as they stand now", "how many may act at all", and that fewer than needed means it cannot carry as things stand. A deactivated owner cannot act. Owners ann, bea(target), cy(deactivated), ann has voted: tally is acted [ann], awaited [cy], needed 2, eligible 2, which reads as able to carry; nobody can act. Same for a pair whose other owner is deactivated. OwnerRemovalBallot says inactive owners are awaited, so the two items contradict each other, and nothing in the answer lets a reader tell it. The count needed must stay of all owners (bwh1tx); who may act, and who is awaited, must not name them as able to act. Administrators' ballots do leave out what nobody can act on.
Breaks: BallotTally's promise; y7tt9b.

V3 standard packages/kernel/authority/src/administrators.ts:215, src/participation.ts:335 and :379; contract.ts agreeOwner, voteOwnerRemoval, voteAdministratorRemoval, AlreadyVoted
Three standing ops now accept a second act by one who has acted, where they refused before, and carry the change. None of the three items says so (endorseAdministrator does, for its own); AlreadyVoted still reads "The caller already voted on this removal", which is now true of an accepted call. For the two removals only the new BallotTally tells it; for agreeOwner nothing in the contract does. The reason typed the second time is dropped without a word when the first is held.
Breaks: xh1y8s; the task's "no item that stands changes".

V4 standard packages/kernel/credentials/src/keys.ts:62 (and contract.ts:737, :748)
"the pending key stands on every administrator's roster, from which the task feed tells them", and the contract's "the task feed, which reads the pending keys on keyRoster", are untrue beside pendingKeysReader, made for the feed. The comment in src can be mended without touching a standing item.
Breaks: 253mer, xh1y8s.

A1 gap packages/kernel/authority/contract.ts:1838 (beside OwnerRemovalBallot), account "Open", owed page
An owner proposed waits for every owner's agreement, and no reader or op tells the other owners: only the agreeOwner answer, to whoever pressed. The account leaves it open because the task named three ballots. The canon counts adding an owner among the ballots (kjh81t) and "Add an owner" among the queue's acts (6mjkke), and y7tt9b wants who must still act shown. The votes are already held in OWNER_VOTES (kind 'add'), so the reader can be made in this package; the ui/feed code for it is that package's.
Breaks: y7tt9b, kjh81t, 6mjkke, pe4434; BUILDERS.md rules 6 and 7.
