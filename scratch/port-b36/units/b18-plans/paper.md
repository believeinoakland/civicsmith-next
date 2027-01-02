# Item 1261 in slice/plans and slice/plan-replies: the paper (stage 1, 30 December 2026)

Notices: ngpzzn8xs, ny5w4h65b (slice/plans); nxafsmf0y, nnn5phdzm (slice/plan-replies). No code was written and no test run. Read at b01b11a74 of main. "UNCHECKED" marks what I did not look at.

**In short.** `slice/plan-replies` receives and tells the proposals; `slice/plans` keeps the text of one once an option was made of it (slot `proposed` of `words`, under the adopting act). So plan-replies has the constant, asks `proposalsTold` and gives the one `WordsForgetter`; plans gives it three things from beneath: how one was taken up, a remover, a feed. The summary is the option, so an AI's open proposal is told whole or not at all.

## 1. Fields in which a machine may send text (`proposeOption`, `OptionProposal`)
The places are those of `TextPlaces<OptionProposal>`, listed by the compiler.

| Place | |
|---|---|
| states.summary, states.detail | free W |
| states.to.role, states.to.name, states.to.described.words | free W |
| states.dates.*.says | free W |
| states.dates.*.basis.lead.units, .lead.closures | free W: any text passes the parser (`SHAPES` of slice/action-dates; so there too) |
| why | free B, and may be a text of nothing |
| plan, states.serves.*, states.lobbies.restores, from.* | held: looked up, seen by the call |
| states.to.office, .outlet, .of | held: `judgeAddressee` |
| states.to.is, states.category, states.tier, states.takesUp | held to closed lists |
| states.to.described.drafted.draft | held to a form (`parseDraftMark`); UNCHECKED that `judgeAddressee` reads the mark here: plan-replies' own parser takes any object. If it doesn't, call `parseDraftMark` in `values.ts` |
| basis.basis, .statedBy, .lead.count | held to closed lists |
| basis.rule, .office, .office.venue, .anchor.event, .precedes, .said | held: looked up |
| basis.date, .anchor.at, each with .precision, .value, .zone | held to a form |
| basis.cites | document seen; its extent is read. Its `ref` is notice n8qqnrppr's |
| basis.why of a dependency, why of `undetermined` | refused from a machine (`basisGiven`, `addressee`) |

`detail` is W and not B: a text of nothing there, beside `null` where the AI gave none, would tell that something is hidden. So `why` alone may be a text of nothing.

`request` is of work's form. No other key passes (`fields`, `holding`). No other op here takes a proposal; slice/plans has none.

## 2. Every place that tells of one
"All" is a call that may see all that the run had read; "not all" one that may not. "Names" is today's sight (`shown`, `adoptedProposal`), judged first and unchanged.

