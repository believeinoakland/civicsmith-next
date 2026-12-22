# `slice/filings`, `slice/escalation` and `slice/plans`: report on the contracts

22 December 2026, branch `claude/contract-plans`. Mode: contracts only; no implementation, nothing bound.

**Done.** None of the three existed. Each is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). Notes, each with its sorted list: `escalation.md`, `filings.md`, `plans.md`.
- `slice/escalation`: opening or saying why not; attaching; judging a response; answering a proposed stage; waiting, stopping, ending; one kind of item; the public acts for a case and the timeline. No consumer.
- `slice/filings`: templates and their reviews; preparing, checking, approving and recording the sending of a text; joint signatories; the hold notice; a check of a member's own words; counsel packets; one kind of item. No consumer.
- `slice/plans`: matters, options, scenarios, checkpoints; preparation, reviews, comments, reports; where it stands; options proposed; one consumer, four kinds of item; the readers `slice/following` waits for.

**The brief.** Its steps 3 and 4 (implement, port tests) do not apply in this mode, and the `CLAUDE.md` and `contract.ts` it says to read first did not exist. "It is pure" isn't so of any of the three. The canon has all three entries (`g137f4`, `w4s90j`, `sjx0qb`), so none was made. Nothing was folded and nothing raised in the viewer.

**Tests.** None kept, dropped, ported or run. Three files of types that must or must not compile were added (`test/contract-types.ts` in each); the type-check runs them. For the build, from the old requirements (the old test files were not opened):
- carry over: every refusal with its control; each edge from the record alone, with the clock moved across a deadline; ending with each condition failing alone; stage 7's five purposes; a blank unfilled; a contradicted sentence; the tiers; a fingerprint one letter off; phases, branches and a duty's state; dispositions untouched by a mark;
- change: evaluations and sendings counted since the stage was entered; the sentence check by `checkSentences`; option dates handed over, not written; a plan with no project;
- drop: second approvals, "send anyway", templates' approval, reviewers' grants, project templates, the five-at-a-time tray, three scenarios at most, refusal numbers and sentences;
- new: the last section of each notes file.

**Checked.** `turbo run typecheck` passes on the three packages with everything they rest on, and `biome check` is clean on their folders. Cited titles were written from the canon by script. Seven cited entries are not settled: `20c81h` (open), `62dj9f`, `7j4qch`, `7px9v2`, `jfns9s`, `ne30sk`, `vgb53y` (provisional).

**Contract changes elsewhere.** None made. Asked for:

| Package | What | Wanted by |
|---|---|---|
| `substrate/obligations` | `arisingIn` for the scheduler, or as a function | `slice/plans` (a matter's promises met) |
| `kernel/record` (recommended) | an owner for the edge kind `cites` | all three, and `slice/determinations` |
| `slice/projects` (recommended) | a place to keep a member's own advocacy text and its check (`rdj7v6`) | nobody's code; an entry without a home |
| `slice/action` | dated entries taken by `createFor` | `slice/plans`; it works without |
| `slice/case-signing` | `registerOpened` has three more takers | all three |
| `found/jurisdictions`, data | templates, phrasings, evidence standards | `slice/filings` |

**Feed items.** Every item of survey G §2.6 has one owner: the table is in `plans.md`.

**Notices.** None of the three packages has one open, so none was taken.

**Decisions.** Points 11 to 23 of `escalation.md`, 13 to 33 of `filings.md`, 15 to 31 of `plans.md`, and the structure lists. Those that most deserve a second look:
- an escalation goes on with the determination that takes its own's place (escalation 11);
- an evaluation counts for stage 4 only if made since it was entered (13);
- a filing with no stated risk waits, and what seeks evidence doesn't (filings 13);
- a member can settle an ask for the team's own benefit in their own words, which the old code refused outright (16);
- a packet needs counsel only at the highest tier, where the old code asked for them with no risk stated too (24);
- after a reply no planning run starts by itself (plans 23);
- a plan of one project may take up another project's determination (16).

**Questions.** For Bob: none. Technical: T1 to T4 of `escalation.md`, T1 to T5 of each of the others, each recommendation followed meanwhile. Worth folding before the build: filings T1 and T2 (links, so that notices reach the package) and plans T1 (`g9q390`).

**Not read.** The old source, but for `escalation/index.mjs` by search and the list of blanks; the old tests. The old requirements of `filings`, `filing-templates`, `action-plans` and `plan-work` cut at about 1,000 to 1,500 characters a paragraph, so a late amendment may be missed; `escalation`'s nearly whole. Harvest map §6: items 309 to 318, 357, 361, 363 (in part), 367, 368 (its opening) and 371; the rest of 319 to 370 by title and by search for these packages' words. The integration-contracts files by search alone. The contracts of `slice/action` and `slice/determinations` whole; the others by the items used here. The four standards groups by title, and the entries on contracts, citations, comments and codes whole.

**For the blind check, where a fault is likeliest:** what `beforeEscalating`, `edges` and `already_attached` tell of something unseen; whether a text can be approved past a contradiction by the way its sentences are marked (`as: "opinion"`); `holds: null` on a packet whose head names a counsel matter; `StandingOffer` after a partial fix; and `PhaseStart` answered as it was asked.
