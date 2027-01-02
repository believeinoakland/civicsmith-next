Five screens of `ui/projects`, joined in `ui/interface`. They go on in the order of `docs/engineering/slices/port/e-ui-port.md` (harvest map §6 item 493). What is owed: `docs/engineering/slices/port/owed/ui-projects.md`. Where a screen differs from its drawing, and why: `docs/engineering/slices/port/ui-drawings.md`.

## What is on each screen, and what it lacks

- **Projects** (`/app/projects`): the member's own projects with owners, number of questions and stage; invitations; who asks to join theirs; the listed projects, with asking to join; the newest themes; starting a project.
  Lacks: imported cases (`ui/case`); how busy a project was and when it last changed, which no op answers.
- **Themes** (`/app/themes`, `/app/themes/<theme>`): every theme, searched by name or test; declaring one; one theme with what is placed in it and its hunches apart, each placed or rejected.
  Lacks: what was taken out, with the reasons (`substrate/ties`, `n59dfs6yy`). The page says that it isn't shown.
- **Project** (`/app/project/<project>`): objective, stage and bar, questions, readiness of cases, what it selected, milestones, what moved under its work, stake, lens, members and owners, joining and leaving, who can find it, status reports, what members recall, another team's work done again, closing and opening again, removing words for good.
  Lacks: the action plan (`slice/plans`, `ui/matter`); records requests, matters and actions (`ui/action`, `ui/matter`); preparing, signing and publishing a case, its drafts and docket (`slice/case-signing`, `ui/case`); help with writing and AI for the project (`slice/assistant`, `ui/ai`); "Show me how" (`ui/wizards`); telling the network (`slice/network`); changes of owners that wait (`kernel/authority`, `nwst7cwaf`). A member's own words with their check are refused until `slice/filings` registers its checker.
- **A project's dashboard** (`/app/project-dashboard/<project>`): what can't wait, the next steps for this member, the numbers, how far it has come, the story in brief, who works on it.
  Lacks: what waits of a case (`slice/case-signing`, `ui/case`); whose move an action is (`ui/action`); the way to the rest of the queue (`ui/home`); the kinds of a project's own happenings in words (`slice/project-journal`, `n1rd8y401`).
- **Objective** (`/app/objective/<project>`): what is to be established, the measure of success need by need, progress and what is short, what was noticed, aspirations with departures and dead ends, goals.
  Lacks: "Help me write this" (`slice/assistant`, `ui/ai`).

"Open it" beside a question leads to `/app/question/<question>/<project>`, the address that `ui/question` states on its branch. Until that branch merges, the shell answers there that there is no such page.

Outside the package, only `edge/words` changes (the words of these screens and their refusals; what `leave_as_owner` says is corrected, since the owner leaves at once), and the lists of `ui/interface`.

## How it was checked

- A blind check compared the screens with the canon and the contract. Every finding was mended but one, rejected with its reason (`drawOn`, below), and those that wait for another package's op (`n59dfs6yy`, `nwst7cwaf`).
- **The mends came after that check and nobody has checked them:** bd276528b, about 1,400 lines.
- After the mends, `pnpm check` of `ui/projects`, `edge/words` and `ui/interface` passed: 198 tasks. Biome was clean. `main` was merged in since, without conflict; it brought documents alone, so nothing was run again.
- Looked at after the mends, in light, on made-up answers: Projects and Objective on a desktop, the dashboard on a desktop and a phone.
- **Not checked:** the screens against a running program; Project and Themes drawn again after the mends; the dark theme after the mends.

## Contract changes

`ui/projects` is new: `projects`, `themes`, `project`, `dashboard`, `objective`. No other package's contract changes. Who must act: nobody. `canon merged --dry-run` would raise no notice.

## Decisions, for harvest map §6

The number is to come from the discussion session.

