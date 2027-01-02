# `slice/plans`, on paper (27 December 2026, for Port B #8)

Read: `origin/claude/six-plan-replies` 8e462ccce (it holds six-plans 0cdce2f06) against `origin/main` a48e5637f; the rebuild's contracts as `claude/br-3b` (determinations, norm-answers) and `claude/br-8` (action, escalation) have them. Nothing was built or run. The edited contract was formatted by Biome; it can't be type-checked before 8b.

Beside this page: `contract.diff` (every change of the contract, ready to apply), `plans.contract.new.ts` (the whole after it), `edit.py` (makes both, and fails if a passage isn't there once).

**In short.** The contract stands but for 30 short passages: 93,633 bytes come to **95,972**. No split. Every flaw notice is met by the code on the branch. The commit 3c479e2d3 is right and still needed. No member's outcome is left once the diff is in. Nothing for Bob. One fold for Arch (`e49y3a`), one item for whoever builds 8b (`EscalationListed.pursues`).

## 1. What was read

**3c479e2d3 (`substrate/obligations`, `slice/plans`): right.** `limitsOf` (`src/rests.ts`) was held against `transitionSight` part by part: the duty's versions, the event or request that set it running, what met it, what dated it, the source's in-force answer, the contract's period, the documents its days were read in. Each part that sight judges is a limit, is named as `item`, or gives "nobody". Three points looked at hardest:
- *A contract's period* isn't judged by its clauses, but `transitionSight` lets in whoever sees every document in `documents`, and all of those are limits: nobody is let in too many.
- *The request.* `item` is judged by `limitsOn` of `src/told.ts` under the whole record's sight; one that isn't an entry of an action gives `NOWHERE`. So a trigger source added later errs to "nobody".
- *A matter's proceeding* is an entity, which every member sees: right that it limits nobody.

*Still needed?* Yes, all of it. Main (1021 among it) has no `changeSeen` and no `changeLimits`, and nothing else says to whom a day may go when no call is asking. Its branch for `documents` being `null` meets no row, since no copy is installed; main's own `restsSeen` handles the same `null`, so it stays.

**The join 8e462ccce (`substrate/norms`): nothing left to read.** `contract.ts` and `src/kept.ts` are byte for byte what `main` holds since 935 landed (`git diff origin/main 8e462ccce` on both is empty). The branch brings nothing of its own there.

## 2. The faults

| | Where | What | Mended by |
|---|---|---|---|
| F1 | `slice/plans/src/proposals.ts:6,51`; `slice/plan-replies/src/sight.ts:6,80` | `CONSEQUENCE_ID` and `consequenceOf` left `slice/determinations` for `slice/breach-effects` (item 1019), and take its handle: neither compiles over main | `effects: BreachEffects` in both starts; job A |
| F2 | `slice/plans/src/done.ts:83` against the head's rule "how a phase starts" | The rule says that only an entry taken back or a judgment undoes a start; the code also undoes one whose cure was ended. The code is right (a cure that stands no more shows nothing), and with the rebuild it happens by the evidence alone | the contract; no code |
| F3 | `src/matters.ts:81`, `done.ts:22,47`, `compared.ts:49` | go by `determined` and `outcome`, the outcome a member gave | job B |
| F4 | `src/done.ts:42` (`pursued`) | works out a second time which norms an escalation pursues, which is `slice/escalation`'s rule (BUILDERS 12), and by a rule that 8b replaces (it counts what read "not followed" since the opening alone) | `EscalationListed.pursues`; job B |
| F5 | `src/matters.ts:122`, `StandingOffer` | offers recognition because an escalation "ended as restored". Since item 1010 that may rest on another norm's cure, and by item 1014 the thanks must tell an act undone as undone | job B |
| F6 | `src/declare.ts:189-200`, `test/workers/deeds.ts:240` | a member who starts an option may say that it claims a breach, and on which of the two grounds that are gone (`5b700g`) | job A |
| F7 | `src/stands.ts:46,175,257`, `WhereItStands.overridden` | lists actions sent on those grounds | job A |
| F8 | **sight, new with the rebuild:** `src/sight.ts:185`, `matters.ts`, `stands.ts:195`, `marks.ts:56` | A call may see a determination and not how a norm of it reads. As built, the matter's support, its word, its offers, the copy kept at closing and the mark `premise_changed` would each tell it | the head's new rule; job B |
| F9 | `src/option-dates.ts`, `option-shown.ts:72`, `phases.ts` | An option's date, an office's holder and a phase that waits on a duty may go by what is left after a letter's old file went, and nothing says so (`tnxf4b`, item 1021) | `PlanShown.removed`; job A |
| F10 | `docs/…/owed/six-plans.md` | still says that a cure shows by a determination, and that an ending as restored offers recognition | with job B |

No fault in what is on `main` was found, so no notice was raised.

## 3. The decisions, worded as rulings

1. **What a plan shows of a determined matter is what the evidence shows, read each time.** `MatterShown.about` gives `reads` (one of the five outcomes, or `null` where none is stated) in place of the member's outcome. *Tradeoff:* a matter can change its word with nobody's act on the plan; that is what the evidence deciding means.
2. **Whether a determined matter may be an infraction follows from the evidence:** it may, unless the evidence shows that the norm was followed or asked nothing of the act. "No measure", undetermined and nothing stated leave it open, so documenting and the chance to fix stay offered. *Why:* `ppqfx5` speaks of what *may* be one. *Tradeoff:* a rule without a list keeps those offers for good.
3. **Of a suspected matter a member still says whether it may be an infraction.** It says what the team looks into, picks no outcome, goes into nothing that leaves the team, and gives way once the matter is determined. *Read:* items 990 and 995 take away the claim that somebody broke a rule, and not the question whether somebody did.
4. **A plan's own words are searched for no accusing words.** `c02xkd` names where it holds: a conclusion, a letter, a filing, a case. A plan is never published (`7616x2`), and no letter takes its words from one: `beforeStartingOption` hands on the addressee alone, and `slice/filings` judges each text. So too for what is proposed, the assistant's `why` among it.
5. **`established` means that the evidence shows an outcome;** undetermined, "no measure" and nothing stated read `undetermined`. The head's "rests on suspected matters alone" and the check on an outward option stay for suspected matters, as `mfsxfm` words them. *Tradeoff:* a plan whose one matter is a determination that shows nothing yet doesn't say so at its head; the matter does.
6. **Who sees a determination but not how a norm of it reads** is shown the matter and told that this is withheld. Its support and its word read `undetermined`, its escalation `null`, and it is offered what a matter that may be an infraction is, so the offers tell nothing. The copy kept at closing answers alike. A mark that a matter changed goes only to a call from which nothing of that norm's answers is withheld. *Tradeoff:* the mark is kept too from one who misses only a paper that changed nothing, as `slice/determinations` does with its To-do.
7. **For whom a day goes nothing changes there:** what counts for an outcome is seen by every member who joined the determination's project, so that project is the limit still. A cure by the act undone adds the limits of the document that shows it.
8. **Recognition is offered while a cure of the matter stands, and by nothing else,** and says which kind: `followed` or `undone`. An ending as restored says no more what was put right. *Tradeoff:* once a cure falls the offer goes, though the escalation has ended; a member who sees no cure is offered none.
9. **A cure is known by its own id** and seen by `cureOf` of `slice/breach-effects`, since an act undone has no curing determination. One that the call may not see stays as none.
10. **A phase that started by a cure goes back if the cure stands no more.** What was done stays done; its judgment is history.
11. **Which norms an escalation pursues is `slice/escalation`'s alone to say** (section 6).
12. **What a letter carries.** `startOption` takes `states` and never `claimsBreach` or `override`: until 12a this package passes "no" and `null` for the two. `beforeStartingOption` proposes, for an option that speaks to an office and doesn't take up recognition, those of Civicsmith's "not followed" statements that may stand outside now; the member takes any off. To the public or the press it proposes none (`d349za`). Why one can't be carried is `beforeStarting`'s to say.
13. **Overrides leave "where it stands";** the grounds are gone.
14. **What went with a letter's old file is told once, on the plan's page** (`PlanShown.removed`), for what the plan itself works out: its options' dates, the holders of offices, the duties its phases wait on. Of a date under an action, an escalation or a determination that thing's own page tells. *Tradeoff:* it doesn't say which option.
15. **What a member says that a reply decided stays** (`jd70fs`, item 995 (4)): `next_routes` goes by it. So do a checkpoint judged and a phase "that answers a hostile response": none says that a rule was broken.
16. **`n9s40my49` (`m2h4y2`) stays open and is no part of this.** `obligorBinding` hands on what `binds` of `substrate/norm-binding` answers, so the new grounds come with that package (unit 7 of `held-to.md`) and need no new arm: it is asked for persons alone, and a person is no part of a body. Left then: the title cited at `fields.ts:267`, and the comment above it.
17. **No split.** 95,972 is under 100,000; the package is built already, and the line that `splits/plans.md` holds in reserve (comments and reports) frees 1.7 KB alone. Some 4,000 bytes are left: whoever needs more draws a cut first.

## 4. The notices

| Notice | How it stands |
|---|---|
| `nemag8xpe` | met: `matter_determined`, `matter_suspected`; the matter keeps its id and all that serves it |
| `n4tscx3jk` | met: no plan cites by an edge; `mattersOutside`, `plansResting`, and `proposalsResting` above |
| `np8r8egk5` | met; F8 is its like with the rebuild, so **close it with job B, not before** |
| `nxm14zc0f` | met: `OptionAsked.dates[].date`, kept by `judgeDate` (`options.ts:72`) |
| `n2t9pdhcp` | met: `because`, settled only by who was shown it, gone with its reply |
| `ntyfccyqs` | met: an option that stands in a phase may stay (`laying.ts:220`) |
| `n81m164bb` | met by both: `OptionUptake` here, set by `adoptOption` above. Closed by the second |
| `nvj42kkrp`, `nkg5p4ppm`, `n8r7adkta` | met. Of the last: nothing here is a note of who gave something, as item 753 lists them |
| `n4nvaf0kp`, `n6xnwyvs1`, `nh31m80ag`, `nkfhxjmnn` | met: `linksSeen` (`stands.ts:247`), `occurrencesFor`, `transitionsFor` (`phases.ts`), `reached` (`done.ts:55`) |
| `n04cyysz6` (`kcwkwe`), `nj7xbd4jr` (`j4zh0b`) | with job B: decisions 8 and 1 |
| `nw6a22vsj` (`6yerxn`), `njqw705nb` (`d349za`) | ask nothing more: no act here determines; decision 12 |
| `n4y7ew6m4` | `slice/plan-replies`' to close: `cutShort` always has its request |

What `left.md` and HANDOFF still said: 3c479e2d3 is read (above); the tests' world gives `withholding` already (`test/workers/family.ts:244`); `n9s40my49` is decision 16. One case is worth adding, since nothing at this level shows what 3c479e2d3 mended: in `days.cases.ts`, a duty written again whose old occurrence a request set running that the member may not see; its checkpoint goes to an owner who may.

## 5. The contract, changed

The exact text is `contract.diff`; by item:

| Item | Change |
|---|---|
| The head | the evidence decides; a cure by `cureOf`; **new paragraph** on how a norm reads being withheld; the escalation by `pursues`; a phase and a cure that stands no more |
| `PlansStart` | `effects: BreachEffects` |
| `MatterAsked`, `OutcomeUnknown`, `PlanChange`, `OutcomeSays`, `MatterStands` | words alone |
| `MatterSupport` | words: decision 5 |
| `StandingOffer` | `recognition` has `cured: "followed" \| "undone"` |
| `MatterShown` | `outcome` goes; `reads` and `withheld` come |
| `beforeStartingOption` | gives `states` too |
| `startOption` | takes neither `claimsBreach` nor `override` |
| `WhereItStands` | `overridden` goes |
| `PlanShown` | `removed` |

"Must act", for the page: `slice/plans` `MatterShown`, `StandingOffer`, `WhereItStands`, `PlanShown`, `PlansStart`, `beforeStartingOption`, `startOption` -> none: `slice/plan-replies` reads `about.question` and `about.was` alone, and no screen is on main; `app/plane` gives `effects` here. (On its branch, `ui/action` calls `startOption` and `beforeStartingOption`: its form of a start, which asks whether the action claims a breach, takes `states` when it comes.)

`edge/words`: out nothing; `established` becomes "Shown by the evidence", `short` "Shown, on a finding below the project's bar"; words for `cured` ("The rule was followed later", "The act was undone"); the act `infraction` "Said whether a matter may be a violation" stands.

## 6. What is needed of others

- **8b, `slice/escalation`, `EscalationListed`,** after `breach`. *Why:* a plan holds one norm as a matter and must know whether the escalation is about that one; the rule "the norms pursued" is written there and nowhere else, and only the page tells it today (`ExitShown.norms`), by an op, where a plan must ask within a transaction.

```ts
  /** The norms it pursues (rule: the norms pursued), but those of which how they read is withheld from the call; `breach`
   *  is `null` where one is. */
  readonly pursues: readonly Pick<NormShown, "norm" | "portion">[];
```

  Without it: `pursued` of `done.ts` stays and is rewritten by `NormShown.had`, a second copy of the rule that says less to who may not see an old outcome.
- **3b-4:** `CureShown.by` of two kinds, and `cureOf` refusing one that is left out of the determination's page. Both are in its paper.
- **Arch, one fold:** `e49y3a`, last sentence: "holds, overrides, declined options" loses "overrides,": the override of a missing determination is retired (`t110k1`, `5b700g`). No other entry has to change.

## 7. How it lands, and the jobs

It lands after 3b-3, 3b-4, 8a and 8b (3b-4 was not on the list: 8b waits for it, and so do decisions 8 and 9). Not after 12a: decision 12 holds under the bridge. Job A needs nothing but main.

| Job | What | Waits for | Size |
|---|---|---|---|
| **A. What main has now** | F1, F2 (words), F6, F7, F9; `effects` in `app/plane` for both packages; of the contract all but the items of job B; the case of section 4; the tests' `override` and `claimsBreach` | the merge of main into the worktree | some 12 files, 250 lines, 120 more in tests; 150,000 tokens |
| **B. What the evidence shows** | F3, F4, F5, F8, F10. `matters.ts`, `done.ts` (loses `pursued`, `alone`), `sight.ts` and `rows.ts` (a kind `answers`; `cure` by its id), `told.ts`, `compared.ts`, `marks.ts`, `stands.ts` (the copy's matters keep `answers`), `starting.ts`, `declare.ts`; `edge/words`; `deeds.ts` over `judged` of `tools/world-determinations` | 3b-3, 3b-4, 8a, 8b | some 14 files, 450 lines, 300 in tests; 300,000 tokens, one worker |
| **C. `slice/plan-replies`** | its own paper | A, then B | small |
| **D. Landing** | `app/plane`, `edge/words`, `pr.md`, the notices | B, C | 80,000 tokens |

**The tests of B worth writing first,** each showing what nothing else does: (1) two readers, one of whom may not see the paper that an outcome rests on: page, list, checks, history, marks and closing copy read the same to that one whether the norm was followed or not. (2) The outcome moves with nobody's act: support, offers and `infraction` follow, and the mark comes with the next reply. (3) A cure by the act undone: `fixed`, recognition as `undone`; its document goes, and the phase it started goes back. (4) An escalation over two norms, one never broken: the matter of that one has no escalation. (5) An option to an office proposes the statement, one to the press none, and one whose proof is limited to the project none.
