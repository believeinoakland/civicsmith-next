Builds Bob's ruling of 27 December, item 974 (`qrqbta6rm`, "As recommended."), on `bwh1tx` and `qhktnd`: an owner whose removal is voted on votes like any other, a majority is of all owners, and every owner sees the reason given.

**What a member sees now.** While a vote to remove an owner is open, every owner sees on the project's page, beside the one it is about, who began it, the reason given, who has voted and who still has to. The vote stands in the queue, on the home and on the project's dashboard of each active owner who hasn't voted, with the reason beside it. **The owner concerned** sees the same, is asked like the others, and can vote, whatever the number of owners. Nobody else is told, administrators and joined members included. The act itself says, before it is done, that every owner sees at once who voted and the first reason given.

**In the packages.** `kernel/authority`: one rule for any number of owners (`removalBallot`), more than half of all of them; `target_cannot_vote` is gone from `voteOwnerRemoval`; `OwnerRemovalBallot` and the change that waits in `participants` carry `reason`. `ui/feed`: `owner_removal` gives `reason`. `ui/projects` and `ui/home` show it. `kernel/members`: `TargetCannotVote` is about administrators alone. `edge/words`: the owners' rule, what is said of open votes' reasons, and the act's own words.

**Decided in building it:**

1. *The last owner can't be removed by a vote, their own included:* it is refused as `last_owner`, as leaving is (`vykhy2`, `2v5tcg`), and nothing is shown as open. By the new rule alone, one of one would be a majority. *Tradeoff:* a vote the last owner had cast on themself stays kept, and counts again if another owner is added.
2. *The reason shown is that of the first vote that counts,* the same vote whose member is told as having begun it. If that member stops being an owner, both pass to the next vote. *Tradeoff:* the next voter's reason is then shown, which until then was not; the act says that the first reason is.
3. *A reason removed for good is said to have been removed,* in its place, and no other voter's is put there. The vote counts. *Tradeoff:* the history, once the vote is decided, records the next reason still held, which was not shown before.
4. *Votes already open when this comes in follow the new rule as they stand,* with nothing to migrate: a vote the one concerned cast as one of two counts again, and the reason is shown to every owner. Where that makes a majority, it takes effect only once an owner votes again, as where an owner left. *Tradeoff:* whoever wrote that reason had been told that nobody sees it until the vote is decided. Bob's rule is of every open vote, and the history would have shown it to every participant once carried.
5. *There is still no vote against, and none can be withdrawn:* not voting is against, since the majority is of all owners. Nothing in the ruling asks for either.
6. *The reasons of an owner's addition stay untold,* and so does that a later voter gave one.

`docs/development/ux-substrate` of the old repository wasn't open to this session, so whether it has a drawing for this isn't known; the reason has the form that the words beside other acts have on the same screens.

**Tests:** the cases on removals in `participation.cases.ts` turned to the new rule (three owners, two, one, a tie of four, an owner added, gone or deactivated, who is told what); the reason expunged in `expunge.cases.ts`; the item in `ui/feed`; the three screens.

Closes, once merged: `ncaq60bhb`, `n7wcn40w6`, `n8dgbjncf` (`kernel/authority`), `nby27f0ym` (`kernel/members`), `n12mmfhm8` (`ui/projects`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
