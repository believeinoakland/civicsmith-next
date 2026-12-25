# claude/w7-operations-after: a sweep by its id, a project's own slate, and the screen that shows them

**State.** Finished and committed on claude/w7-operations-after (worktree /home/user/w7-operations-after). Not pushed, no pull request opened: the task asked for neither. Waits for nothing: 727, 733 and 741 are on main, and origin/main is merged in up to ac38638f4 (744, 742). Merge it again before landing.
**Checks.** `pnpm check packages/slice/sweeps packages/ui/intake packages/edge/words` passed on the merged tree; biome clean on the three. The key lists matched the canon before main was merged in. `canon merged --dry-run`: no contract notice.

**Done**
- (a) slice/sweeps: `readSweep`, under the caller's sight, a hidden one, an absent one and a malformed id all `act_unknown`. `dueSlate` takes `project`: `null` for any, or one project's; a project not seen is `project_unknown`.
- (b) ui/intake: `due_slate` is given the project shown, or `null`, and the picking is gone. One watch, request or sweep is read by its id (`read_watch`, `read_named_request`, `read_sweep`), from a list or by its address; before, it was looked for page by page in its list. That fetching is paused stands at the top of each, a sweep that never ran included, which said it before only in its "How it stands" line.
- Not built, by item 716 (Bob, 15:54 UTC): the act that removes a whole act, with the documents shown before it and the sentence on the log of looks. Nothing of it was there to take out.
- edge/words: `act_unknown` said "request or watch"; it names watched addresses and sweeps now. `screen.watched.not-found` and `.not-here` are gone, as nothing uses them.
- (c) The paper slice-sweeps.ts has left splits/contracts/; the links to it lead to the package. One line of port/ui-drawings.md is brought up to date.
- (d) Tests: one new case in slice/sweeps (`readSweep`), the slate's case now covers one project; in ui/intake one case for what is asked for, in place of the one on the picking.
- Page: docs/engineering/slices/port/owed/w7-operations-after.md.

**Looked at**, over given answers, light: a project's page, a watch, a sweep and an absent act, taken at desktop and phone width; nothing overflowed. I opened three of the pictures (project and sweep at desktop, watch at phone). I did not draw the design beside them: no component or layout was changed.

**Contract changes.** `dueSlate` (argument `project`, code `project_unknown`) and `readSweep`, both as the paper had them. Users of `dueSlate`: ui/intake and edge/words, both changed here. Must act: none.

**Notices: read, nothing asked of the code.** Close them once the pull request has a number.
- slice/sweeps, raised by the split (`c2spkwej8`): n1h19z542, n1wm9dahz, n6cemq0eq, n9khf25d7, nd16wbzta, ndqn04zt0, nezkxmhcb, nf85ry8ae, nmcpgddzd, nngmfpj0f, nwqwaq4ct, nx9qdecv9, nxph46w1n.
- slice/sweeps: nsaxvydfe (`zk9t2b`: asking an archive what it lists is no fetch of an act's); nsxbrsmdh (`j69h1r`: no table here asks who gave the team something).
- ui/intake: nw7xa3eez (`5871np`: the name of whoever told a member something travels unlocked; the lines that cite it are about what shows a document genuine).
They were listed before main was merged in at the end, so look once more for newer ones.

**Decisions, each with its tradeoff**
1. An act that isn't there reads as every refused read does ("This could not be read. There is no such ... that you can see. Go back to the list."), not as a sentence of its own. *Tradeoff:* a little less plain than "nothing is here"; but it is the shell's one form, and tells hidden from absent no more than the program does.
2. The pause on one act's page comes from its looks or runs, since the act read by itself doesn't carry it. *Tradeoff:* where those can't be read, the notice at the top is missing; the act's own "How it stands" still says that fetching is paused where that keeps it from running.
3. An id of no known kind is asked for as a watch, and answers that there is none.

**Left as it is.** Item 715 for a sweep isn't built, as rulings-figures.md has it. That page still calls the paper of slice/sweeps by its old lines; it is another unit's page.

**Questions for Bob:** none.
