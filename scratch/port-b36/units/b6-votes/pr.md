Builds Bob's items 974 and 985 whole. An administrator whose removal is voted on votes like any other, a majority is of all administrators, and every administrator sees who began the vote, the reason given and who has voted (`6gpj97`, `x2qz0s`, `yf9zdg`). An open vote on a project's owners names who has voted wherever an owner is asked to vote, and an owner can vote to stop being one and stay in the project (`qhktnd`, `y7tt9b`, `1yhsmv`).

**What a member sees now.**

- *Members and a member's page, for an administrator:* every open vote on who administers, under "Votes under way" and on the page of whom it is about: "rosa voted that teo no longer be an administrator. 2 of 3 have voted for it. Voted for it: dev, rosa · Still to act: ana, teo. The reason given: …". Whoever has voted already sees it too, and is offered the act no more.
- *On an administrator's own page,* while a vote on them waits for them: "Vote to stop being an administrator" beside "Step down as administrator", with a line that tells the two apart.
- *What removing an administrator takes,* in words and by the number of administrators: more than half of all, both where there are two, and nobody where there is one.
- *In the queue, on the home and on a project's dashboard:* a vote says by name who has agreed and who must still act. A reason that was removed for good is said to be, for an administrator's removal as for an owner's.
- *On Project, an owner's own row* has "Vote to stop being an owner" beside "Stand down as owner…".

**In the packages.** `kernel/members`: `voteAdministratorRemoval` takes the vote of the one concerned, and refuses the last administrator as `last_administrator`; `AdministratorRemoval` carries `reason`, and its tally counts and awaits the one concerned; `TargetCannotVote` is gone, from `kernel/authority` too. `ui/feed`: the detail of an open vote has `voted`, is `unacted` where nobody has acted, and `enough` where as many have as it needs. `ui/settings` asks `administratorBallots`, which no screen asked before. `ui/projects`, `ui/home`, `edge/words`: as above.

**Decided in building it: the vote on an administrator,** as items 974 and 982 have it for owners, which item 985 (1) applies here:

1. *The team's last administrator can't be removed by a vote, their own included:* it is refused as stepping down is, and nothing is shown as open. *Tradeoff:* a vote they had cast on themself stays kept, and counts again if another administrator is added.
2. *With two administrators both must agree,* by the general rule and by no exception. So nobody is removed against their will where there are two.
3. *The reason shown is that of the first vote that still counts,* the same vote whose member is told as having begun it. If that member stops being an administrator, both pass to the next vote. *Tradeoff:* a reason not shown before then is; the act says so before the vote.
4. *A reason removed for good is told as `null`,* no other voter's is put in its place, and the vote counts. *Tradeoff:* the record, once the vote is decided, holds the next reason still held as that of the removal.
5. *Votes already open follow the new rule as they stand,* with nothing to migrate. Where they now make a majority, the removal takes effect only once an administrator votes again.
6. *Only administrators are told,* in their own signed-in session: no other member, no assistant, no scheduler, and not the operator's token.
7. *The act says that every reason given stays in the record and can be in a copy of it.* The votes have always travelled in a copy, marked for administrators alone; before, nobody was told so.
8. *Deactivating an administrator needs no change:* it is still refused until this vote has removed them as one (`gxq6jx`). *Adding one* is unchanged.

**Decided in building it: the screens:**

9. *One sentence, "Agreed: {voted}.", serves all four votes in the queue,* an owner's and an administrator's, to add and to remove, as the approved drawing has it. *Tradeoff:* on Project and on Members the same is headed "Voted for it:" where it is a removal.
10. *Where nobody has acted yet, that is said,* and no empty "Agreed:" stands there: so it is where the operator proposed an administrator, or whoever began an addition has left the vote.
    *Where as many have acted as it needs,* as when one who hadn't voted leaves, it says that this is enough and who can carry it by doing the same again, and no longer names those who have agreed as still to act.
11. *An owner may begin the vote to stop being one; an administrator is offered it on themself only once somebody has begun it.* An owner's vote is the one way to give up ownership and stay in the project, but an administrator who steps down stays a member, alone and at once, so a vote begun on oneself would only wait for the others. *Tradeoff:* the program would take such a vote, and no screen offers it.
12. *An owner is offered it unless nobody else owns the project, or they have voted already.* Other owners count whether or not they are active, since the majority is of all owners. *Tradeoff:* where too few of them are active, the vote can be begun and waits; the page then says that too few can act now.
13. *The act has the same name on one's own row or page whoever began the vote:* "Vote to stop being an owner", or "an administrator", and not "Vote to remove this …". What it says it does names nobody as "they", since it is pressed about oneself too.
14. *Members lists proposals of an administrator beside removals,* since both are open votes and `administratorBallots` answers both. A member's is acted on in their row or page. Somebody not yet a member has neither, so their proposal is agreed to right there, and the queue leads to it: the last administrator's word makes their link, which is answered once, and the queue took that word without showing the link. *Tradeoff:* one more step from the queue.
15. *An open vote is told from the record, not from what this visit's own vote answered.* So it is there after the page is opened again, and for those who didn't vote.
16. *The drawing's column "Who votes" is left out of the table by size,* since all vote now. The drawing says that the one facing removal doesn't vote and that at two nobody can be removed; item 985 is later, and governs.
17. *Stepping down now says that every administrator there is then must agree* for one to come back (`xr00fe`); it said that another one must.
18. *The founder can be voted out like any other administrator.* `6gpj97`, reworded by Bob's item 985, makes no exception, and his items 367 (c) and 381 have "the founder where they still are one". `c6wr2r` says that the founder "cannot be voted out by administrators": that sentence came on 19 December from the old program's drawings, where the founder held the hosting credential. It is overtaken, and is to be reworded in the canon; the code needs no change.
19. *Standing down as an owner stays as it is* (`vykhy2`): at once, and out of the project. The drawing calls the vote itself "Stand down as owner"; here that name keeps meaning leaving.

The screens were drawn from given readings on a desktop and a phone, and set beside the drawings of Members, of Project and of the queue's row.

**Tests:** in `kernel/members`, the cases on removal turned to the new rule, and a reason expunged; in `ui/feed`, the detail's values, where nobody has acted, and where enough have; in `ui/projects`, the detail on the dashboard and the own row; in `ui/settings`, the votes it takes, an open vote on Members and on the member's page, and one's own; in `ui/home`, a reason removed for good, and where a proposal of somebody not yet a member leads. `pnpm check` of those five, `edge/words`, `kernel/authority` and `app/plane` passed.

Closes, once merged: `ng18f7qjq` (`kernel/members`), `nec51mt2e` (`ui/feed`), `ngfq61qks` (`ui/projects`). It also takes in the changed entries told by `n32yx1t4q`, `n5gv7xahq`, `nfqndxtz7`, `nt0phgwna` (`kernel/members`) and `n6j9nntb3` (`ui/settings`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
