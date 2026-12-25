# `six-plans-contracts`: the contracts of `slice/plans` and `slice/plan-replies`, on paper

The papers are [`slice-plans.ts`](../../splits/contracts/slice-plans.ts) and [`slice-plan-replies.ts`](../../splits/contracts/slice-plan-replies.ts), made from the contract of `slice/plans` as `main` had it at `983acae9b`; the drawing of the cut is [`plans.md`](../../splits/plans.md). No package has changed, and no other paper. Sizes in bytes, formatted, and as a contract bound to its code:

| | Formatted | Bound |
|---|---|---|
| the contract on `main` | 88,390 | 90,755 |
| `slice-plans.ts` | 87,721 | 89,972 |
| `slice-plan-replies.ts` | 29,522 | 30,664 |

The first has two checkers: the halves part at "scenarios" (53 KB, 35 KB). **Two packages, not one:** with what is asked, one would be some 105,000 bound. What is proposed, and what runs at a reply, goes above, by the line the design names; and with it two reads that keep nothing, the line of time and what the profile sets beside legal options. The lower one stands at the line where a package is cut again: nothing is added to it without a cut first. A key is cited at the item that makes its promise, and not again at that item's parts, refusals and op (`jjnbmj`: "exactly there, and nowhere else"): so 41 citations of the source are left out, each key standing at such an item in the same paper.

Of the source's 136 items 57 stand word for word and 9 more but for such a citation; 69 are changed as said below; one is gone, `registerOpened`; one is renamed, `readPlan`, now `readActionPlan`. 28 are new, `ActRefused` of the upper paper among them. The two were type-checked with every paper on `main`, `slice/filings`' (pull request 662) and `slice/escalation`'s (659) among them; with the package's own test of types; with the contract of `slice/assistant`, whose `replyRuns` fits; and against the slots they fill: `registerPlanReader`, `registerMarkable`, `registerReplyFollower`, `registerRemovedUnderHold` and `registerRestingReader` twice each, `standsOutside`. No error is in either. Of the names missing elsewhere all are known: `SuccessId`, `SuccessUnknown` and `OwnActsReader`, which moved to `slice/success-records`, and `InterviewQuestion` of `slice/assistant`.

Written to `slice/determinations`, `slice/filings` and `slice/escalation` as they are on `main` (654, 662, 659).

## Met

On paper, for the units that write the code to make true; the notices are closed by the code of the piece named.

