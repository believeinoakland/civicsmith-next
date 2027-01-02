A to-do whose door is the general "resolve" had nothing to press that ended it, nobody was told in their queue that they were invited to a project, and a question's page read the whole team's open suggestions to find its own. This mends the flaw notices `nvz918v73`, `nbh710tqp`, `nsrcm8z9f`, `n8rfyvhqh`, `naym66txk`, `nm9665gwp` and `nrqgnx3d7`.

- **`ui/feed`, marked done** (`nvz918v73`): `mark_items_done` marks each item chosen, by itself, with who did it and when. It leaves everybody's feed and count, and `recently_resolved` and `what_i_answered` tell it. An item that names its own act is refused (`not_marked_done`), one marked already too (`item_done`), and another's, saying who it is with (`item_anothers`, `0rc6yv`). Where several marked one, each seeing a part, a member is told of the mark by which what they see was done, and never of a later one, which would tell that there is more than they may see. `take_back_done` brings one back. An item raised anew, or that holds an instance nobody marked, is to do again.
- **`ui/feed`, invited** (`nbh710tqp`): a to-do, `project_invited`, for the member invited, with the project and who invited them; its door is `join_project`. `kernel/authority` has the reader, `invitationsWaitingReader`; `app/plane` gives it.
- **`ui/home`**: "Mark it done" on such an item, on the queue and the home; "Mark them done" where several are chosen; "Bring back" beside what was lately done; and "Join" on an invitation. The home draws an invitation from the projects, as before, and so not from its item too. That nothing was lately done is no longer said where not everything could be read.
- **`ui/feed`, its head** (`nsrcm8z9f`): the composition root alone starts it, and a package of screens may import the types of its ops.
- **`slice/citing` and `slice/steps`** (`n8rfyvhqh`, `naym66txk`): `open_suggested_versions` and `open_step_proposals` take `question`, or `null` for any, as `open_hypothesis_proposals` does. `ui/question` asks for its own, and the line on further pages says so.
- **`slice/import`** (`nm9665gwp`): `edition_named` takes an edition's own id and one of its findings, or `null`, and answers the team, the edition and the finding. `ui/question` asks once for each such leg, where it went through every case held; `app/plane` had the same walk for an edition's title, and asks so too.
- **`slice/citing`** (`nrqgnx3d7`): `expungeFromQuestion` says that with no place named, what the question holds and shows no longer goes, and nothing that it shows now. A test held that already.

**For `claude/six-assistant`:** `listed(openSuggestedVersions)` and `listed(openStepProposals)` of `packages/app/plane/src/tools.ts` have to give `question`, as `openHypothesisProposals` is given it there.

## For harvest map §6

- **Whose a to-do is, and who ends it, the canon settles, and it is built so:** whom it is with, anybody where it is nobody's, or an administrator who sees it (`7e02jj`); one member's act ends it for everybody (`8z1fmq`, `09f9kk`); and the others are told who and when (`pzk1wd`, `jgjdb8`). No ruling since says otherwise.
- **A mark comes back by an act**, so its rung is reversible (`21ce86`), and it asks no confirmation. *Tradeoff:* a slip takes it off every list until somebody brings it back, against a confirmation at each.
- **Who marked it is told while what it was of lasts.** A mark doesn't keep to whom the item was shown, so its producer is asked again. *Tradeoff:* once that is over, the others can't read who marked it, against keeping names of projects that outlast them, or telling somebody what they were never shown.
- **An invitation names who sent it**, though an invited member is shown none of a project's participants (`7cvd5p`): it is that member's act toward them, and only owners invite. *Tradeoff:* the member learns the name of one owner before they join.
- **An invitation can't be declined**, since the canon lets somebody invited view and join, and nothing else (`xchknf`): it stays a to-do until the member joins or an owner takes it back. *Tradeoff:* it stays in a queue that can't mute it, though its project can be put off to a day.

Closes, once merged: `nvz918v73`, `nbh710tqp`, `nsrcm8z9f`, `n8rfyvhqh`, `naym66txk`, `nm9665gwp`, `nrqgnx3d7`; and `nztxs7h2v`, on `ui/home`, whose queue offers no vouching already.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
