One screen, Question, of `ui/question` (canon `a76290`, `vcecev`), joined in `ui/interface`. The screens go on in the order of `docs/engineering/slices/port/e-ui-port.md` (harvest map §6 item 493). What is owed: `docs/engineering/slices/port/owed/ui-question.md`. Where the screen differs from its drawing, and why: `docs/engineering/slices/port/ui-drawings.md`.

## What is on the screen, and what it lacks

**Question** (`/app/question/<question>` as the team has it, `/app/question/<question>/<project>` as one project sees it):

- its words, who opened it, how far it has come, its history, and who reopened, divided or set it aside;
- the strength on each axis side by side, never one score, against the project's bar, with what holds each grade, what the answer rests on, and a what-if. At a project's address the grades are the project's own, in the box and beside each thing cited, with what sets them; where the team's differ, that is said, with what sets those;
- what supports it and what cuts against it, each with what it carries and why; the marks of tension and the clarifier;
- citing a passage, a rule, a duty, a calculation, another question or another team's finding; taking back, putting back, narrowing, and moving to a newer copy; saying what each thing carries;
- its readings, those suggested among them, compared, decided on and written;
- hunches, side by side; themes; what relies on the question; what published cases froze of it;
- what moved under it and the second look; steps toward an answer, and checks asked for;
- concluding, for the project or for the question itself, with whether it is a finding against an office; taking a conclusion back;
- narrowing, dividing, setting aside and reopening it, and removing words of it for good.

It lacks, and waits for:

- reading in my language, for the team's own writing: no op translates it;
- Plan what to do: `slice/plans`, then `ui/action` or `ui/matter`;
- Help me write this, Ask the assistant, Stop the assistant, and whether the bias a suggested reading was composed under has moved since: `slice/assistant`, `ui/ai`;
- Prepare a case from this: `ui/case`;
- "Show me how": `ui/wizards`;
- citing a connection worked out from the record: no read lists one with what its id is made from. One that is cited is shown.

Outside the package: the words of the screen in `edge/words`, the lists of `ui/interface`, and `lit` of `ui/shell` with one rule in `look.css` of `ui/assets`.

## How it was checked

- A blind check compared the screen with the canon and the contract. Its findings (V1 to V27, A1 to A4) were mended, but for V10 in part (`plurality` keeps its mark) and A2 in part (going through the imported cases stays, since without it such a leg loses its words).
- A second session, which had written none of it, then read the mends (ed2e25496) and what was made while landing (2aa479564: a way to every suggested reading, step and hunch, every reading past the 20th, and every imported case) against the findings. The findings are met, but for the two above. The mends and what stood beside them had these faults, mended in the last commit:
  - sixteen acts were marked as told of what a court can reach, though the notice had never stood over them (`6skcb0`);
  - a published edition to cite was chosen by its place in a list, so one published meanwhile could put another in its place, or the question as it stands now; a narrower part was known by its place likewise;
  - "this is other work" stayed ticked for other words than those it was said of;
  - a suggested reading taken up with nothing changed was sent as edited;
  - three things went silent: other teams' cases that were refused, findings of an edition past the 200th, and setting aside for the team where what relies on the question couldn't be read;
  - that a rule named against an office doesn't bind it (`office_duty_benchmark`) was told only at the button. It is now said where the rule is to be taken out, with the rule's name, as a rule that wasn't named already was.
- **Nobody but its writer has checked that last commit**, which also shows the project's own grades (pull request 970).
- `pnpm check` passed for `ui/question`, `edge/words` and `ui/interface` with all of it and with `main` as of pull request 970. Biome is clean, and the key lists are current.
- Looked at on made-up answers, light and dark, on a desktop and a phone. After the mends it was drawn again with a project that reads otherwise, with nothing cited, and with a version unread.
- **Not checked:** the screen against a running program; every new line in all four views; what 2aa479564 and the last commit added, as drawn; going past 200 imported cases, which no test runs.

## Contract changes

- `ui/question` is new: `question`. Who must act: nobody.
- `ui/shell` gains `lit(row)`, which frames a row and brings it into view (`vcecev`: "a click highlights that leg"). No standing item changed. Who must act: nobody.

`canon merged --dry-run` would raise no notice.

## Decisions, for harvest map §6

The number is to come from the discussion session.