- *The design's facts and tables:* in the lower head, once each: who sees a plan (F1), what is withheld (F2, C4), one matter (F3, T2), what was done about a matter (F5), how a phase starts (F6, T4), the plan's own days (F7, T5), how a mark stands (F14, T7, C6), whose words (F12), acts that meet (§4), what a refusal tells. F4 is at `MatterSupport`, F8 at `OptionDate`, F9 is `plansReached`, F11 in `beforeStartingOption` and `startOption`, F13 in `AdoptedFrom` and `OptionOrigin`, F15 at `PlanSeen`, T1 at `PLAN_TYPES`, T3 at `decideOptions`, T6 at `remindMeOfOption` and `PLAN_ITEMS`. In the upper head: who sees a proposal, T8, T9.
- *The design's points.* `slice/plans` but where another is named:
  - C1, `nemag8xpe`: `matter_determined` in `PlanChange`, `was` in `MatterShown`, `NotItsDetermination`. That a determination judged the same act as a question asks about is the member's to say: a question names no act to compare. One named in error is undone by `matter_suspected`, with a reason: the matter is its question's again, with all that serves it, and can then be determined by the right one.
  - C2, `n4tscx3jk`: no edge (`startPlans`); `plansResting`, and `proposalsResting` above; `mattersOutside`, for `standsOutside` of `kernel/passages`; `MATTER_ID`; `planReader` with `mattersSeen` and `seenBy`.
  - C3: the rule "how a phase starts", as recommended. Below, "For Bob".
  - C4, `np8r8egk5`: `undetermined` in `MatterStands`; what the call may not see stays when an option or a scenario is written again; `WhereItStands`. **Otherwise than the design for a cure:** one by a determination that the call may not see is as none, everywhere alike, in a phase that waits for it, in the history and in the copy kept at closing too, and nothing tells of it, as `slice/determinations` has it (its C5, `m3nb22`). So `undetermined` is for an action, a text or a sending of the plan's own that is kept from the call, or can't be read. *Tradeoff:* a member who can't see the curing project reads "acting" where another reads "fixed".
  - C5, `nxm14zc0f`: `date` in `OptionAsked`, `OptionDateUnknown`.
  - C6, `n2t9pdhcp`: the rule of marks, by which a mark is given only to a call that may see its reply and what the change turned on, `because`, `seen` in `recordReview`, `whole`. A review over a plan that moved since is kept, and settles no mark. *Tradeoff:* its marks wait for the next review; refusing it would lose what the members decided.
  - C7: `entriesOf`, `linkedTo`, `judgeAddressee`, `createFor`, `linkMatter` (`slice/action`); `takeReminder`, `judgeClockBasis`, `courseOf`, `registerReplyFollower` (`slice/action-dates`); `holdsOver`; `sent` of `slice/filings`.
  - C8: `readActionPlan`. C9: `PlansConsumer`, `plansRebuild`. C11: `remindMeOfOption`, `PLAN_ITEMS`.
  - C10: `cutShort` in `ReplyRun`. C3 of `slice/assistant`: `ReplyRuns.start` is given what the request asks. `slice/plan-replies`.
  - C12, `ntyfccyqs`: `PhaseOptionNotChosen`. C13, `n81m164bb`: `OptionUptake`; a member's own proposal says how it was taken up too.
  - C14 and item 598 (b): `EscalationEnding` on a matter, where it stands and on the timeline. `ended` says nothing of a breach put right; recognition is offered once a cure stands or the escalation ended as restored.
  - C15 to C17: at the items they name; (d) in "who sees a plan", (f), (g), (h) in `slice/plan-replies`.
- `n8r7adkta` (`j69h1r`, item 556): each package's comment says which tables travel, in a copy of either kind; none is a source's; none is sorted into the class of a complete copy alone (`qs50tj6m6`). Both packages.
- *An escalation of the matter's own norm:* a determination has one escalation, which pursues only the norms found broken, and a matter is one norm. So where a matter stands, and what is offered for it, asks one that pursued its norm, worked out from `determinationOf` along the line (`supersedes`, `determined`, `at`) and from when the escalation was opened (`escalationsOf`).
- *A judgment* counts while its phase is started, its scenario not set aside and its condition the same (T4).
- *How far a case opened a project:* `gate` and `tellsOfSource`; `position` leaves the start, and `registerOpened` goes, with `hcfewr`, which `gate` answers for. `tellsOfSource` is given no digest, as for any read. Neither `openToAll` nor `thinkingOf` is asked: nothing here is told outside the team.
- *`fileFor` of `slice/docket`:* **not used.** A plan files nothing: nothing of it is published, and an outcome goes on a docket by an act of its own (`fileToDocket`), as `slice/action`'s family found of a reply. So the line of `w10-docket-contracts.md` asks nothing of this package.
- *Refusals* (`p16-refusal-facts.md`: `PhaseMalformed`, `DateOnClock`): a rule in each head, and each one's facts at the code.
- *Expunging* asks for the password, is `terminal`, never undone and repeated after a stop; `over`, the plan, in both feeds. A proposal's words are never held twice: as it is adopted its text passes to `slice/plans`, so one act there empties both.
- `OWED.md`: `registerReplyFollower`, `takeReminder` and `registerReplyRuns`; `calendar: Calendar` in the start; `registerMarkable`; the password.
- *"To be settled before code":*
  - *`determinedSince`* gives the determinations that rest on a finding on the question (`determinations`, by a finding). One made on other findings isn't listed, and may be named all the same.
  - *A duty adopted from a reply* is found by the reply's document (`arisingIn`, `everyDutyMet`). Where none arises `everyDutyMet` answers that not all are met, and the matter reads `null`.
  - *What an item producer may know of another member:* that they take part (`JoinedReader`) and are active (`ActiveMemberReader`), and no more. So a day goes to one who takes part in the plan's project and, where only some projects see what the day is on or hangs on, in one of those, which `planReader` needs of each matter too (`seenBy`). Else it goes to those owners of whom that is so, or to nobody, and says so (`0rc6yv`): none is with somebody who is never shown it.
  - *Who left a project* is read in the owner's own call: `projectHistory` of `kernel/authority` tells who was removed or left as an owner, and those of `participants` who aren't active left the team. So a member whose only tie was a milestone is found too.
  - *`dueDate`* takes any call's context, the scheduler's too.
  - *`ShortReader`* is a promise now, so that an accepted finding can be read. The root makes it from `againstBar` of `slice/basis`, `barOf`, and the strength that the finding's own case froze: `FindingPublished` of `slice/publication`, `importedDocument` of `slice/import`. A held finding pins a version of its question, so `strengthOf` of `slice/question-reading` gives it at that version, as published. What can't be read is `null`, and the matter reads `undetermined`.