| Place | Today | After, to all | After, to not all |
|---|---|---|---|
| `optionProposals`, open or set aside | by names; why set aside to every member | the same | there is none |
| the same, taken up as proposed | by names | the same | the same: the words are the member's |
| the same, taken up edited or in own words | by names | the same | judged with what the member left: none where a W place that says something was changed; else told, a changed `why` a text of nothing, and another member's reason for setting it aside `null` |
| the same, words expunged (`states: null`) | row by names | the same | none, for a machine's; but of one taken up as proposed as today |
| its `runs`, and the run answered for `null` | from the proposals seen | the same | only runs of which something is told; the latest of those is answered |
| its `withheld` | true if any row is left out | the same | counts a proposal only where its words could be told and what it names could not. One left out for its words says nothing |
| order, positions, counts | order sent; no position | the same | the same |
| `askForOptions`, `planTimeline`, `beforeReply`, `startedByReply`, `legalBeside`, the item | tell of none | the same | the same |
| `adoptOption`, `setOptionProposalAside` | `proposal_unknown` by names | the same | `proposal_unknown`, before any other reason is given |
| `expungeOptionProposal` | `nothing_there` by names | the same | `nothing_there`; of one taken up, wherever the call isn't told the reason that would go |
| an option in `readActionPlan`, `planHistory` and the search text of the plan | its words, its origin (proposal's id, run, how taken up) | the same | the same: written by a member's act |
| `expungeFromPlan` on the act that adopted | removes the option's words and the proposal beside | the same | the same: they see that option, and its words are what they remove |
| `plansResting`, `proposalsResting` | plan ids, to intake/withholding, by dates cited | the same | the same: names, not words |
| the two feeds of holds | plan, ground, who, when | also what the forgetter took; no words | (no sight is applied) |
| exports | plan-replies: none. plans: `words` with the slot `proposed`, `option.origin` | the same; `origin` gains `left` and `at` | no call's sight applies to a copy |
| answers to the assistant | `optionProposals`, no `aside`, no `taken` | the same | the same rule: `proposalsTold` judges a run's call too, and the run sees its own |
| ui/projects, "set aside", kind `options` | from the same read; those with `states: null` left out | the same | none |

**Judging, in `tellingTo(state, ctx)` of a new plan-replies `src/free-words.ts`**, made once for each answer and before any wait. For each `Held`:
1. Not adopted: `told({by, machine, at}, {proposal: states, aside})`. `proposalsTold` answers `null` for a proposal of `null` where the call isn't seen to have all, and that is wanted: an expunged one is hidden as before.
2. Adopted: ask `adoptedProposal`, which gives `taken` in each of its answers. As proposed: a member's, not judged. Else judge by `taken`, or without it where the text is gone or withheld.
3. Not told: leave it out and say nothing. Told, but its names not seen, or it would tell of a source: leave it out, and `withheld`.
`untaken`, `judged` of `expunge.ts` and `proposalsRun` all go through it. The assistant is told no `aside`, as now.

## 3. The acts
- **Propose:** a machine's `why` that is blank is kept as "". A member's is refused as today. `isAlike` of app/plane finds it again (null and "" are alike).
- **Take up:** only one that was told, and that is told whole, so what is taken up is always what was told, and `uptakeKept` never changes anything. It is still called, so that the rule holds if a W place ever becomes B.
- **What is kept as the member's:** `left`, the free places at which the content given equals what was told (none is needed for "as proposed"). It goes with `AdoptedFrom` into `OPTION.origin` (JSON, so no migration), with `at`, when it was proposed. A row from before has no `left`: every free place counts as changed, so the AI's (too much hidden, never too little). No `at`: the adopting act's instant counts, which may remove more and never less.
- **What was left counts as theirs only to a call that can see that edit and everything it names**, and no more once something it names is gone. `adoptedProposal` judges this over the option's first version (`rows.stated`, by `option.act`) with `eyes.sees` and `seesMatter`, and not with `seesOrGone`; else it answers `left` as empty. The option itself still tells its words to whoever sees the plan.
- **Set aside:** as now, but only one that was told. Whoever set it aside is told their own reason wherever it is told at all.
- **Expunge:** as now, for one that was told. The member's act and reason stay in `removal`, which no read tells.
- **Withdraw:** there is no such act.

## 4. The forgetter
`registerWordsForgetter(start.work, ...)` in `startPlanReplies` (refused as `registration_refused`, "kernel/work"). First its own rows, by `forgetsWords`: `PROPOSAL` with `machine = 1 AND by_actor = by AND at >= from` joined to `WORDS`: take the row. That covers one open (all goes), one set aside (all, and why), one taken up (why it had been set aside). Then `forgetsProposed` of slice/plans: options whose origin is a machine's, `origin.run = by`, and proposed at or after `from`. As proposed: nothing. Else `withoutFreeWords(free, proposed, taken)`: the very same, nothing; `null`, take the slot; else `put` it again without the changed `why`. It answers true if either did, or the first refusal.

- **Names:** slice/assistant asks for the caller's name and for the run's id, each. plan-replies keeps the first, an origin the second.
- **In a copy put back** plan-replies has no rows, while options and what runs read travel. So plans must find its own by `origin`, and not be told which by plan-replies.
- **What stays:** `PROPOSAL` with who, when, how it stands and `names` (ids alone, by `namesOf`); the option; the act; a tombstone. The row then reads `states: null`, but to nobody, since nobody sees all of what the run had read once some of it is gone (`isAllSeen`; UNCHECKED for a document that is gone, read only by its comments).
- **Hold:** asked for the whole store. On the ground of confidentiality nothing goes while any stands or it can't be told, and the words stay hidden by the judging above.
- **A stop midway:** two transactions, one in each package. Between them the beside-text of an option is left, hidden, and the assistant asks again until nothing is left.
- **Feeds:** `forgetsWords` writes no line, so each package gives a second feed, `despiteHoldWithWords(store, PACKAGE_NAME, [], [WORDS], after, limit)`, as slice/determinations does, joined by `both` in app/plane `src/holds.ts`. Expungings by a plan's own hold are not among them.

**Signatures.**
```ts
// slice/plan-replies
export const OPTION_FREE_WORDS: FreeWords;
export const optionWordsExpungedUnderHold: (replies: PlanReplies, after: OptionWordsPosition | null, limit: number) => ...; // as comparisonWordsExpungedUnderHold
// slice/plans
type AdoptedFrom = { ...; readonly at: Instant; readonly left: readonly string[] };
adoptedProposal: ... => { proposed, gone: null, taken } | { gone: "expunged" | "withheld", taken } | null; // taken: { uptake, left }
export const forgetsProposed: (plans: Plans, free: FreeWords) => WordsForgetter;
export const proposedWordsExpungedUnderHold: (plans: Plans, after: ProposedPosition | null, limit: number) => ...;
```
`Uptake` for the kernel is built in one function by both: as proposed; else the proposal with `null` at each free place not in `left` (`howTaken` of slice/steps on claude/br-words-8 is the form). It is a pure function of `free`, `proposed` and `left`; plans may export it, or each has its own few lines.

`kernel-passages` moves from devDependencies to dependencies of plan-replies: package.json, tsconfig, `dependsOn`, CLAUDE.md and that link alone in pnpm-lock.yaml. slice/plans has it already.

**Beside Port's aeae1684e0:** it adds imports and one `registerWorkReader(...)` call to `src/start.ts` of slice/plans, `test/kept.test.ts` and its cases; nothing in the contract. This change leaves `src/start.ts` of slice/plans alone, so both stand.

## 5. The screens
| Screen | |
|---|---|
| ui/matter `plan-suggested.ts`: why proposed | says it already (`explained(why)`), also for "" |
| the same, and ui/projects: why set aside | says it already (`setAside` of ui/shell, by `explained`) |
| ui/projects, kind `options` | shows the summary and no why, so nothing is due |
| ui/matter `plan-options.ts`: why an option was decided | a member's own reason; not of this item |
| ui/matter: nothing told and not `withheld` | reads "none suggested", as it should |

Nothing of ui/ changes, and no notice is needed. Every place in ui/ that reads `optionProposals` was found by a search; UNCHECKED: ui/action's use, which by name is only about a reply.

## 6. Tools, tables, sizes
- **app/plane `src/tools.ts`:** one line, `free: OPTION_FREE_WORDS`, in the options of `proposeOption`, and its import. `src/holds.ts`: "slice/plans" and "slice/plan-replies" become `both(..., source(...))`. `compose.ts`: nothing.
- **Tables:** no column and no migration.
- **Contract of plan-replies:** 34,807 bytes; some 1,700 more.
- **Contract of slice/plans:** 99,653 bytes. The cuts save some 2,550 (97,100 left); what is added is some 1,300 to 1,600, by estimate. So it ends near 98,600.

**The cuts in slice/plans.** `shorten.py` in this folder holds each as old and new text, applies them to a copy (`contract-shortened.ts`) and prints what each saves; the worktree is untouched. Before use, two texts in it need a mend: in "PlansConsumer" write "It marks, notes and moves those reminders, and changes nothing else" (as it stands it would deny the reminders it moves); drop the line "saveReport", which changes nothing. Then see that every canon key of the contract is still in it: UNCHECKED, the check I ran printed no lost key, but over the text before that mend.

| Words that go | Where the rule still stands |
|---|---|
| Second citations: dcw5xt at three id kinds; xhkyqk at `RequirementMissing`; 8ghvb1 at `MatterSupport`, `ScenarioShown`; r366w0, ar4tyb at `startOption`; m3nb22 at `PlansPage`; mfsxfm at `readActionPlan`; 5sa174 at `PlanAct`; mqv3vn at `PlanChange`; 0yfne9 at `OptionProposal`; dt26kx, mjtjfb, qmmacp at `PLAN_ITEMS` | each key at another item: `PLAN_ID`, `OptionAsked`, `MatterStands`, `DocumentingNotBegun`, `OptionOrigin`, `PLAN_MAX`, `PlanShown`, `planHistory`, `changePlan`, `OptionSupport`, `remindMeOfOption`, `judgeCheckpoint` |
| Lists of fields that their names say: `PlansStart`, `OptionAsked`, `OptionShown`, `PhaseAsked`, `ScenarioShown`, `Preparation`, `PlanNote`, `PlanListed`, `PlanShown`, `PlanAct` | the types themselves |
| "whether anything is withheld" at `whereItStands`, `planHistory`, `planNotes`, `ScenarioShown` | head, "what is withheld", and the types |
| a comment is seen as the plan is and is not published | head, first paragraph and "who sees a plan"; vgdj5n |
| a scenario set aside has no checkpoint due | head, table of the plan's own days |
| "only a member judges" a checkpoint | head; mjtjfb at the op |
| that a second run marks nothing twice | head, "how a mark stands" |
| what `startPlans` registers, by name; that a reminder "is told to nobody" | the items named; `OptionDate.reminder`, "theirs alone" |

## 7. Tests
**Old cases that the change touches** (line numbers from my reading; search again):
- slice/plans `test/workers/options.cases.ts` 488-491: `AdoptedFrom` needs `at` and `left`. 525-529 and 536: the answers of `adoptedProposal` gain `taken`.
- slice/plan-replies `test/workers/world.ts`: until runs' reads are registered no AI's words are told, so nearly every case with `AI` or `run(...)` would fail. Bind `PLAN_WORK` to a work kernel of its own by a `runs.ts`, as `slice/action-dates/test/workers/runs.ts` does; everybody sees all until a case says otherwise. It keeps `w.requests`, which the cases of a reply read. It doesn't meet the `seesRuns` that Port's branches add to tools/world.
- plan-replies.cases.ts, "a proposal that names what a member may not see...": still true: the hidden ones there are Ann's own.
- UNCHECKED: app/plane `test/tools.test.ts` (the row of `propose_option`) and any test that counts forgetters or tools without `free`.

**New cases**, in slice/plan-replies `test/free-words.test.ts` and `test/workers/free-words.cases.ts`:
1. An AI's open proposal is told to who may see all; to who may not there is none, `withheld` false, its run not listed and an earlier run answered; a member's own is told to both.
2. Neither can be taken up, set aside or expunged by who isn't told it, open, set aside or expunged; the codes are those of an id that names nothing.
3. Taken up as proposed: told to both. Edited in the summary: none to who may not see all. Only `why` changed: told, `why` "" and another's reason `null`; nobody who isn't told that reason can remove it.
4. An edit that names something hidden, or gone since: what was left is not told as the member's.
5. A machine's blank why is taken; a member's is refused.
6. The forgetter: open, set aside and edited go, from the instant on and not before; as proposed stays; the option stays; a second run answers false; confidential under a hold leaves all, and unlawful goes and is told in both feeds.

In slice/plans, in a small file of its own: `forgetsProposed` finds by `origin` alone, and a row with no `left` and no `at` goes.

## 8. What no ruling says, worded as rulings
1. **An AI's proposed option is its own words, so whoever may not see all that its run had read is not told that there is one.** *Tradeoff:* in a plan with one limited document most of an AI's options vanish for those outside it.
2. **The plan then doesn't say that something is withheld,** also where the proposal names something hidden besides. *Tradeoff:* such a member may take the list for complete.
3. **More of an option (its detail) is part of the proposal, not a reason beside it.** *Tradeoff:* a member's change of the detail alone hides the AI's text beside the option.
4. **An option that a member took up tells its words, and that it came from the assistant, to whoever sees the plan.** *Tradeoff:* words that rest on a limited document may be read there (reading 8 of 1261).
5. **What a member left in an edit counts as theirs only to who sees everything the edit names.** *Tradeoff:* others see the option and not what was proposed.
6. **An AI's text beside an option taken up before this change counts as changed by the member.** *Tradeoff:* too much is hidden; no real AI has worked for a team.
7. **Whoever expunges an option's words removes the proposal beside it, though they weren't told that text.** *Tradeoff:* it goes with no word to them; to keep it would leave words that they asked to remove.

Nothing here is truly Bob's.

**Canon texts needed** (Arch folds): `5sn82d`, last paragraph: options proposed for a plan join what is built, and "a plan" leaves "Not built yet". `b386fv` and `5qbxm3` hold as they stand.
