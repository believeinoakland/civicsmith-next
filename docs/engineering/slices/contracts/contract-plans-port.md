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
| `slice/projects` | an op that keeps a member's own advocacy text and its check in their own hidden project (`rdj7v6`) | half of an entry, built nowhere until then |
| `slice/action` | a slot by which `holdCheck` learns which action another package's bundle is for (`actionOfFiling`) | `slice/filings`: a purge of a draft under a hold on its action |
| `slice/assistant` | a function giving a run's instructions, with no caller's sight | `slice/plans` (`InstructionsReader`) |
| `slice/action` | dated entries taken by `createFor` | `slice/plans`; it works without |
| `slice/case-signing` | `registerOpened` has three more takers | all three |
| `found/jurisdictions`, data | templates, phrasings, evidence standards | `slice/filings` |

**Feed items.** Every item of survey G §2.6 has one owner: the table is in `plans.md`.

**Notices.** None of the three packages has one open, so none was taken.

**Decisions.** Points 11 to 25 of `escalation.md`, 13 to 36 of `filings.md`, 15 to 38 of `plans.md`, and the structure lists. Those that most deserve a second look:
- an escalation goes on with the determination that takes its own's place (escalation 11);
- an evaluation counts for stage 4 only if made since it was entered (13);
- a filing that claims a breach waits for its risk to be stated, and one that claims none doesn't (filings 13);
- a member can settle an ask for the team's own benefit in their own words, which the old code refused outright (16);
- a packet needs counsel only at the highest tier, where the old code asked for them with no risk stated too (24);
- after a reply no planning run starts by itself (plans 23);
- a plan of one project may take up another project's determination (16).

**Questions.** For Bob: none. Technical: T1 to T4 of `escalation.md`, T1 to T5 of each of the others, each recommendation followed meanwhile. Worth folding before the build: filings T1 and T2 (links, so that notices reach the package) and plans T1 (`g9q390`).

**Not read.** The old source, but for `escalation/index.mjs` by search and the list of blanks; the old tests. The old requirements of `filings`, `filing-templates`, `action-plans` and `plan-work` cut at about 1,000 to 1,500 characters a paragraph, so a late amendment may be missed; `escalation`'s nearly whole. Harvest map §6: items 309 to 318, 357, 361, 363 (in part), 367, 368 (its opening) and 371; the rest of 319 to 370 by title and by search for these packages' words. The integration-contracts files by search alone. The contracts of `slice/action` and `slice/determinations` whole; the others by the items used here. The four standards groups by title, and the entries on contracts, citations, comments and codes whole.

**For the blind check, where a fault is likeliest:** what `beforeEscalating`, `edges` and `already_attached` tell of something unseen; whether a text can be approved past a contradiction by the way its sentences are marked (`as: "opinion"`); `holds: null` on a packet whose head names a counsel matter; `StandingOffer` after a partial fix; and `PhaseStart` answered as it was asked.

## Fixes

22 December 2026, from `contract-plans-verify.md`. 35 fixed whole; V27 fixed with one half rejected; V37 stands as it was in the contract and waits for a fold. Each new type was given a line in the package's `test/contract-types.ts` where a type can catch it; what only a promise says is for the build's tests.