- **Decided besides:**
  - *The bound of 50 matters* counts those that the call may see, so that a refusal tells of no other. *Tradeoff:* a plan can come to hold a few more in all.
  - *The litigation holds on a plan* leave out one that the call may not see, and the screen says beside every answer alike, an empty one too, that there may be others, as `holdsOver` asks.
  - *What is wanted of a matter isn't searched.* `slice/find` shows what a search finds to everybody who sees the plan, and fewer see the matter; `main`'s words couldn't be kept. *Tradeoff:* it is found on the plan's page alone.
  - *An option's addressee* has a type of its own (`OptionTo`), since the words of `Addressee` are named by an act of an action, and so couldn't be expunged here.
  - *A phase with no checkpoint and no option* counts as over the day it starts. *Tradeoff:* such a phase holds nothing back.
  - *A proposal set aside* doesn't leave with a team's copy, as on `main`. *Tradeoff:* in a copy put back nobody sees what was set aside.
  - *`SupportIsHunch`* says how it is told: a declared lens by its id, or a question that is no matter of the plan and has nothing but hunches under it.

## Owed by others

**Beneath, before this code:** nothing. No paper lacks anything these two promise by.

**Counted on, on paper:** of `kernel/authority` `projectHistory`, `participants`; of `slice/determinations` (654) `determinationOf`, `determinations` by a finding, `RestsOnHeld`, `CureShown`; of `slice/action` and `slice/action-keeping` `actionOf`, `entryOf`, `entriesOf`, `responsesAfter`, `responseOf`, `linkedTo`, `judgeAddressee`, `createFor`, `linkMatter`; of `slice/action-dates` `courseOf`, `judgeClockBasis`, `takeReminder`, `datesChangedAfter`, `actionHistory`, `beforeStarting`; of `slice/litigation-holds` `holdsOver`, `RemovedUnderHoldSource`; of `slice/filings` (662) `textsOfAction`; of `slice/escalation` `escalationsOf`, `escalationHistory`, `EscalationEnding`; of `slice/project-stances` `gate`, `stanceOf`, `barOf`, `tellsOfSource`, `WordsGone`; of `slice/project-journal` `remindersLeft`; of `slice/watches` `planWatches`, `PlanReader`, `MarkableReader`; of `slice/question-reading` `chainOf`; of `slice/inquiry` `questionOf`.

**Users.** None has code behind it but `edge/words` and `ui/find`, which name the package alone.

| Package | What changes |
|---|---|
| `slice/assistant`, contract | `ReplyRuns` from `slice/plan-replies`, with its `package.json`; `start` takes `request: { id; ask }`; its comment of `replyRuns` names that package, and that of `runInstructions` too. `runOfRequest` finds a run whose start was cut short. With its own paper |
| `slice/plans`, its test of types | the eleven items of `slice/plan-replies` from there, `LegalBeside` among them, in a test of types of that package; `registerReplyFollower` and `ClockShown` from `slice/action-dates`. Nothing else in it changes |
| `slice/action-dates`, paper | the comments of `ReplyFollower` and `registerReplyFollower` name `slice/plans`; the follower is `slice/plan-replies`', when next opened |
| `slice/watches`, `slice/litigation-holds`, papers | nothing |
| `slice/docket`, paper | nothing: `fileFor` is for its own acts |
| `edge/words` | with each landing the acts, items, refusals and codes. New: `read_action_plan`, `expunge_option_proposal`, `not_its_determination`, `option_date_unknown`, `undetermined` of where a matter stands, the two endings, the three uptakes, why words are gone, `cutShort`; `legal_beside`, `matter_suspected`; the facts `phase`, `date`, `clock`; beside a plan's litigation holds, always, that there may be others |
| `ui/find` | `markedKind` takes `plan` once the root registers `planMarkable` |

