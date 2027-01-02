Builds the rest of Bob's item 974 on the owners' screens (`qhktnd`, `y7tt9b`, `1yhsmv`): an open vote names who has voted wherever an owner is asked to vote, and an owner can vote to stop being one and stay in the project.

**What a member sees now.** In the queue, on the home and on the project's dashboard, a vote that waits for them says beneath its summary who has agreed and who must still act, by name: "2 of 3 have acted, and 4 can. Agreed: mai, rosa. Still to act: ana, dev. It takes effect as soon as 3 have." On Project, an owner's own row has "Vote to stop being an owner" beside "Stand down as owner…", with a line that tells the two apart: the first keeps them in the project, and an owner until more than half of all owners have voted for it, their own vote counted; the second is done at once and takes them out of the project.

**In the packages.** `ui/feed`: the detail of every open vote has `voted`, the members who have acted, in one line as `awaited` has those who haven't. `ui/projects`: the dashboard shows that detail; the own row offers `voteOwnerRemoval`. `edge/words`: the sentence, the label and its line, and what the vote does. `ui/home` draws the detail already.

**Decided in building it:**

1. *One sentence, "Agreed: {voted}.", serves all four votes,* an owner's and an administrator's, to add and to remove, as the approved drawing has it ("Agreed: Mai. Awaited: you and Rosa."). *Tradeoff:* on Project the same is headed "Voted for it:" where it is a removal.
2. *The vote to stop being an owner is offered unless nobody else owns the project, or the member has voted already.* Other owners count whether or not they are active, since the majority is of all owners. *Tradeoff:* where too few of them are active, the vote can be begun and waits; the page then says that too few can act now.
3. *It has the same name on the own row whoever began it:* also where another owner did, it reads "Vote to stop being an owner", and not "Vote to remove this owner".
4. *What the act says it does now names nobody as "they",* and says that the person stays in the project, since it is pressed about oneself too.
5. *Standing down stays as it is* (`vykhy2`): at once, and out of the project. The drawing calls the vote itself "Stand down as owner"; here that name keeps meaning leaving, and the vote has its own.

Both screens were drawn from given readings on a desktop and a phone, and set beside the drawing of Project and of the queue's row.

**Tests:** the detail's value in `ui/feed`; the detail on the dashboard; the own row with another owner and without.

Closes, once merged: `nec51mt2e` (`ui/feed`), `ngfq61qks` (`ui/projects`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
