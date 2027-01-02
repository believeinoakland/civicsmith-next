**What waits for the owner of an AI account is now in their queue, where they can settle it.** Until now only the AI pages told of it, so a member had a second inbox (`h6zan6`). Closes the flaw notice nw7g5vgd9.

## What comes into the queue

Five kinds of To-do, each for whoever can settle it, and each gone once it is settled:

| What waits | Told to | Settled by |
| --- | --- | --- |
| A question the assistant may explore today, on an account set to "ask every day" | the account's owners, if they may see the question | answering yes or no; gone at the day's end |
| An account that has to be connected again | the account's owners | connecting it again, or removing it |
| A warning that is new or has changed, about a provider that may learn from what is sent | the account's owners | accepting it, or removing the account |
| An account stopped because a call was charged to the team's hosting account | administrators | letting it go on |
| An AI of the team's own that needs a name at the hosting provider | administrators | giving the name, or removing the AI |

An account's owners are the administrators for the team's, the project's owners for a project's, and the member for their own.

## Decisions

1. **Nothing else about AI comes into the queue** (`13278s`). A limit reached, credit used up, an AI or plan that ends, a new term, an old list, a finished test and the like stay on the AI pages.
2. **The queue and the AI pages derive what waits alike, but the queue adds up no use.** The count of open items is read at every page, so it doesn't go through the calls of the month for figures that no item shows (`waitingOf` in `slice/ai-accounts`). Nothing is told twice to an administrator who also owns the account.
3. **A stopped account of another owner names nothing.** Administrators are told that there is one, not its name, nor whether it is a member's or a project's. Its own owner isn't asked in the queue, since only an administrator can let it go on; they still see it on Your AI.
4. **A question to explore is filed under that question.** The other four are filed under the project for a project's account, under your team's Civicsmith for the team's, and under no case for a member's own. Whoever may not see the question is told nothing of it.
5. **Removing the account, or the AI, is offered beside three of them.** A To-do can't be dismissed or muted, so an owner who doesn't want to accept a warning needs another way out.
6. **An account that its owner switched off asks nothing of them in the queue.** What keeps it from serving is met on the AI pages when it is switched on again. A stop is still told to administrators, since the charge fell on the team.
7. **When a question was put before the owners is now kept,** so that the queue can say when it came. For an AI's missing name, and for a question asked before this change, nobody kept it, and the item says so.

The queue leads to the page where each is settled. That took a few lines in `ui/home`, without which the items would have had no way on.

## For the canon

`6mjkke`, "Your queue", **Acts**: beside "Let the assistant explore today", add "Connect an AI account again; Accept a provider's warning; Let a stopped AI account go on; Name an AI of the team's own at the hosting provider".

## Tests

Four cases in `slice/ai-use`, no AI asked: who is told of a question to explore, that an answer ends it, and that an account switched off asks nothing; that a stopped account of a hidden project gives nothing away, and that a second stop is a new item; that connecting again and accepting a warning each end their item while a limit reached never makes one; and the missing name, in a case that stood.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