- `app/plane`: `startPlans` after `startEscalation`, `startFilings` and `startWatches`, with the scheduler's context as `whole`; then `startPlanReplies`. In `src/own.ts` both packages with their readings, and `plansRebuild`; both in `RESTING` (`plansResting`, `proposalsResting`). `planReader` to `registerPlanReader`, `planMarkable` to `registerMarkable` under `plan`, `replyFollower` to `registerReplyFollower`, both feeds to `registerRemovedUnderHold`, `mattersOutside` under `MATTER`. `PLAN_TYPES`, `PLAN_TEAM_TEXTS`, `PLAN_ITEMS`, `PLAN_REPLIES_ITEMS`, `PLAN_WORK`. `registerReplyRuns` from `replyRuns` once `slice/assistant` stands; until then recording a reply starts none.

**The plan of the splits, for the coordinator:** `splits/ORDER.md`, after `filings` and `escalation`: "**W** `plans`, `plan-replies`". `splits/README.md`: a row `plans` | 88 | `plans` 87 (90 bound, two checkers), `plan-replies` 30 (31 bound), measured on the contracts.

## Owes

**In what order, and in how many pull requests:** three, `main` whole after each.

1. *The contracts, before any code.* Both papers become contracts, as contracts alone, with their tests of types, `package.json` and `tsconfig.json`, and `slice/assistant`'s import and `start`. Three. Needs the contracts of `slice/determinations`, of `slice/action`'s family, `slice/filings`, `slice/escalation`, `slice/project-stances`, `slice/project-journal`, `slice/watches` and `slice/question-reading` on `main`.
2. `slice/plans`, with `app/plane` and `edge/words`. Three. Needs the code of all of those but the last.
3. `slice/plan-replies`, with `app/plane` and `edge/words`. Three. Until it lands nobody can propose an option; a member writes one.

- *The packages' files:* `slice/plans` gains `found/civil-time` (a rhythm), `intake/withholding`, `kernel/passages`, `slice/action-dates`, `slice/litigation-holds`, `slice/project-journal` and `slice/project-stances`, and loses `slice/ai-use`, `slice/following` and `slice/projects`. In its `CLAUDE.md` the nine rules give way to the head of the contract.
- *Source of `slice/plans`,* about 275 KB, in six parts, each one worker's: **(a)** the spine, 55: "binding", `planAt`, what is withheld, words, one spelling (a phase's key letter for letter; a condition by its composed form, ends trimmed and spaces joined), the wrap of an act, positions, expunging, the feed, search; **(b)** "matters" and "a plan as a whole", 50, with `planReader`, `planMarkable`, `mattersOutside`; **(c)** "options", 50, with `judgeOption`, `optionSeen`, `adoptInto`, `plansResting`; **(d)** "scenarios", 40; **(e)** the consumer, `plansReached`, marks, `repliesThatMarked`, the rebuild, 30; **(f)** "keeping it going", "reading it", `planWhole`, closing, the plan's own days and the items, 50. (a), with the signatures of what (b) and (d) answer, first; then (b); then (c) and (d) side by side; then (e) and (f).
- *Of `slice/plan-replies`,* about 55 KB, one worker's, the line of time and what stands beside legal options among it.
- *Tables:* `slice/plans`: a plan; a matter, with the determinations it was; an option's versions, with their dates and the matters served; what was decided of it; a proposal adopted; a scenario's layouts, with their phases; judgments; preparation; who took up what; notes; reviews; marks; an act and its words; what was frozen at closing. Not exported: reminders, what the consumer last compared, its positions, the notes of promises met, the secret of `seen`, the feed's positions. `slice/plan-replies`, none exported: a proposal; what a reply came to; the feed's positions.
- *For the shape:* one function each for a matter's key, whether it is live, its ground, what was done about it, a phase's start, a day's teller, an option's date as it is now, and what would refuse starting. Each takes the eyes it reads by, the caller's or `whole`; what is frozen or compared never mixes the two. The key of a matter that is live in an open or paused plan is a row of its own, by which the second of two plans is refused.
- *Worlds of tests.* Both start over `tools/world-actions` (wave 14), which holds what stands beneath the family of actions and starts that family by one call, with `slice/filings`, `slice/escalation` and `slice/watches` over it (`tools/world-following`). `slice/plan-replies` starts `slice/plans` over the same, and stands in for `ReplyRuns` with four functions. No starter of their own.
- *Tests,* first those of the design's §7: 1 to 6 and 8 to 11 with `slice/plans`, 7 with `slice/plan-replies`, and of 9 and 10 what touches a proposal.

