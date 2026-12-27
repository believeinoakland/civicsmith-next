# ui/projects, whole: five screens, built (parts 1 to 4). Branch claude/ui-projects, committed, origin/main merged in. Part 4's commits are NOT pushed.

**Done.** `contract.ts` exports `projects`, `themes`, `project`, `dashboard`, `objective`, all joined in `ui/interface`. Part 4: the dashboard (`dashboard*.ts`), Objective (`objective*.ts`), a way from Project to the dashboard, `test/dashboard-objective.test.ts` (11 cases) and the new ops in the names' test. Words `screen.project-dashboard.*` and `screen.objective.*`. Both screens were compared with their drawings, desktop and phone, light and dark, on made-up answers, never against a running program; the differences are in ui-drawings.md.
**Canon.** Folded: `mwd750`, kind package, under `5nqts2` (change cvhpb3pa4), with sources to section 6 items 431 and 493 and `implements` to the five screens; `package-keys` written; the population map agrees.
**Tests.** `pnpm check` of ui/projects, ui/interface and edge/words, once, after the merge of origin/main: 198 tasks passed, 0 failed. Biome is clean on the three.

**Contract changes in other packages:** none. Must act: none. New dependencies of ui/projects, for types alone: slice/citing, slice/content, substrate/calendar, substrate/time, ui/feed (`ui/interface` imports its types too).
**Notices taken:** none was open on the package. **Raised:** `n59dfs6yy` (substrate/ties `readTheme`: what was taken out), `n6818t4c7` (slice/project-stances `drawOn`'s comment), `n1rd8y401` (slice/project-journal `projectsTimeline`: the kinds of its items aren't stated, so the story can only say "Something your team did in a project").

**Whoever lands**
- `canon notices --below` lists 52 open notices on what the changed packages use, those three among them. If one of the three is mended first, act on it: themes.ts, project-questions.ts, or `SOURCES` in dashboard.ts; and in the unit's page.
- Land after `ui/question`: "Open it" leads to `/app/question/<question>/<project>`, nowhere until then. That branch changes the same lists.
- `/home/user/ui-ai` runs beside this too.

**Decisions of part 4, with their tradeoffs**
- The feed has no read for one project, so the dashboard reads the member's own, 200 at a time, and keeps what names the project. Against: with a longer feed the member turns the page here; the screen says when there is more.
- Acts taken in a step: vouching, answering a request to join, agreeing to an owner or voting one out, taking up a question, moving or keeping a citation. Every other item leads to where it is seen to. Against: a press more for those.
- A citation's item names no leg. So "Compare the two" asks for the question and the notices of its legs on the documents the item names. Of a citation in a version beside the live basis it sends the member to the question.
- Only the member's own photos are offered, those that may go together at once, any other after them. No op raises these, so they stand first, as drawn.
- The story leaves out what has no plain day, month or year, times in UTC among it, and says so. Against: a happening with such a time is on the timeline alone.
- "Can't wait" counts the project's own dates and conclusions to look at again. All lead to the project's page.
- A number read in part isn't shown. What couldn't be read is said.
- The measure of success is changed one need at a time, each with a reason. Against: two needs are two acts. A flow of steps is followed for something the objective is about, and is found by its name.
- An aspiration can be directed at what the objective is about alone, and at no progression. One that has others keeps them.
- Judging whether two aspirations contradict stands on Objective, though `8kxkt0` lists no such act: `rjpqyc` makes it a member's, and no other screen shows aspirations.
- Removing words for good stands where every text is listed (what was worded before; everything written on an aspiration or a goal), not beside each text shown.

**Decisions of parts 1 to 3, with their tradeoffs**
- Each project of a page is asked for its work and people: 40 requests a page. A theme's counts go to 100, "or more". A stage that can't be told is "Not yet evaluated", with why.
- Asking a question and drawing on it are two presses, as are starting from a project and bringing its work along: the shell makes no act with a rung a step of another.
- "The project's documents" is its selection. A milestone's choices are up to 200 questions and 200 steps.
- Project asks some 32 reads as it opens, ten more only at a press.
- A project is called ownerless once every owner was read as inactive: one read an owner.
- An owner who wants to leave stands down first. Making an owner isn't offered for one who asked to leave.
- Status reports, the interview, shared notes and claims stand on Project, though `e7r034` lists no act of theirs, since the canon has them be the project's. To take them out: `told(view)` in project.ts, project-accounts.ts and its three reads.
- A report rests on what the member ticks; nothing is ticked beforehand, and the draft is never put in their field.
- A closing kept by both authority and slice/projects is told once, matched by who and when.

**Left out, by the task:** in docs/engineering/slices/port/owed/ui-projects.md, "Owes", each with what it waits for; what ops offer that no screen has stands there too.
**For Bob:** nothing.
