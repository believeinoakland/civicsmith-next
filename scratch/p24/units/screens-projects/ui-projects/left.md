# ui-projects, after part 2 (Projects, Themes, Project's work): read this, then packages/ui/projects/CLAUDE.md ("What is where")

**Built, pushed on claude/ui-projects:** contract.ts exports `projects`, `themes`, `project`; all three joined in ui/interface (`// ui/projects`). Tests: test/projects.test.ts, test/project.test.ts (29 pass), `drawn` shared in test/drawn.ts; interface.test, say.test, bound.test pass; type-checks of the three. Not run: the packages whole (last writer). Words `screen.project.*` stand sorted in one block in edge/words screens.ts, before `screen.people.add`. ui-drawings.md and owed/ui-projects.md are kept up: go on in both.

**Part 3, Project's people and life:** new files of its own (`project-people.ts`, `project-life.ts`), put into `draw` of src/project.ts in the drawing's order: Members after `ways`/`watching`, then who can find it inside `settings` (a fold; the bar and kinds of work are there), then closing. In project-seen.ts add reads to `Reads` and `asks`, memory to `Memory` and `NOTHING`. `isIn(view)`, `isOwner(view)`; `on: project` where the op's target is a project (all of kernel/authority's), no `on` for slice/projects' and the journal's (`desc.mjs` prints each op's target and rung).
- Who takes no part: `isClosedTo` in project.ts draws the heading and the refusal alone. Asking to join, withdrawing, joining, the skeleton (`projectSkeleton`) and taking on an ownerless project go there: an administrator outside a hidden project lands there too.
- Asking and answering requests to join are drawn on Projects (`asking`, `listed` in projects.ts): move the row's form to parts.ts, don't write it twice.
- Beside a reason or comment with `words`: `expungeWords`. The stake's history rows (`stake` in project-ground.ts) carry `words` and have no act yet: add it there.
- Closing: say first what is open: `readings.work` has stage and questions, `readings.gaps` up to `GAPS` missing (`gapSaid`). `changedSinceClosed` is said already under the bars.
- `readings.work.begunFrom` and `projectOrigin`: nothing is drawn of either yet.
- `byAndWhen` (project-work.ts) and `byWhom` (project-ground.ts) are the same line twice: move it to parts.ts when you need it.
- Compare Project whole with its drawing (draw/d-project-*.png).

**Part 4:** the dashboard and Objective: `progressSaid`, `needStands`, `gapSaid` (objective-said.ts); `aspirationsHeld` and `departing` (project-ground.ts); `strengthOf`; `choosing`/`lookedFor` (looking.ts); milestones for the story. Project links to `/app/objective/<project>` already, and to nothing at `/app/project-dashboard/`: add that link when the dashboard stands. Then what the last writer does besides (canon fold, `package-keys`, the packages whole once by `pnpm check packages/ui/projects packages/ui/interface packages/edge/words`, Biome).

**Contract text for the screens to come** (each `defineScreen(…Impl)`, under `// ---- one project ----`):
- `dashboard`: "One project at a glance, at `/app/project-dashboard/<project>`: what can't wait, the next steps for this member here, each the act itself, and then how it stands, its story in brief and who works on it. A part with nothing in it isn't drawn, and that nothing waits for the member is said." `// canon:27nnqt — A project's dashboard`
- `objective`: "One project's objective, at `/app/objective/<project>`: what it is to establish and what the record must hold for that, how far each need is and what is short; the aspirations of the team, the project and the member, with departures and dead ends; and the goals it serves." `// canon:8kxkt0 — Objective`

**To know**
- `wordsOf(Written)` is for slice/project-stances' `Written` (with `gone`); slice/understanding's and slice/aspirations' has no `gone`: `kept` in project-ground.ts.
- Two contracts have a `declareStake`: ours is kernel/authority's; the test imports only two items of slice/public-read.
- `courtBefore(notice, op.name)`: spread `.after`, put `.note` before the act. Now before a first `open_question` and `set_milestone` too.
- `layout("stack")` puts bare texts on lines of their own; a row with a table panel makes its name a button.
- A question's name is a `thing` of the kind `question`, which no screen opens until ui/question is in: so its name is no link, but "Open it" beside it leads to `/app/question/<question>/<project>`. **Whoever lands: after ui/question, or that way leads nowhere.**
- An op's reason: `reason: "asked"` for a reversible act that takes one; a reasoned act asks by itself.

**Looking at a screen as built:** `node shot.mjs fix2.mjs /app/project/PROJ-b shots/x both both ['document.querySelectorAll("details").forEach(d=>d.open=true)']` (PROJ-b: mai owns it; PROJ-d closed; PROJ-c some untold). fix2.mjs has part 2's answers over fix.mjs. `python3 it.py <package> <item>…` is `canon item` without the noise.

**Contract changes in other packages:** none in a contract. edge/words has words for the six causes of `CascadeEvent` (taken out of test/unmet-types.ts). Must act: none.
**Notices:** none was open on the package. Raised: `n59dfs6yy` (substrate/ties `readTheme`: what was taken out), `n6818t4c7` (slice/project-stances `drawOn`: its comment says the screen draws on with the asking, which the shell forbids). If one is mended before the landing, act on it in themes.ts or project-questions.ts, and in the unit's page.

**Decisions, with their tradeoffs**
- (part 1) Each project of a page is asked for its work and people: 40 requests a page. A theme's counts go to 100, "or more". A member's own projects are searched in the page. A hunch is placed by `acceptThemeProposal`. A stage that can't be told is the "Not yet evaluated" bar with the true reason in its explanation.
- Project asks some 22 reads as it opens, those that change by others' acts again every 45 seconds. No op answers them together.
- Asking a question and drawing on it are two presses (above). Nothing is lost if the member leaves between them.
- "The project's documents" is its selection (`emc1p6`), not what its questions cite: no op lists that. Choosing and taking out are here, since no other screen offers `changeSelection`.
- What a published case met since is `docketOwes`' `contradiction` and `late`; its other kinds are the docket's (ui/case).
- Suggested questions are those surfaced in a run over the project (`questions`, asked in it, `surfaced`); one held to a hidden project is refused by the act, and its own page opens it to the team. Noticed findings aren't shown.
- A milestone's choices are up to 200 questions and 200 steps of the project; what it waits for already always stands among them.
- An error of the bar's reading leaves the phrase beside a strength without letters, not without the phrase.

**For Bob:** nothing.