| Finding | | Why, in a line |
|---|---|---|
| V1 | fixed | A matter the call may not see is left out whole; support, `suspectedAlone` and the checks are the reader's own, `undetermined` where something is withheld. |
| V2 | fixed | No mark is given to a call that may not see its reply, on the plan, an option or in the history. |
| V3 | fixed | `already_attached` is said of escalations the caller may see; one they may not see stops nothing. |
| V4 | fixed | An unseen reply reads `null`, and `metBy` leaves out its entries and dates. |
| V5 | fixed | `basisMoved`, `moved` and `text_moved` go by what the call may see. |
| V6 | fixed | Whoever may not see a matter of a packet may not see that the packet exists, whatever its project. No new refusal. |
| V7 | fixed | Listing by something unseen answers none, in the four lists. |
| V8 | fixed | The attaching of another project's action is left out of a case's record. |
| V9 | fixed | `not_unanswered` refuses `none` where a reply waits, or nothing says that one is late. |
| V10 | fixed | `Attached.dates`; an empty list is that none is stated. |
| V11 | fixed | The To-do goes to the first who can see the condition, else to nobody yet, shown to the members who can. |
| V12 | fixed here | An evaluation is in force until stage 4 is entered again. The fold is worded in `escalation.md` T2; this task folds nothing. |
| V13 | fixed | `nothing_to_document` asks only for a determination or a question. |
| V14 | fixed | A sending and a taking back name the version. |
| V15 | fixed | A sending takes a document, never an account; `sent.asApproved` says whether its words are the approved ones. |
| V16 | fixed | Only a text of an action that claims a breach waits for its risk. |
| V17 | fixed | The words are a `Wording`, and the mark comes back with the file. |
| V18 | fixed | Whatever is pointed out is resolved, the assistant's too, and a pointing is not set aside (`pointing_stands`). |
| V19 | fixed here | Only the member's own hidden project; no `pointed`. Keeping the text is asked of `slice/projects`, since this package's scope is the team's. |
| V20 | fixed | `marked`, on the head and in the file, in place of `privileged`. |
| V21 | fixed | A hold on the text's action counts for an expunging; `actionOfFiling` lets `slice/action` ask for a purge. |
| V22 | fixed | An approval taken back counts for nothing. |
| V23 | fixed | Both docs say that how a sentence is stated never lifts a contradiction. |
| V24 | fixed | `template_starter`. |
| V25 | fixed | A concluded question stays live and hypothetical (K5131); `established` is now `concluded`. |
| V26 | fixed | The option that documents isn't asked why; "begun" is defined. |
| V27 | fixed; half rejected | A reminder comes off after a close or a decline. Defaults rejected: the old requirement (R29, K613) leaves them to the screen, `slice/action`'s merged contract offers none, and the entry says only that the member sees them. |
| V28 | fixed | A review carries `historyAt`, to read on from. |
| V29 | fixed | A judgment stands on only while its condition is word for word the same; a rewritten chosen option stays chosen, and says so. |
| V30 | fixed | A later judgment takes the earlier one's place, with a note; `checkpoint_judged` is gone. |
| V31 | fixed | A checkpoint is taken up before its day; a paused plan's day to look again can be too. |
| V32 | fixed | `infraction` can be said anew; for a determined matter the outcome says. |
| V33 | fixed | `lobbies: { restores: null }` is told apart, and refused (`requirement_missing`), as Bob ruled (K590 (6)); so no flag is needed. |
| V34 | fixed | `MatterSupport` has `short`; `PlanShown.legal` holds the venues and organizations. |
| V35 | fixed | The run's instructions are kept with the option and the proposal; `optionProposals` lists the runs. |
| V36 | fixed | The administrators are told, for a plan of no project. |
| V37 | left to the coordinator | The contract already follows K660 and `gnxwr1`. The fold of `g9q390` is worded in `plans.md` T1, to be made before the merge. |

**Contract changes, and who uses them.** All are in these three contracts, which have not merged. Only `slice/plans` imports two of them, and it takes no changed item: `Filings`, `Escalations`, `EscalationId`, `EscalationState`, `Stage`. No other `contract.ts` names any of the three.
- `slice/filings`. Changed: `TextListed.sent`, `recordTextSent`, `takeBackApproval`, `holdNotice`, `checkOwnWords`, `PacketShown.marked` for `privileged`. New: `OwnHiddenReader` (at start), `TemplateStarter`, `NotOwnHidden`, `PacketMarks`, `PointingStands`, `actionOfFiling`.
- `slice/escalation`. Changed: `Attached.dates`. New: `NotUnanswered`.
- `slice/plans`. Changed: `MatterShown`, `OptionSupport`, `OptionAsked.lobbies`, `OptionOrigin`, `OptionProposed`, `optionProposals`, `PlanListed.suspectedAlone`, `PlanShown`, `PlanNote`, `PlanChange`, `ScenarioShown`, `judgeCheckpoint`, `takeUpItem`, `remindMeOfOption`. New: `ShortReader` and `InstructionsReader` (at start), `MatterSupport`, `OutcomeSays`, `RequirementMissing`, `CheckpointUnknown`, `LegalBeside`. Gone: `CheckpointJudged`.

**Checked.** `turbo run typecheck test` on the three packages passes; they hold no test but the type tests, which the type-check runs. `biome check` is clean on their folders.
