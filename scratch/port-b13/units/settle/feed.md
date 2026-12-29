What goes wrong: an owner who is asked in their queue, or on the project's dashboard, to vote on another owner's removal isn't told who has voted. `ballot` (`src/items.ts`) gives `acted` as a count alone. The item names whoever began the vote (`by`) and, in its detail, who has still to act; a second or later voter is named nowhere. This shows only once a second vote is in and the removal still waits, so in a project with four owners or more. The dashboard of `ui/projects` (`wordsOf`, `src/dashboard-steps.ts`) shows the summary without the detail, so there who has still to act is missing too, with any number of owners.

What it breaks: `qhktnd` (every owner sees who began it, the reason given and who has voted; harvest map §6 item 974), and on the dashboard `y7tt9b` (who must still act). Project itself shows both names and is right (`waiting`, `src/project-people.ts`). The old drawing has it in the queue's row too: "Agreed: Mai. Awaited: you and Rosa." (`docs/development/ux-substrate/screens/mock-screens.js`, `OWNER_ROW`; words `queue.endorsement-owed.owner.summary.remove`).

What to change:
- `ui/feed`: for `owner_removal`, a value `voted` in the detail, the members of `tally.acted` in one line as `awaited` has them, and the comment of `ballotOpen`.
- `edge/words`: a sentence for it in `ballot_open`, "Voted for it: {voted}.", said with who has still to act.
- `ui/home` draws the detail already. `ui/projects`: its dashboard shows the detail of an open vote beneath the summary.

Of an owner's addition the drawing names those who agreed as well, and Project does so already; the same value may serve it.

How sure: read in the code of main (4e546728a) on 27 December 2026; nothing was run.
