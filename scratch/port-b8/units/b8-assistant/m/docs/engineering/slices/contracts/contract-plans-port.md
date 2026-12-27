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
- after a reply no planning run starts by itself (plans 23; *wrong, and corrected on 23 December:* one starts within the act of recording it, where the account's owner switched that on);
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
| V25 | fixed | A concluded question stays live and hypothetical (K5131, a session's reading and not Bob's); `established` is now `concluded`. |
| V26 | fixed | The option that documents isn't asked why; "begun" is defined. *Since 23 December one that seeks evidence is asked too.* |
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
| V37 | settled the other way, 23 December | `g9q390` stands: Bob's words of 9 October and the rule he approved on 11 October are later than K660. `gnxwr1` has the exception now. |

**Contract changes, and who uses them.** All are in these three contracts, which have not merged. Only `slice/plans` imports two of them, and it takes no changed item: `Filings`, `Escalations`, `EscalationId`, `EscalationState`, `Stage`. No other `contract.ts` names any of the three.
- `slice/filings`. Changed: `TextListed.sent`, `recordTextSent`, `takeBackApproval`, `holdNotice`, `checkOwnWords`, `PacketShown.marked` for `privileged`. New: `OwnHiddenReader` (at start), `TemplateStarter`, `NotOwnHidden`, `PacketMarks`, `PointingStands`, `actionOfFiling`.
- `slice/escalation`. Changed: `Attached.dates`. New: `NotUnanswered`.
- `slice/plans`. Changed: `MatterShown`, `OptionSupport`, `OptionAsked.lobbies`, `OptionOrigin`, `OptionProposed`, `optionProposals`, `PlanListed.suspectedAlone`, `PlanShown`, `PlanNote`, `PlanChange`, `ScenarioShown`, `judgeCheckpoint`, `takeUpItem`, `remindMeOfOption`. New: `ShortReader` and `InstructionsReader` (at start), `MatterSupport`, `OutcomeSays`, `RequirementMissing`, `CheckpointUnknown`, `LegalBeside`. Gone: `CheckpointJudged`.

**Checked.** `turbo run typecheck test` on the three packages passes; they hold no test but the type tests, which the type-check runs. `biome check` is clean on their folders.

## Landing

22 December 2026. `main` merged in at pull request 257, without a conflict; the lockfile needed no change. The whole tree type-checks (101 of 101), no citation of the three is stale, and no test was run: none of the packages both sides changed is here, and what was changed below is contract alone.

- **Made here, both small and with no code behind them yet:** `slice/action` has a slot, `registerBundleAction`, that `actionOfFiling` fills, so a hold on an action keeps its drafts, approved texts and packets from a purge. `slice/assistant` has `runInstructions`, which fills `InstructionsReader`.
- **Met by `main` meanwhile:** `substrate/obligations` answers whether every promise is met by `everyDutyMet`, from the scheduler (pull request 254). `arisingIn` no longer says it, and `slice/plans`' consumer now names the right one.
- **Left listed, with why:** the op that keeps a member's own advocacy text (`rdj7v6`, `slice/projects`), a new op with shapes still to be designed: until it is added, half of that entry is owned by nobody. An owner for the edge kind `cites` (`kernel/record`, which has code). Dated entries taken by `createFor` (`slice/action`): decision 21 of `plans.md` does without. The Oakland profile's templates, phrasings, evidence standards and legal organizations (`found/jurisdictions`).
- **Canon changes:** folded 23 December 2026 with `s-plans-fix-port.md`; `g9q390` is left as it was.
- **Notices:** none was open for any of the three, so none was closed. `slice/action`'s open ones are about canon entries, for its own code.
- **For Bob:** nothing, so there is no `FOR-BOB` file.

**Promises that rest on others, and takers, by package**, for the order of the code:

| Package | What |
|---|---|
| `kernel/record` | nothing more: it registers `cites` itself (`CITES`) |
| `slice/determinations` | before all three: `determinationOf`, `breachStands`, its feed, declines |
| `slice/action` | before all three: `actionOf`, `recordSentFor`, `createFor`, `linkMatter`, `actionsChangedAfter`, `responsesAfter`, clocks and correspondence. It takes `actionOfFiling` (`registerBundleAction`), escalation's `escalationActs` (`registerOutwardActSource`), and the expungings under a hold of each of the three (`registerRemovedUnderHold`) |
| `slice/content`, `slice/import` | before filings: the passages and accepted findings a sentence rests on |
| `slice/escalation`, `slice/filings` | before `slice/plans`, which reads where each matter stands from both. They don't need each other |
| `slice/assistant` | gives plans `runInstructions`; takes `FILINGS_WORK` and `PLAN_WORK`. Neither waits for it: without it nothing is proposed |
| `slice/publication`, `slice/case-preparation`, `slice/import` | a finding's strength against another project's bar, for the root's `ShortReader`. Until then plans says that it can't be told |
| `slice/following` | takes `planReader` and `planMarkable` from plans; no watch is asked about for a plan until then |
| `slice/case-signing` | fills `registerOpened` of all three |
| `slice/projects` | the op for `rdj7v6`, in the first build; its page takes `plans` and `remindersLeft` is taken by plans |

Can be written first, on merged packages and stand-ins: escalation's stage table, declines and exit; filings' templates and their reviews; plans' matters, options, scenarios and notes.

## Technical decisions, for harvest map §6

Recorded, condensed, as item 372 (12).

> **The contracts of filings, escalation and plans** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/escalation.md`, points 11 to 25, `filings.md`, points 13 to 36, and `plans.md`, points 15 to 38, each with its structure, which hold every other point with its tradeoff). (a) *An escalation goes on with the determination that takes its own's place.* Where the new one finds no breach, no stage is proposed and a member ends or stops it. *Tradeoff:* "one determination" becomes one line of them. (b) *An evaluation is in force only for the reply it judged.* *Tradeoff:* one more evaluation for a second reply that says the same. (c) *A filing that claims a breach waits for a member to state its risk; one that claims none never waits.* *Tradeoff:* a filing that claims nothing can go out with nobody having judged its risk, and the page says so. (d) *Everything pointed out in a text is settled before its approval, the assistant's pointings too; a policy position or an ask for the team's own benefit can be settled by the member's own words that it is neither.* It holds by item 36, Design Requirement 12: no tool gates a member's work. `xnx12s` gains a sentence saying so and loses none. *Tradeoff:* a poor pointing costs a line, and a member may let a real one stand, by name. (e) *A counsel packet needs a named counsel only at the highest tier, and is seen by nobody who may not see a matter it is about.* *Tradeoff:* a packet can say that nobody stated the risk, and a colleague may make a second one unknowing. (f) *A plan may name no project, and may take up another project's determination or question.* *Tradeoff:* less private by default, and two members can read one plan differently. (g) *Recording a reply starts a run for options, within the member's own act, for each open plan it reaches that they could ask for themselves, where the owner of the account that pays has switched that on.* The account is the project's own, else that member's. It rests on Bob's words of 9 October 2026, "The system's support for actions should respond to reported responses by investigating how it affects the actions being taken or planned. The action options should be updated accordingly.", and on Action v0.2 rule 16, approved whole by him on 11 October; both are later than K660's "never automatic" of 30 September, which still holds for every other start. By the session: the switch is off until the owner sets it, the member sees beforehand what it would start and cost, a paused plan gets none, one run goes at a time for a plan, the member gets a receipt, what the plan's own project keeps from AI is kept from the run whoever pays, and a run refused isn't tried again. *Tradeoff:* a reply that reaches several plans costs several runs, and a team that never finds the switch gets none. (h) *A question somebody concluded is still planned for as suspected, until a member determines.* A session's reading, the old one's too (K5131), and no ruling. *Tradeoff:* the page has to say "concluded, not yet determined". (i) *A litigation hold on an action also keeps the texts and packets made for it,* by a slot of `slice/action` that `slice/filings` fills. *Tradeoff:* one more thing for the root to wire, and one forgotten is silent. (j) *Whoever goes ahead of documenting a possible infraction is asked why, whatever they start, a request for evidence too; it asks and never blocks* (`r366w0`; Bob, 11 October 2026: "is an act with a reason"). *Tradeoff:* a records request started from a plan takes a line more. (k) *One date is one item: where an option's date falls the same day as a date on its action's clock, the option's reminder moves to the action's clock and is kept there alone* (`xenz0n`; Action v0.2 rule 6). *Tradeoff:* two different things due the same day under one action are told as one. Folded with it (`s-plans-fix-port.md`): `ksjztj`, `jd70fs` and `s0wwq3` (`cqwrjhana`, then `cwgvsytgb`); `gnxwr1` and `72p2gr` (`cw3rns2g5`, then `cjk6bkqc6`), `g9q390` left as it was; the links of `g137f4`, `rdj7v6` to `slice/projects` too, and `xnx12s` (`cykcvnnbx`); and, for items 372 (2) (a), 375 (4) and 367 (a), `q990ap` (`cwz8tjnmf`), `r3y9ev` and `5xtc28` (`c8fs7hd3z`), and `mxjzg3`, `0pr841` and `2s39kf` (`cv9c1fpfe`, whose wording `ckt2nwwhv` corrected and which stands as corrected; item 372 (6)). Owed in the first build (item 313): the op that keeps a member's own advocacy text (`slice/projects`), and the starter templates with their phrasings, evidence standards and legal organizations.