> **The screens of a project and of the themes** (27 December 2026, technical, decided by the sessions that built them, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) The dashboard reads the member's own feed, 200 items at a time, and keeps what names the project, since no op reads it for one project. *Tradeoff:* a long feed is turned page by page, and "Nothing waits" is said only once all of it was read. (2) Asking a question in a project and the project drawing on it are two presses, since the shell makes no act with a rung a step of another. *Tradeoff:* a question may stand asked and not drawn on, and says so. (3) The measure of success changes one need at a time, each with a reason; nothing of a need that no field shows is lost. (4) *Reading* of `rjpqyc`: judging a contact stands on Objective, though `8kxkt0` lists no such act. (5) *Reading* of `e7r034`: status reports, the interview, shared notes and claims stand on Project, though it lists no act of theirs. (6) Some private persons are named to the member only once the program refused the act. *Tradeoff:* one press more. (7) Projects asks for each project's work, people and owners' standing. *Tradeoff:* some 40 requests a page and one for each owner. (8) The story leaves out what has no known day or went on over several, and says so. (9) A status report rests on what the member ticks; nothing is ticked beforehand.
>
> Nothing to fold.

Smaller ones: an aspiration is directed at what the objective is about, and one with progressions keeps them; listed projects are searched 200 at a time, at most 20 shown, and more is said; only the member's own photos are offered for vouching; making an owner isn't offered for a member who asked to leave.

## Left open

- The four flaw notices this unit raised, each on another package, none of which can be met here: `n59dfs6yy` (`readTheme` doesn't answer what was taken out), `nwst7cwaf` (`participants` doesn't answer which changes of owners wait), `n1rd8y401` (the kinds of `projectsTimeline`'s items aren't stated), `n6818t4c7` (`drawOn`'s comment has the screen draw on a question with the asking, which no screen can do).
- What ops offer that the canon gives to no screen stands in the unit's page of what is owed.

**Known faults of this unit:** none.

**Questions for Bob:** none.

## Notices this lands past

None stands on `ui/projects`, `edge/words` or `ui/interface`. `canon notices --below` names these on packages they only use; this pull request changes none of those packages, and closes none.

- The four above: said on the screens as they are, until the owner mends them.
- `vkn739`, telephone numbers that look like figures, which each owner has to meet in what it finds or covers: `n04n9c37c`, `nja4j5qwd`, `n990hegzh`, `n63npa5s1`, `nqtfgkrv0`, `n4v1a2xx0`, `nvvxm9m1n`, `nrbc6ntyd`, `nb021mxsq`.
- `5871np`, the key in a team's copy, which no screen here makes: `nfrv3a7h8`, `nf8wpzdf7`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`.
- Expunging, withholding and copies, mended in the packages that hold the texts: `nd40xjwgh`, `nrqgnx3d7`, `nzyzy66w2`, `nydta7erw`, `nzqt6b68z`, `nzxggwxxq`, `nedtcxjvg`, `nesz30c95`, `npcgem4bx`, `nak4cnqct`, `n3svbmjgc`, `n4fh9ga3g`.
- Reading files and finding telephone numbers in them: `ns3nzkw7x`, `nqh5zx0ct`, `n7rk0wb7r`, `nk34awmqs`, `nq7gh8sab`.
- `nr5373ct1`: the id of a cause is the owner's to count; the screens show a cause as it is answered.
- `nawfrsjzb`: what `search` tells a model, not a screen.
- Of cases, the docket, filings and findings: `nteejx6fw`, `nnp66pceb`, `n9xwqhfc7`, `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`. No screen here signs, sends or publishes.
- Of packages whose ops no screen here asks, met through `edge/words` alone: `n58czv8kk`, `nn08ft8cd`, `n6jptdtan`, `n8qj1gdgt`, `nv1vmzgtd`, `n36ptdmte`.

## Shared files

Pull request 965 changes `acts.ts` and `refusals.ts` of `edge/words` too, and conflicts with `main` elsewhere; 935 shares a list in `edge/words/test`. `claude/ui-question` and `claude/ui-ai` change the same lists. Whoever merges second takes the other in.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
