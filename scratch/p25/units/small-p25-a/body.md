A to-do whose door is the general "resolve" had nothing to press that ended it, nobody was told in their queue that they were invited to a project, and a question's page read the whole team's open suggestions to find its own. This mends the flaw notices `nvz918v73`, `nbh710tqp`, `nsrcm8z9f`, `n8rfyvhqh`, `naym66txk`, `nm9665gwp` and `nrqgnx3d7`.

- **`ui/feed`, marked done** (`nvz918v73`): `mark_items_done` marks each item chosen, by itself, with who did it and when. It leaves everybody's feed and count, and `recently_resolved` and `what_i_answered` tell it. An item that names its own act is refused (`not_marked_done`), and one marked already too (`item_done`). `take_back_done` brings one back. An item raised anew, or that holds an instance nobody marked, is to do again.
- **`ui/feed`, invited** (`nbh710tqp`): a to-do, `project_invited`, for the member invited, with the project and who invited them; its door is `join_project`. `kernel/authority` has the reader, `invitationsWaitingReader`; `app/plane` gives it.
- **`ui/feed`, its head** (`nsrcm8z9f`): the composition root alone starts it, and a package of screens may import the types of its ops.
- **`slice/citing` and `slice/steps`** (`n8rfyvhqh`, `naym66txk`): `open_suggested_versions` and `open_step_proposals` take `question`, or `null` for any, as `open_hypothesis_proposals` does. `ui/question` asks for its own, and the line on further pages says so.
- **`slice/import`** (`nm9665gwp`): `edition_named` takes an edition's own id and one of its findings, or `null`, and answers the team, the edition and the finding. `ui/question` asks once for each such leg, where it went through every case held; `app/plane` had the same walk for an edition's title, and asks so too.
- **`slice/citing`** (`nrqgnx3d7`): `expungeFromQuestion` says that with no place named, what the question holds and shows no longer goes, and nothing that it shows now. A test held that already.

Nothing changes for `nw408vgaf` here: `claude/ui-ai` mends it.

**For whoever lands `claude/ui-home` or this second:** that branch makes `edge/words` ask a refusal's sentence for each code an item of a set is refused with. `refusals.ts` then needs `not_marked_done` ("This isn't marked done by itself: it leaves the list by an act of its own." / "Open it, and take the act it leads with.") and `item_done` ("This was marked done already." / "What was lately done shows who marked it and when."). On `main` those two don't compile there, so their words stand in `codes/ui-feed.ts`.

**For `claude/six-assistant`:** `listed(openSuggestedVersions)` and `listed(openStepProposals)` of `packages/app/plane/src/tools.ts` have to give `question`, as `openHypothesisProposals` is given it there.

## For harvest map §6

- **A to-do that names no act is marked done for everybody by one member**, whose it is, or anybody where it is nobody's, or an administrator (`7e02jj`), and comes back by an act, so its rung is reversible (`21ce86`). *Tradeoff:* a slip takes it off every list until somebody brings it back, against a confirmation at each.
- **Who marked it is told while what it was of lasts.** A mark doesn't keep to whom the item was shown, so its producer is asked again. *Tradeoff:* once that is over, the others can't read who marked it, against keeping names of projects that outlast them, or telling somebody what they were never shown.
- **An invitation names who sent it**, though an invited member is shown none of a project's participants (`7cvd5p`): it is that member's act toward them, and only owners invite. *Tradeoff:* the member learns the name of one owner before they join.
- **An invitation can't be declined**, since no act does so: it stays a to-do until the member joins or an owner takes it back. *Tradeoff:* it stays in a queue that can't mute it. Whether a member may decline one is open.
- **No item tells of captures to vouch for** (`ny08gx8nx` is no flaw). `1zj258`, by Bob's own answer to DEC-97 of 1 October, says that nothing about held captures is ever notified; the approved design draws one in the queue, and the canon wins in what a screen says or does (item 471). `6mjkke` lists "Vouch for a capture" among the queue's acts, which is to be folded out, or asked of him.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeJEABVR49faWuQ39m