> **The screen of a question** (27 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) A member is asked, thing by thing, what follows were it wrong; the sets of reasons are worked out and read back before they are kept. *Tradeoff:* more questions than one list of boxes. (2) Strengths, names and marks are read for the first 60 things cited and 20 readings, the rest at a press. *Tradeoff:* a request for each. (3) Suggestions come 200 at a time for the whole team, and are turned page by page, since two of the ops take no question. *Tradeoff:* one for this question may stand on a later page. (4) A leg on another team's finding is found by going through every case held. *Tradeoff:* a request for each case, until `slice/import` answers by an edition's id. (5) A suggested reading is decided on only beside all it cites; where that can't be read, neither act stands. (6) *Reading* of `vcecev`: "a click highlights that leg" is a button under the grade, since a press on the badge opens its explanation. (7) At a project's address every letter of the reading it stands on is the project's own; where the team's differ, that is said. *Tradeoff:* the strengths listed under Readings are the team's, and the page says so. (8) A second look is recorded at one cause or at all. *Tradeoff:* not at some with one reason. (9) Nothing is chosen for whoever concludes.
>
> Nothing to fold.

Smaller ones: a hunch joins only what the question cites or is about; at most four hunches stand side by side; a hunch isn't tied to a note here, since "Your notes" turns a note into one; with nothing cited, the sections that the drawing leaves out stay; `ui/feed` is imported for its types alone, as `ui/interface` does (`nsrcm8z9f`).

## Left open

- Five flaw notices this unit raised on contracts beneath it, none of which can be met here: `n8rfyvhqh`, `naym66txk`, `nm9665gwp`, `nsrcm8z9f`, `nrqgnx3d7`. A sixth, `n2jeczfyq`, was met by pull request 970. The first two say that only the first suggestions can be read. That is no longer so here, since the page turns; asking by the question is still what is needed.
- What ops offer that the canon gives to no screen stands in the unit's page of what is owed.
- Long lists that take no act here (what relies on the question, projects that draw on it, its themes) show the first 200, and say so.

**Known faults of this unit:** none.

**Questions for Bob:** none.

## Notices this lands past

One stands on `ui/question`, and this pull request meets it: `n18fhq1h8` (`readStance` answers `axes`), to be closed as it merges. None stands on `ui/shell`, `ui/assets`, `edge/words` or `ui/interface`. `canon notices --below` names these on packages they only use, none of which this pull request changes.

- The five above: said on the screen as they are, until the owner mends them.
- `nr5373ct1`: the id of a cause is the owner's to count. A second look recorded here names the cause as it was answered, and rests on the mend, which is pull request 972.
- `ny08gx8nx`: captures that wait to be vouched for have no To-do; this screen makes none. `nvz918v73`, `nbh710tqp` (the feed's own reads) and `nw408vgaf` (the dashboard of `ui/projects`): not asked here.
- `nawfrsjzb`: what `search` tells a model, not a screen.
- `vkn739`, telephone numbers that look like figures, which each owner has to meet in what it finds or covers: `n04n9c37c`, `nja4j5qwd`, `n990hegzh`, `n63npa5s1`, `nqtfgkrv0`, `n4v1a2xx0`, `nvvxm9m1n`, `nrbc6ntyd`, `nb021mxsq`.
- `5871np`, the key in a team's copy, which no screen here makes: `nfrv3a7h8`, `nf8wpzdf7`, `ndtz921bd`, `n0djzesdy`, `nz0rwrx20`.
- Expunging, withholding and copies, mended in the packages that hold the texts: `nd40xjwgh`, `nzqt6b68z`, `nzxggwxxq`, `nedtcxjvg`, `nesz30c95`, `npcgem4bx`, `nak4cnqct`, `n3svbmjgc`, `n4fh9ga3g`.
- Reading files, and finding telephone numbers in them: `ns3nzkw7x`, `nqh5zx0ct`, `n7rk0wb7r`, `nk34awmqs`, `nq7gh8sab`, `nv1vmzgtd`.
- Of cases, the docket, filings and findings: `nteejx6fw`, `nnp66pceb`, `n9xwqhfc7`, `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`. No screen here signs, sends or publishes.
- Of packages whose ops this screen doesn't ask: `n58czv8kk`, `nn08ft8cd`, `n6jptdtan`, `n8qj1gdgt`, `n1fzs4q54`, `nw7g5vgd9`, `n90cjhnrm`, `n36ptdmte`.

## Shared files

965 and 951 share `pnpm-lock.yaml` alone with this one. Whoever merges second takes the other in.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
