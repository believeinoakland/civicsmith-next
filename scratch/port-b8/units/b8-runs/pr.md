This stands on pull request 1096 and lands after it: until then the diff shows that one's changes too.

What the assistant proposes for an action or for a text to be sent now belongs to the project its run is over. Before this, words drawn from a hidden project's work could reach the whole team wherever the action was for no project. It closes the flaw notices `n9j6hn2zq` (`slice/action-dates`) and `nj55g00nr` (`slice/filings`). The assistant isn't on `main` yet, so nothing has leaked.

## What changed

- **Both packages keep the run's project with the proposal.** It is taken from the run, never from what the assistant says. Only someone who sees that project finds the proposal in the lists, can take it up or set it aside, or can have it expunged. To anyone else it is as one never held.
- **A sentence pointed out in a text** (`slice/filings`) shows its reason, and holds an approval back, only for those who see the project.
- **The assistant's reason stays out of the text.** When a member resolved a sentence, the reasons for it were copied into that version of the text, which leaves with an export of the team's record. A project's reason now stays with the proposal, which never leaves.
- **A member's own proposal goes on as it did.** So does one from a run over no project.

## Decided

1. *Someone who doesn't see the project may approve and send a text while the project's suggestion is unresolved.* They are told nothing of it: holding their approval back, or saying that something is withheld, would tell them it is there.
2. *What was resolved for a project's reason stays resolved when a member who isn't told of it writes the next version and gives the mark back.* Otherwise the project would have to resolve it again after each such version. Nothing tells that member.
3. *An expunging is told as before.* The history of an action has a line for a member's own act of expunging, with their reason, also where a proposal was removed. It names no proposal and no project.
4. *The mark in a text still keeps the proposal's id,* by which it is known what was resolved. It leaves with an export, without words and without the project.
5. *A request for work still concerns its action or its text.* The assistant's part finds the project from that.

## Checked

`pnpm check` passed for both packages and `edge/words`. It ran before the last changes of 1096 (`substrate/ties`, `substrate/obligations`) were merged in; after that merge both packages were type-checked, and their tests were not run again.

A new case in each package has a run over a project propose on an action for no project, and compares what someone inside and someone outside is told and may do. The one in `slice/filings` also covers approving, resolving, the next version and expunging.

The table of proposals in each package gains one column by a migration. Older proposals have none and are read as before.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018Bhcego1q1uiXXCt618C4k
