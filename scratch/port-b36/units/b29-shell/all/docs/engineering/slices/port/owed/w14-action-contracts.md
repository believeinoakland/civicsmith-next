# `w14-action-contracts`: the contracts of `slice/action-keeping`, `slice/action`, `slice/litigation-holds` and `slice/action-dates`, on paper

The papers, contracts now ([`w14-contracts.md`](w14-contracts.md)), are [`slice/action-keeping`](../../../../../packages/slice/action-keeping/contract.ts), [`slice/action`](../../../../../packages/slice/action/contract.ts), [`slice/litigation-holds`](../../../../../packages/slice/litigation-holds/contract.ts) and [`slice/action-dates`](../../../../../packages/slice/action-dates/contract.ts), made from the contract of `slice/action` as `main` had it at `b63c016a9`. No package has changed; of the papers on `main`, one type and its words in `slice-project-stances.ts` have (`tellsOfSource`, below). Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-action-keeping.ts` | 69,405 | 71,831 |
| `slice-action.ts` | 56,382 | 58,508 |
| `slice-litigation-holds.ts` | 45,257 | 47,312 |
| `slice-action-dates.ts` | 61,425 | 64,060 |

One checker each. **There are four, not three:** what the drawing gives to `slice/action`, with its new promises, would be some 107,000 formatted and 111,000 bound (worked out from the papers: the two lower ones, less the writing interface, the second head and binding, and what is passed on). It is cut by the line of `slice/question-keeping` and `slice/import-keeping`, not by the drawing's second one. The action as it is held, who sees it, how it stands and the one way to write it are a package beneath, `slice/action-keeping`; the acts stay above. *Why not the drawing's:* what an action says and its course share the state, the stamp and the addressee, so each half would ask the other, by a second slot. Here every fact has one holder and nothing is asked upward but which dates cite a law. *Tradeoff:* what an act may say is judged in one package and written by another. No user takes a handle more for it: `Actions` is a reading hold of the keeper too, and `slice/action` passes on what others take.

The source has the 229 items of the drawing's list, none more and none fewer, 228 exported and `ActRefused`, which is exported now since the packages above refuse by it. One goes, `registerOpened`: how far a published case opened a project has one holder, `gate` of `slice/project-stances`, as [`w12-projects-contracts.md`](w12-projects-contracts.md) asks, and each of the four takes its handle. Each other stands in one paper but for four that are divided: `ACTION_PACKAGE` and `ACTION_READINGS` (keeper and action), `ACTION_ITEMS` (action, holds and dates) and `markPressure` (action and holds). 133 read as they did; 95 are changed as said below, most by a handle's name, a package named beside an item, or what a refusal tells; 91 are new. Against the drawing: `Disclosure` is `slice/action-dates`', since whose finding it is must be waited for; `judgeBasis` is there too, as `judgeClockBasis`, beside the codes it refuses with; `DemandKindUnlisted` and `NothingThere` are not written again above. The four were type-checked together with every paper on `main`, those of wave 12 among them, and with those of wave 13 as they stood on `claude/w13-case-preparation-contracts` at `b9ddcbb55`, and once more at `c3aa3bc9f`, which changed no item used here; every reader they offer was checked against the slot it fills, and the contracts of `slice/filings`, `slice/plans` and `slice/escalation` against the four with their imports divided as below: nothing else in them has to change. What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the units that write the code to make true. The notices are closed by the pull request of the piece named with each.

- *Contract first:*
  - `ActionHeld` (`slice/action-keeping`), which `actionOf` and every act of `slice/action` answer, at once: all but the dates, the holds, and whose finding another team's is (`DisclosureHeld` names the determination). `ActionBrief` and `actionsHeld` are its list. `actionWhole` of `slice/action-dates` waits for the rest.
  - `entryIn`, `receivedIn`, `changeIn` (`slice/action`). One rule in its head says for all of them, and for `createFor` and `linkMatter`, whose transaction it is, that nothing is waited for, that all the op of the same act judges is judged there, and that a refusal lands nothing in any of the packages.
  - `registerLawCites` (`slice/action`), filled by `startActionDates`. Until it answers a law on the list reads as cited, and is not taken off.
- *The design, `contracts/action-build.md`:* its tables stand once each, in the head of the piece that holds the fact: how an action stands (T1, T2), who sees one (A1) and which entries count (A3 to A5) in the keeper; what a hold reaches (H1), how a legal threat stands (T7) and how a removal is told (T9, H4) in the holds; how a date stands (T3), who tells of it (A12), how a reminder (T4) and a proposal (T10) stand in the dates. "Where two acts meet" is in the rules of `slice/action`'s head and in the words of the acts.
  - C1, `nzpr2d8jd`: `holdCheck`. Closed by `slice/litigation-holds`.
  - C2, and C8 of `case-preparation-build.md`: `publicationHeld` is given to the drafts' and to the prepared texts' slot at the start; `publishingHeld` stands beside it. Nobody takes it until publishing at a set time comes back (521 (1) (e)); its shape is `HoldsReader` of `slice/case-signing`, as `main` has it. It answers by the table of the holds' head, where the design's own words for it said more than its table: what a hold only keeps, but by a hold on that very case, stops no edition, or a hold anywhere would stop every edition that carries a thing of no project.
  - C3 and C4, `nrc1mh7ag`: `over` in `RemovedUnderHold`, and the end of a feed in every feed. `slice/litigation-holds`.
  - C5, now ruled (598 (a)), `nmqkbtvdv`, `nneeqyyyj`: a hold reaches what prompted it, with its document, wherever it came, and the notices about it: the table, `holdCheck`, `KeptByHold` (`prompting`, `notices`), `beforeReleasing`, `recordHoldNotice`. `slice/litigation-holds`.
  - C6, `ndrs78cyg`: `sightOf` tells `sees` from `opened`, by `gate`; `placeHold`, `releaseLitigationHold` and every act of `slice/action` ask for the first. `slice/litigation-holds`, on `slice/action-keeping`.
  - C7, `nk3xv3mer`: `remindMe`, `settleClock` and the rule of reminders. `slice/action-dates`.
  - C8: `ActionHeld`, above; `courseOf` and `clockOf` leave out which duty tells of a date. It is told where that duty is shown to that member, else here.
  - C9, `n5w9a03y0`: `actionsResting`, `holdsResting`, and `datesResting`, which the design didn't name: a date by a commitment, a report's or a contract's day cites a passage. The notice is closed by `slice/action-keeping`, on whose entries it stands.
  - T1 is mended by `59z3wa`: once a sending is taken back and nothing sent is left, the action is `planned`, though a member had moved it before.
  - T7: a threat reads by the holds that the call may see, so that `stands` tells nobody of a hold on something hidden from them; and `withheld` on a hold, on pressure as listed and on a date says that something they name is kept from the call.
  - H1 has rows for the words of a hold that was released and for the reason that none was needed (`zvg7vw`, `5qbxm3`).
  - H5: marks on replies are found by what is held (`repliesMarked`), those on filings by the docket's feed from its start, so that a copy put back loses none.
  - C10: the table of states; `answered_already`; `EntryHeld` of an entry that stands.
  - C11, `nn8yq0343`: `action-step-products` withdraws the tie of a reply taken back (`productWithdrawn` of `slice/steps`). `slice/action`.
  - C12: a rebuild in each of the four.
  - C13: `entryOf`, `clockOf`, `litigationHoldOf`, `pressureSeen` (the docket has a `pressureOf`), `claimStands` with `null`. `registerWordsCopied` is asked before anything goes and once more after (`copiesEmptied`), as an act of the same member.
  - C14: `pressureOf` of `slice/docket` is in its paper.
  - C15: `no_project`; what `on` finds.
  - C16: `whole` in each start; a counsel matter isn't asked of an action of no project; the holds' two deeds have left the history.
- `na19nd85d` (`substrate/calendar` `DueAsk`): `ClockBasis`, `ClockAsked`, `LawMissing`, `stateClock`, `ClockShown.lawSets`; `day_not_of_law` where the law named isn't held as a law or an order. As `substrate/obligations` has it: the norm must be one, and that the passage states the day is the member's to say. `slice/action-dates`.
- `n0kawkytq`: the root registers both feeds, below. With `slice/litigation-holds`.
- `n90awym4h` (`j69h1r`, item 556): each piece says which of its tables travel; none is a source's, and none is sorted into the class of a complete copy alone.
- `fileFor` of `slice/docket`, against C16 (d): **no commit that records a reply files it.** By item 558 (a) a filing may be refused until the member says which arrival it was, and recording what happened is never refused. A member files it by `fileToDocket`, an act of its own (`5x14zt`). So the rows of `OWED.md` "`fileFor` in the commit that records a reply or an outcome" and "what it gives `slice/docket`'s `fileFor` for a response states `homeDetails`" ask nothing of this family; `fileFor` stays for `slice/plans`. *Tradeoff:* two acts for one reply.
- Of the design's "to be settled before code":
  - What `focusOf` answers: none for a bundle of no project, a norm and an entity among them; `bundle_unknown`, `focus_unknown` and `focus_unregistered` are "can't be told", which every hold covers.
  - The scheduler's context sees every project (`fsz981`): `whole`.
  - Only a bundle's owner writes its edges: so `arose_from` is a row here, read from both ends, and no edge kind.
  - An op's handler may wait after its transaction: `recordReceived` commits, waits for the follower, then answers.
  - `openFor` links nothing but by the opener's own name for what it asks about (`of`), and gives one already opened for the same: so `of` is the act's id, and the link is our row.
- **One act of expunging is one commit for each action,** against the drawing, which left it open: `kernel/record` and `slice/question-keeping` already take a hold's answer that another package asked of the same bundle, and `joinTransaction` lets two packages write in one commit. So `expungeActionWords` joins that of `expungeFromAction`.
- What one of the four asks of another and was not to be had: the action of an act named by its id (`actionOfAct`, for `endPromise` and `expungeFromAction`); the product's own kinds, and whether a kind seeks evidence (`kindNow`, passed on by `slice/action`); the reply as its follower is given it (`responseOf`).
- What the packages above count on, each with its item: `slice/filings`: `recordSentFor` (dates), the slot for `actionOfFiling` (holds), `claimStands`, `registerWordsCopied`. `slice/plans`: `createFor`, `linkMatter`, `linkedTo`, `judgeAddressee`, `entriesOf` for what was sent and stands (action); `takeReminder`, `registerReplyFollower`, `judgeClockBasis` (dates); `holdsOver` (holds). `registerReplyRuns` is `slice/plans`' own slot. `slice/escalation`: `courseOf`, `OutwardActSource` as `{ read, movedAfter }` (dates), `mayGoOut` (action). `slice/case-checks`: `outwardActs` as `{ read, movedAfter }`. `slice/steps`: `actionReader`. `slice/watches`: `markableActions`. `slice/network`: `actionsChangedAfter`, each of which is a member's act, and `datesChangedAfter`, which says which are. `slice/standing-acts` and the rest: `holdCheck`.
- Every refusal that names something tells it as a fact, and an item that acts in another package's transaction or judges for one hands on what the refusal beneath told (`OffendingItems`); `judgeStated` gives with each code what it concerns: a rule in each head (`p16-refusal-facts.md`: `TooMany`, `BreachUngrounded`, `LawCited`). `NothingThere` is no answer for words removed already, since an expunging stopped midway is repeated.
- Every expunging asks for the password, is `terminal` and never undone; so does releasing a hold, by which kept versions of a draft go for good (462).
- `OWED.md`, "Six pairs of contract items share a name": `releaseHold` is `releaseLitigationHold`, and `markPressure` is `markReplyPressure` and `markRecordedPressure`.
- `requestsPursued` parts no entries of one instant (`w11-understanding-contracts.md`). `suggestOffices` gives the office to read in a corrected one's place (`w4-organisations-contracts.md`).

## Owed by others

**Beneath, before this family's code** (one job):

- `slice/determinations`, with its own code: `determinationOf` answers at once `DeterminationHeld`, without another team's `work` and without `stirred`, and `determinationWhole`, a promise, the rest (its C4); and `successOf(determinations, ctx, id)`, at once: "Takes the handle, the call's context and a success record's id from outside, and returns the record, or refuses `success_unknown`. It answers at once, so that it may be asked within a transaction." Without the last, `createFor` can't judge an action that rests on one.
- `slice/docket`, in its code and in no word of its contract: a hold is asked of a filing's own id, not of its project's, so that a hold which the filing prompted is found; `over` is then that id.
- `slice/project-stances`, with its code and before this family's: `tellsOfSource`, and `OpenedReader` which fills it, take as `what` the id of any act, of its own packages or of one above, or of a thing the record holds (`string`, as `judgeThinking` of `slice/case-signing` takes it). Its paper says so since this unit; before, it had `ActId | Id<string>`, by which none of `slice/determinations`, `slice/action-keeping`, `slice/filings`, `slice/plans` and `slice/escalation` could ask it of their own acts. The contract of `slice/projects` on `main` still has that type: the flaw `ndqwb1yt1` stands on its `OpenedReader` until `slice/project-stances` takes the paper; `faults-now.md` has no row of it yet.
- `slice/docket`: that `docketMovedAfter`, read from its start in a team's copy put back, gives every mark of pressure, since what was done on each filing travels; so its code has it today, and nothing is asked.
- Nothing more: `startedBy` of `substrate/obligations`, `productWithdrawn` of `slice/steps`, `docketMovedAfter`, `filingFor` and `pressureOf` of `slice/docket` are there or on paper, and serve.

**Counted on, on paper:** of wave 12 `gate`, `tellsOfSource` (as its paper now has it) and `DemandKindReader` (`slice/project-stances`), `NoneExistsReader` (`slice/projects`); of wave 11 `PursuitSource` (`slice/aspirations`).

**Of wave 13, written to `b9ddcbb55` of `claude/w13-case-preparation-contracts` and the same at `c3aa3bc9f`, not yet on `main`:** `OutwardActsForCases` and `registerOutwardActs` (`slice/case-checks`), which `outwardActs` fills as it is; `registerPreparationHolds` and `preparationHoldReleased` (`slice/case-preparation`), which `slice/litigation-holds` calls with `preparing: Preparing` in its start, as it does those of `slice/case-drafts`; `preparedCaseSeen`, for `CaseReader`. `RemovedUnderHold.by` may be `null`, since the feed of `slice/case-evidence` doesn't say who removed words of their own.

**The feeds of what was removed under a hold.** `RemovedUnderHoldSource` takes `over`. The root makes a source of each; `null` is told to whoever placed any hold that stood.

| Feed | Gives `over`? | What the root gives |
|---|---|---|
| `slice/docket` `docketExpungedUnderHold`, `slice/docket-inbox` `docketInboxExpungedUnderHold`, `slice/docket-signing` `signingExpungedUnderHold`; `slice/following` `followWordsExpungedUnderHold`, `slice/watches` `notesExpungedUnderHold`; `slice/standing-acts` `standingWordsExpungedUnderHold`; `slice/contradiction` `contradictionsExpungedUnderHold`; `slice/import` `importsExpungedUnderHold`, `slice/import-arrivals` `entriesExpungedUnderHold`, `slice/import-lens` `appliedExpungedUnderHold`; `slice/registers` `rowsRemovedUnderHold`, `slice/register-imports` `registerWordsExpungedUnderHold`; `slice/review-copies` `draftsExpungedUnderHold`; `slice/understanding`, `slice/reevaluation`, `slice/aspirations`; `slice/project-stances` `projectsExpungedUnderHold`, `slice/project-journal` `journalExpungedUnderHold`, `slice/projects` `projectWorkExpungedUnderHold`; `slice/steps` `stepsExpungedUnderHold` (on `main`); `slice/case-evidence` `evidenceExpungedUnderHold`, `slice/case-checks` `checksExpungedUnderHold`, `slice/case-preparation` `preparationsExpungedUnderHold` | yes | it |
| `intake/withholding` `expungedUnderHold` (`intake/capture`'s on `main`) | no | `document` |
| `slice/content` `observationsExpungedUnderHold` | no | `observation` |
| `slice/citing` `questionsExpungedUnderHold` | no | `question` |
| `kernel/authority` `authorityWordsExpungedUnderHold`; `slice/determinations` `determinationsExpungedUnderHold` | no | `project` |
| `slice/guides` `guideWordsExpungedUnderHold` | no | `project`, `null` for none |
| `kernel/members` `memberWordsExpungedUnderHold`; `intake/inbox` `expungedUnderHold`, `intake/sources` `detailsExpungedUnderHold`; `slice/looks` `wordsExpungedUnderHold`; `substrate/organisations` `linesExpungedUnderHold`, `substrate/people` `peopleExpungedUnderHold` | no, and needn't: each is asked of the whole store | `null` |
| `slice/publication` `publishedRemovedUnderHold` | no | `null`, never the project |
| `slice/filings`, `slice/plans`, `slice/escalation` | by the type, which they take from the holds | it: the text, template or packet; the plan; the escalation |
| `slice/action-keeping` `actionsExpungedUnderHold`, `slice/action-dates` `datesExpungedUnderHold`, `slice/litigation-holds` `holdsExpungedUnderHold` | yes | it |

- `slice/content`, `slice/citing`, `intake/withholding`, `slice/determinations`, `slice/guides`, `kernel/authority`: `over` in the feed, in place of what the root works out, when next opened. It blocks nothing.

**Users.** Taken anew from `main`, `src` and tests apart; no package has code of `slice/action`'s behind it.

| Package | Uses today | What changes |
|---|---|---|
| `slice/filings`, contract | 30 types | `dates: ActionDates` in its start, for `recordSentFor`, and `holds: LitigationHolds`, for `litigationHoldOf` and `pressureSeen`. From `slice/action-dates`: `ClockId`, `ClockUnknown`, `Disclosure`, `ProposalUnknown`, `SentRefused`, and `SentWithNext` where it has `SentAsked`. From `slice/litigation-holds`: `LitigationHold`, `LitigationHoldUnknown`, `PressureAt`, `PressureUnknown`, `RemovedUnderHoldSource`. Its comments name `slice/litigation-holds` for `registerBundleAction`, `registerRemovedUnderHold` and `recordHoldNotice` |
| `slice/plans`, contract; its test of types | 26 types; 2 | both handles, for `takeReminder` and `holdsOver`. From dates: `BasisMalformed`, `ClockBasis`, `ClockId`, `ProposalUnknown`, `ReplyFollower`, and in the test both. From holds: `LitigationHoldId`, `RemovedUnderHoldSource` |
| `slice/escalation`, contract; its test of types | 17 types; 1 | `dates: ActionDates`, for `courseOf`. From dates: `ClockId`, `ClockShown`, `OutwardActSource`, and in the test `registerOutwardActSource`. From holds: `RemovedUnderHoldSource` |
| `edge/words`, source | 5 types, 13 codes | `Disclosure` and `OwedBy` from `slice/action-dates`; `OverrideGround`, `SentStage` and `ReceiptAsked` stay. With each landing its acts and codes; the words of `ActionState` under `slice/action`, which passes it on |
| `ui/find`, source | names the package, for the words of an action's state | nothing at the landings. `markedKind` takes `action` once the root registers `markableActions` |
| `kernel/notice`, test support | the package's name, as an example | nothing |
| `slice/case-signing`, `case-preparation`, `case-drafts`, `docket`, `steps`, `projects`, `determinations`, `aspirations`; `substrate/calendar`, `obligations`, contracts | comments alone | when next opened: `openRequestsFor`, `outwardActs` and the source of deadlines are `slice/action-dates`', the holds' readers `slice/litigation-holds`' |

- `app/plane`, piece by piece: `startActionKeeping`, `startActions`, `startLitigationHolds`, `startActionDates`, in that order, each with `stances`. In `src/own.ts` the four packages, readings and rebuilds, and in `RESTING` the keeper, the holds and the dates. `ACTION_TYPES` bound for `ACTION_KEEPING_PACKAGE`; `ACTION_ITEMS`, `LITIGATION_HOLDS_ITEMS`, `ACTION_DATES_ITEMS` and `ACTION_WORK` each for its own; two openers, for `slice/action` and `slice/litigation-holds`. To packages beneath:
  - from the keeper: `noneExistsReader` (`slice/projects`), `requestsPursued` (`slice/aspirations`), `ownActsReader` (`slice/determinations`), `actionTimeline` (`substrate/time`), `requestsSent` (`substrate/obligations`), `ownSendingCheck` (`substrate/policies`), `actionsResting` (`intake/withholding`), `ACTION_TEAM_TEXTS` (`slice/find`);
  - from `slice/action`: `actionKindReader` (`slice/guides`), where `src/compose.ts` gives `profiles.actionKinds` today;
  - from the holds: `holdCheck` (`kernel/store`), `holdsResting` (`intake/withholding`); every feed above; `actionOfFiling` once `slice/filings` stands;
  - from the dates: `actionReader` (`slice/steps`), `actionDeadlines` (`substrate/calendar`), `outwardActs` (`slice/case-checks`), `openRequestsFor` (`slice/case-signing`), `markableActions` (`slice/watches`, under `action`), `datesResting`;
  - to `slice/network` (`NetworkStart.worked`) both feeds of what happened.
- `slice/network`: a reader for actions and one for their dates in `worked`, with its next change; until then a week of letters alone isn't counted.
- `slice/escalation`: `escalationActs` offers `movedAfter` (its C7) and asks `mayGoOut` of an attached action (its C4).
- `slice/assistant`: of the rulings it takes nothing of these four but the proposals, whose op, kinds and work keep their names, from `slice/action-dates`.

**The plan of the splits, for the coordinator:**

- `splits/ORDER.md`, the row of wave 14: "**W** `action-keeping`, `action`, `litigation-holds`, `action-dates`; all of `action-keeping`; 1 + 4 + 2", the two for users before the code. "How a split goes", point 4: "In that of `action` each of the four lands by itself, from the lowest up." The likeliest to be compacted: `action` leaves the table; `action-dates` is about 135 of source, 64 of contract, and is cut next at "what is proposed".
- `splits/README.md`, the row of action: `action-keeping` 69 (72 bound), `action` 56 (59), `litigation-holds` 45 (47), `action-dates` 61 (64), measured on the contracts. Under "Open" the first point is settled: four, by the line of `slice/question-keeping`.
- `splits/action.md`, at its head: "The contracts are in `contracts/`. The action as it is held is a fourth piece beneath, `slice/action-keeping`; there is one slot, and an expunging is one commit for each action: see [`w14-action-contracts.md`](../port/owed/w14-action-contracts.md)."

## Owes

For whoever writes the code, by piece. Nobody has any to look at.

**In what order, and in how many pull requests:** six, `main` whole after each. Beneath first: `slice/determinations` with its code, and waves 10 to 13. In the tests of types and the comments of the three users `registerOpened` goes with their own papers, as wave 12 asks.

1. *The names, before any code.* `slice/litigation-holds` and `slice/action-dates`, new, pass on from `slice/action`'s contract of today what is to be theirs, their handles too (`export type { Actions as ActionDates }`, `SentAsked as SentWithNext`); `slice/filings`, `slice/plans` and `slice/escalation`, with their tests of types, take each item from where it will stand, and the new handles in their starts. Five. It is needed since what goes above can't be passed on from beneath.
2. *The contracts, before any code.* The four papers become the contracts, as contracts alone, and `edge/words` takes `Disclosure` and `OwedBy` from `slice/action-dates`. Five. Nothing is promised that isn't today: a `CLAUDE.md` says of each that it has no code.
3. `slice/action-keeping`, with `app/plane`.
4. `slice/action`, with `app/plane` and `edge/words`. Until the dates stand no law can be taken off an action.
5. `slice/litigation-holds`, with `app/plane` and `edge/words`. From then on a purge and a confidential expunging are answered.
6. `slice/action-dates`, with `app/plane` and `edge/words`; `ui/find`'s one line can come with it.

  Each of the four can land by itself, though it is written: no package that has code uses the old one, so none loses anything. No job for users comes after them: `slice/filings`, `slice/escalation` and `slice/plans` have the handles by the first.

- *A starter for the tests' worlds is worth it,* as `tools/world-actions`, a package beside `tools/world-docket`. It holds what stands **beneath** this family, by the starters of the families there (`tools/world-docket`, `world-stances`, `world-drafts`): determinations, steps, guides, the docket, the drafts and the cases prepared, with a project and one of each. So the four pieces' own worlds can use it, and those of `slice/filings`, `slice/escalation` and `slice/plans` after them, each starting the family over it by one call; Turborepo has no circle to refuse. It is made with the third pull request. No world on `main` starts anything of `slice/action`, so none changes.
- Source, estimated: the keeper 110 KB, action 115, the holds 90, the dates 135. Only the last may part in two: at "what is proposed", first the dates, reminders, the teller and the two recording acts, then proposals, items and the readers. The page (`actionWhole`, `ActionShown`) goes with the first.
- `slice/action-keeping`: the table of states is one fold in code, over what stands, in the order recorded, which begins anew where a taking back left nothing sent; `writeAction` is the only place that calls it, and one test walks it. `ActionWrite`'s table is the shape of `writeAction`. An index each from a document, an office, a determination, a state, an act and a mark of pressure: a reader that answers at once never goes through every action. Whether an action is confidential or a counsel matter's is asked in `mayGoOut` alone.
- `slice/action`: `judgeStated` is the one judge of a start and a change; its codes are gathered, and `createAction` refuses with the first. Ops refuse by `writeAction`'s codes, and judge none of them again. `askFromAction` gives `openFor` the act's id as `of`.
- `slice/litigation-holds`: one function, `reach(target, at)`, for everything that asks. What a filing rested on is kept with the hold it prompted (`filingFor`, under `whole`), and what is in force is asked at each look. `holdCheck` returns a promise and waits for nothing: `askHold` asks once more if anything was written, then gives up. Which filings bear a mark is a table derived from the docket's feed; the rebuild fills it, and `action-holds` keeps it. Each feed has a position type of its own; the root turns it into text and back.
- `slice/action-dates`: `expungeFromAction` looks an act up among its own first, then by `actionOfAct`. `teller(date, member)` is one function, for `toldBy`, the Noticed item and `holdsDay`. `date_passed` in the history is the mark that a passing was told, since it travels and a position doesn't. `expungeFromAction` calls `copiesEmptied`, then for each action `askHold` and one transaction, then `copiesEmptied` again.
- *Tests,* first those of the design's §7: the table of what a hold reaches, walked through `holdCheck`, `publicationHeld`, `publishingHeld` and the teller side by side; the table of states; one world with and without a hidden project; the pairs of acts.
- **Asked of Bob,** and answered "As recommended." to both (item 761 (e), (f)): the papers stand.
  - `qp7mzrje5`, on `zvg7vw`: a hold that a reply prompted, placed on something else, keeps the whole action the reply stands in, not the reply alone. *Context:* he ruled that a hold covers what prompted it, with its document. The program asks about a hold action by action, so it can't tell one letter's words from another's in the same action. *Options:* (a) the whole action is kept: a member who wants to remove other confidential words of it is refused until the hold is released; (b) the reply alone: `kernel/store` and every package that asks it would have to name rows, not things, and a mistake there would lose what a dispute needs; (c) the letter's document alone, and the words of the reply could go. *Chosen:* (a).
  - `qg9sc2vbh`, on `0ww3af`: releasing a litigation hold asks for the member's password. *Context:* he ruled that the password is asked before a loss for good. A release lets kept versions of a case's draft go at once, for good, and opens the rest to removal. *Options:* (a) it always asks; (b) it asks only where versions of a draft would go; the member then can't know beforehand; (c) it never asks: a release at a computer left open could lose what the hold kept. *Chosen:* (a).

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `kb1zwa`, "and five packages: determinations, actions, filings, escalation and plans" *becomes* "one capability to a member: determinations; actions, in four packages (the action as it is held, what members do with it, the holds that keep it, and its dates); filings; escalation; and plans".
- `w16ang`, title: "`slice/action`: what the team does toward others, and its correspondence". Body: "What a member does with an action: starting it, saying whom it is addressed to and what it rests on, its laws and its risk tier; changing and moving it; recording what was sent, what came back and what never came; laying out a reply and marking it as pressure; and what the team promised. It tells members when what an action rests on moved. The action itself is kept by `slice/action-keeping`; its dates and its page are `slice/action-dates`', and litigation holds `slice/litigation-holds`'."
- New, "`slice/action-keeping`: actions as they are held". Body: "A team's actions with their correspondence and their history: who may see each, how it stands, whether something carries its claim of a breach, and whether it may be told outside the team. It is the one way to write an action, and it offers no act. It answers the packages beneath that ask what the team itself sent." Why: "Everything that reads or changes an action asks one holder, so how it stands and who sees it are judged once; and together with the acts it would pass the size a package is held to."
- New, "`slice/litigation-holds`: litigation holds, and pressure on the team". Body: "Which holds stand, on what, why, by whom and since when; what each reaches, for every purge, expunging and edition set to publish at a time; what was said of a legal threat; the notices recorded as sent; and who is told when something was removed under a hold. It keeps the pressure that came outside any action, and lists all pressure wherever it came. It writes nothing in an action, on a docket or in a draft." Why: "One package answers what a hold reaches, for the whole program; an action doesn't need to know that it is held."
- New, "`slice/action-dates`: the dates an action runs under, and its page". Body: "Each date with its basis, worked out at every read; reminders; what the machine or a rule proposes for an action; and the action shown whole, with its correspondence, dates and holds, in lists, in its history and in a case's record of actions." Why: "A date names its action, its letter and its law, and none of these needs the date; so what joins them stands above."
- The keys that `slice/action` implements today, divided by script, by which paper cites them or an entry under each:
  - `slice/action-keeping`: `9k444v`, `5z7c5j`, `6v3f9w`, `5qbxm3`; and with others `nfxtgf`, `trykz1`, `g6bcrb`, `m3vhhk`, `3psbfw`, `t110k1`, `4a0d3d`, `j5bt22`, `5mwm51`, `qh9wyc`.
  - `slice/action`: `nfxtgf`, `trykz1`, `g6bcrb`, `m3vhhk`, `3psbfw`, `t110k1`, `4a0d3d`, `j5bt22`, `5mwm51`, `qh9wyc`, `d9hd76`, `5qbxm3`.
  - `slice/litigation-holds`: `rxpkca` in place of the whole of `g6bcrb`, `756rbf`, `6v3f9w`, `5qbxm3`, `5mwm51`, `d9hd76`, `4a0d3d`.
  - `slice/action-dates`: `qh9wyc`, `trykz1`, `m3vhhk`, `3psbfw`, `t110k1`, `4a0d3d`, `j5bt22`, `nfxtgf`, `g6bcrb`, `5qbxm3`, `5mwm51`, `d9hd76`.
- `8tgk19` ("is not built") is retired with the code of `slice/litigation-holds`. `zvg7vw`, `6v3f9w`, `5qbxm3`, `rtryvj`, `756rbf`, `72kdx3`, `dt26kx`, `7vkb7r` and `j69h1r` hold as they are.

## Must act

- `slice/action` * -> none: no contract on `main` changes; the papers are documents.
