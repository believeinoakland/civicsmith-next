Building Project and Themes (#969) showed four faults in packages beneath them. All four are mended, and the two screens now show what they had to leave out.

- **What was taken out of a theme.** Members take a placement out, or reject a hunch, and give a reason, but nothing ever told the reason to anybody. `readTheme` of `substrate/ties` now also answers what was taken out: the placement as it stood, whether it was withdrawn or rejected, by whom, when and why, the latest first. One in a document that the reader can't see is left out, uncounted. Themes lists them under "Taken out". (`n59dfs6yy`)
- **A change of a project's owners that waits.** When some owners had agreed to make a member an owner, or voted to remove one, the project's page couldn't say so. `participants` of `kernel/authority` now tells it to the project's owners: who began it, who has acted, how many it takes and whom it waits for. Nobody else is told, or can tell that they aren't: not the member proposed, nor an administrator. Project shows it on the member's row, and offers the act only to those it waits for. One of two owners can now vote there on their own removal, which needs both; no screen offered that. (`nwst7cwaf`)
- **Asking a question in a project.** The contract of `slice/project-stances` said that a screen draws on a question in the same press as asking it, which no screen can. It now says that these are two acts, the second offered beside the question once it is asked, as Project does. (`n6818t4c7`)
- **What the projects' items on a timeline are.** The contract of `slice/project-journal` now names their three kinds, and `edge/words` binds its words for them to that type, so that a kind added later without words fails the build. (`n1rd8y401`)

Closes the notices `n59dfs6yy`, `nwst7cwaf`, `n6818t4c7` and `n1rd8y401`.

Another notice stands open on `slice/project-stances`, `n2jeczfyq` (what sets each letter of a project's own reading), raised for `ui/question`. This pull request changes one comment there and doesn't settle it.

## For harvest map §6

Decided by the session under Bob's delegation:

- A change of owners that waits is told in `participants`, to every owner alike, whoever faces a removal included, and to nobody else, as their queues have it already. The reasons stay untold until it is decided. *Tradeoff:* a member proposed as an owner learns it from the owners, or once it is done.
- What was taken out of a theme says apart whether it was cut to the limit, so that a screen that shows only what stands doesn't say that something is missing. A hunch that a member took up and placed elsewhere isn't among it, since nothing was taken out.
- Asking a question in a project and drawing on it stay two acts. *Tradeoff:* a second press, against `slice/inquiry` writing in a project's record in its own act.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