### For Bob

- **C3** is asked already, `qc5c2wp2h`, on `sjx0qb`, still open on 25 December 2026. The paper has it as recommended, option 1. *If he decides otherwise* these go: in the rule "how a phase starts" the rows of `start` and `after`, the words "the later of the day it was laid out with that start and", and of `occurrence` what is said of `null`; and an act is added by which a member starts a scenario, or a phase, which asks for a cut of `slice/plans` first.
- **The cut,** to be raised by whoever lands this, on `sjx0qb`; decided meanwhile as recommended (his word of 25 December 2026): "The package that keeps action plans is full. May it be divided in two, as drawn?" *Context:* his limit is 100,000 bytes a contract; with what his rulings and the design ask, it would be some 105,000. *Options:* (1) as drawn: the plan with its matters, options and scenarios stays, 90,000; what the assistant or a member proposes, the runs that a reply starts, and the plan's timeline go above, 31,000. Cost: eight functions written for the upper one. (2) Only the runs that a reply starts go: about 98,000 is left, over the line at which a package is cut again. (3) Scenarios go, about 97,000 left. Cost: the page, the reminders and the closing summary all need to know when a phase started, and would have to ask upward. (4) Comments and reports go: over 100,000 is left. (5) Nothing goes: it can't be built under the limit. *Chosen:* (1). Members see no difference. "Do you agree, Bob?"

No other question is his: what members would see otherwise than `main` has it follows from an entry named beside it.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `sjx0qb`, body: "A plan for a matter: its options, scenarios and checkpoints, the chance to fix and recognition, what a response changes in it, and how it closes. What is proposed for it is `slice/plan-replies`'." Its why: "It reads every other part of what a team does, and only the package of what is proposed for it, and the assistant, read it."
- New, in `kb1zwa`, tier slices: "`slice/plan-replies`: options proposed for a plan, the runs a reply starts, and a plan's line of time". Body: "Asking for options for a plan; the options proposed, held apart until a member takes one up or sets it aside; a plan's line of time; and, where the account's owner has enabled it, the runs that recording a reply starts, with what each came to." Why: "What the machine proposes is kept apart from what the team decided, and together with the plan it would pass the size a package is held to."
- `kb1zwa`: "and plans" *becomes* "and plans, with what is proposed for them above".
- The keys: `slice/plans` keeps `sjx0qb`, `d9hd76`, `x4nv03` and `5mwm51`; `slice/plan-replies` implements, of `hbakzf` under `x4nv03`, `gnxwr1` and `yk45f5`, which it alone cites, and with the other `peqeqq` and `ar4tyb`.
- `7px9v2`, settled, with its last point *becoming* "The machine flags an option whose regulated date is past or unreachable, an outward option bound only to unestablished matters, a branch with no next step, an option bound to a matter no longer live, and a lobbying option whose requirement was superseded. A lobbying option that names no existing requirement is refused."
- `ztvdcy`, **only once he agrees to `qc5c2wp2h`:** *add* "The first phase starts the day it is laid out; one that follows another starts the day that one's checkpoint was judged or, without a checkpoint, the day the last of its options was marked done or declined."
- `99rc80`, `mqv3vn`, `b386fv`, `cyhzyr`, `gnxwr1`, `72p2gr`, `9vk4q9`, `21ce86` and `j69h1r` hold as they are.

## Must act

- `slice/plans` * -> none: no contract on `main` changes; the papers are documents.
