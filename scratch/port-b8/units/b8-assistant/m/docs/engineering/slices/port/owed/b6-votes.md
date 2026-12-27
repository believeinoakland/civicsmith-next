# `b6-votes`: who votes on an owner's or an administrator's removal, and who sees it

Harvest map §6 items 974 and 985, mending `ng18f7qjq`, `nec51mt2e` and `ngfq61qks`. What the changed contracts ask of the packages that use them is done in the same unit, so nobody is left to act.

## Must act

- `kernel/members` `AdministratorRemoval`, `administratorBallots`, `AdministratorBallotsReader` -> none: `ui/feed` hands on the reason, and `ui/settings` and `ui/home` show it.
- `kernel/members` `voteAdministratorRemoval`, `LastAdministrator` -> none: `target_cannot_vote` is gone, and the last administrator is refused as `last_administrator`, which `edge/words` has words for; `ui/settings` offers the vote by the new rule.
- `kernel/members` `expungeMemberWords`, `OwnRemovalVoteOpen` -> none: no screen offers the act, and `edge/words` has the refusal's words.
- `kernel/members` * -> none: comments, and `TargetCannotVote` gone, which nobody used.
- `kernel/authority` `expungeWords` -> none: `ui/projects`, the only one that offers it, doesn't offer what is refused.
- `kernel/authority` * -> none: it hands on what `kernel/members` offers.
- `ui/feed` `FEED_ITEMS` -> none: the detail of an open vote has `voted`, and is `unacted` where nobody has acted and `enough` where one more act carries it; `edge/words` has the sentences, by which `ui/home` and `ui/projects` draw it.
