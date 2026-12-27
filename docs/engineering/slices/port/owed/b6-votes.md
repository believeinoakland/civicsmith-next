# `b6-votes`: an administrator whose removal is voted on votes too

Harvest map §6 item 985, mending `ng18f7qjq`.

## Must act

- `kernel/members` `AdministratorRemoval`, `administratorBallots`, `AdministratorBallotsReader` -> `ui/feed`: the comment of `ballotOpen` says that `administrator_removal` has `reason` too and is told to the one concerned like the others; the item gets both by itself.
- `kernel/members` `voteAdministratorRemoval`, `LastAdministrator` -> none: `target_cannot_vote` is gone, and the last administrator is refused as `last_administrator`, which `edge/words` has words for.
- `kernel/members` * -> none: comments, and `TargetCannotVote` gone, which nobody used.
- `kernel/authority` * -> none: it hands on what `kernel/members` offers.
