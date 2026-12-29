# `six-determinations-contracts`: the contracts of `slice/determinations` and `slice/success-records`, on paper

The papers are [`slice-determinations.ts`](../../../../../packages/slice/determinations/contract.ts) and [`slice-success-records.ts`](../../../../../packages/slice/success-records/contract.ts), made from the contract of `slice/determinations` as `main` had it at `ad953ee07`; the drawing of the cut is [`determinations.md`](../../splits/determinations.md). No package has changed, and no other paper. Sizes in bytes, formatted, and as a contract bound to its code:

| | Formatted | Bound |
|---|---|---|
| the contract on `main` | 80,007 | 82,847 |
| `slice-determinations.ts` | 87,119 | 89,940 |
| `slice-success-records.ts` | 29,032 | 30,510 |

The first has two checkers: the halves part at "the comparison prepared before it" (48 KB, 39 KB). **Two packages, not one:** with what is asked, one would be some 104,000 bound. What changed for the better goes above, as the design says, and with it what goes into a case, or it would need a slot upward. It stands at the line where a package is cut again: nothing is added to it without a cut first. Since then it has taken in what Bob ruled of figures, and [`fg-determinations-papers.md`](fg-determinations-papers.md) says of both papers what that changed. To stay there, its comments were shortened, and two types left out that `slice/case-preparation` declares itself. Each item keeps the canon lines it had on `main`, but for `0xnnfv` on `DeterminationShown`, which stands on `DeterminationHeld`, all of which it holds, and for those that the page on figures names.

As first written, of the source's 158 items 92 read as they did, but for where lines break and, in the upper paper, a handle's name; 63 are changed as said below; three of these stand in both papers, each its own (`RegistrationRefused`, `ActRefused`, `Written`); 3 are gone: `HeldFinding` and `HeldStands`, which are `HeldFinding` and `HeldState` of `slice/case-preparation`, and `registerOpened`. 28 are new. The two were type-checked with every paper on `main`, and with the contracts of `slice/filings`, `slice/plans` and `slice/escalation`, their imports divided as [`w14-action-contracts.md`](w14-action-contracts.md) and the table below say: nothing else in them has to change to compile. Two names were missing without these papers too, both known: `TeamCopyKind`, which `kernel/store` is still to get (`p16-copy-kinds.md`), and `OwnWordsChecker`, which `slice/filings` is to take from `slice/project-journal` (`w12-projects-contracts.md`). The slots were filled in the same check: `HeldCases`, `registerDeterminations`, `registerOwnActs` and both feeds of removals.

## Met

On paper, for the units that write the code to make true; the notices are closed by the code of the piece named.

- *Contract first:* `determinationOf` answers `DeterminationHeld`, at once, without `work` and without `stirred`; `determinationWhole` is a promise. `judgeFinding` and `findingStands`. `successOf`, in `slice/success-records`, by its handle. **`null` for a project** answers for a published and an accepted finding, and `not_held` for a held one (filings' C14).
- *`judgeFinding` answers more than the design has:* with what the finding is, a `FindingPin` to keep, and `findingStands` takes that. What stood when a member looked can't be read off `RestsOn`, so a suspended and resumed acceptance would have passed (C3). *Tradeoff:* `slice/filings` keeps one opaque text beside each cite.
- *The design's facts and tables:* in the lower head, once each: who sees a record (F1), what is withheld (F2), a finding pinned (F3, T2), how a determination stands (F7, T1), the day of the act (F5), where a breach is read (T3, T4), one spelling (F4), acts that meet (§4), what a refusal tells. T6 is in the upper head; T5 in `ComparisonUnknown`; T7 in `DeterminationsConsumer`; T8 in `DeterminationsChanged`; F9 in `Follows` and `AllAddressed`; F10 in `Written`; F11 in `DETERMINATIONS_ITEMS`.
- *The design's points:*
  - C1: `determinationsForCases`, of the type of `slice/case-checks`. C2, `nvw7c5mk3`: one that rests on a held finding is given with no standing (`determinationsOnFindings`), and an outcome of one likewise (`outcomeStands`, by the part's or the cure's id), so neither is told, and nothing that `movedAfter` asks can come back to it; `outcomesPublished` is told after the commit, by `tellOutcomes`, and again. Closed by `slice/success-records`.
  - C3, `ndts44z8h`: the rules "a finding pinned" and, of a norm, "how a determination stands": what was put back still waits for a look. An acceptance that can't be read has its own cause, `acceptance_unread`, and passes once it is read again. Closed by `slice/determinations`, as are those that follow, but where another is named.
  - C4: (a) above; (b) `whole` in both starts; (c) the consumer notes a newer copy once for each pairing. With it the rows of `OWED.md`: `acceptedWork` is a promise, so `work` is in `determinationWhole` and `readDetermination` alone; `contradictionOf`, of `slice/contradiction-acts` and by its handle, is one too, asked by `comparisonFrom`, an op, which may wait.
  - C5, `nypm2pjmx`: `ActShown`, `DeterminationListed`, `Affected`, `Follows`, `ConsequenceShown.norm`, `FigureRead.from` (`wh3v52`). **Not as the design has it for a cure:** one that joins a determination in a project the reader can't see is as none to them, on either page, and never told as withheld, since `m3nb22` and `yw3b6b` let nothing done in a hidden project change an outsider's answer. So `CureShown.breach` and `by` are never `null`, `cure_stands` tells only of a cure the caller sees, and `breachEnded` takes the call's context. *Tradeoff:* a member who can't see the curing project can't end the escalation on that cure; one who can, does. A determination and the one that took its place are of one project, so `superseded` always names it.
  - C6, `nq9f05t57`: `followsBy` names the question and the answer read, so an answer given meanwhile proves nothing; `Follows` says whether the project's or the team's holds.
  - C7, `na7x9y2ym`: `RowsMissing`; `carryOutcome` refuses a success shown by the team's own acts alone.
  - C8, `n307xd1gf`: `expungeFromDeterminations`, `Affected.gone`, `Written.gone`. C9: above. C10, `nm3wfs70r`: `reevaluate`. C11, `nh8xqa8bv`: `CureShown`. A cure is a record of the breach's project: who links or ends it has joined that one, and need only see the other.
  - C12: `PositionCode`; `cure_moved`, which id `superseded` names; `determinations` by an outcome as found; the day of an outcome; 200 parts; the record's flag, which moves `seen` and shows on the determination and on the part, also where it is the harm that has it, so none is cleared that nobody saw; the same finding twice. Statements, looks and cures stay unbounded, since refusing the next one would stop a duty.
  - C13: `determinationsRebuild`, `successRecordsRebuild`.
  - C14, `norm_moved`, on `e2accy`: a norm that was found not to apply reads undetermined, whatever the outcome found, and what was put back waits for a look.
- *Item 598 (b):* `breachEnded` gives, for each norm the line found broken, what restores it (`determination`, `cure`, `null`), and `addressed` over the harm wherever it is read. **Harm stays with the last determination of a line that finds the breach,** and can be recorded, revised and said to be put right there after a later one finds the norm complied with; a third that finds the breach again has it back, and its cures with it; the paper says so in "where a breach is read". This changes T3 and T4 of the design, where nothing took such a part any more: `v2vz12` still asks for it. No record here says whether a finding of compliance means "kept now" or "never broken"; by the ruling the member who ends the escalation says that, and for "no breach" `slice/escalation` asks nothing of `addressed`.
- *`reevaluationChangedAfter`:* read by the consumer, `reevaluating` in the start. *`movesOf`:* the rule of the pin. *`ownActsReader`:* the slot `registerOwnActs`, in `slice/success-records`.
- *How far a case opened a project:* `gate`, `tellsOfSource`; `registerOpened` and `position` leave the start. `openToAll` is asked by nobody here: nothing here is told outside the project but through a case. `tellsOfSource` is given no digest, as for any read; what a case states is held to the case's own checks.
- *Item 606* (`693q64`): a document deleted from an edition leaves the determination standing, and is told to nobody by it (`pvj60k`, [727](../../../../harvest/rulings/727.md), [734](../../../../harvest/rulings/734.md)).
- *Refusals* (`p16-refusal-facts.md`: `TooMany`, `EditionNotStanding`, `NotACure`): a rule in each head, and each one's facts at the code.
- `njqy49t7d` (`j69h1r`, item 556): each package's comment says which tables travel, in a copy of either kind; none is a source's; none is sorted into the class of a complete copy alone (`qs50tj6m6`). Both packages.
- *Expunging:* asks for the password, `terminal`, never undone, repeated after a stop; `over` in both feeds. Both packages.
- `nep6pe2ba` (`zvg7vw`): the project of each record is registered as its focus, and nothing here says what a hold reaches. `nmv8bna9w` (`cyhzyr`, raised since): asks `slice/escalation`; the title is as it was.
- *"To be settled before code":*
  - *A piece names a person* where a reference that `mentionsOf` gives for the document, read now and undisputed, lies within the piece's place (`contentNamed`). *Tradeoff:* a person nobody resolved in that document is resolved first.
  - *A calculation that nobody accepted may be a figure.* `gradeFactsOf` tells, a leg may cite one, and a case recomputes it. *Tradeoff:* a figure may rest on work no member vouched for; its grade says so.
  - *Two entities found to be one:* the registry never makes them one, and `entityOf` answers each. An office that an administrator corrected is read as the one in its place, which has to be asked (below).
  - *What a question's answer rests on* is walked by `chainOf` through each finding's legs. The refusal names the question the caller gave, and nothing under it.
- **Decided besides:** a norm that was found not to apply and was put back waits for a look, as a finding does (`q6nvarze9`, option 1). No read beneath tells how a norm read at an earlier moment, so more than one change since the look, of what the refusal turns on, counts as a fall: by `normsChangedAfter`, `bindingsChangedAfter`, and `cascadesSetOff` for an event's date. *Tradeoff:* two changes that never made the norm fall ask for one look too many. A part of which nobody said that it was put right, one that measures zero among them, isn't carried into a case: it has no day and nothing shows it. `SuccessShown.stirred` doesn't tell of a newer copy: nothing works for the upper package on the clock, and a list can't wait for it. *Tradeoff:* it is seen where the piece is read.

## Owed by others

**Beneath, before this code** (`officeReadAs` of `substrate/organisations` is on `main`):

- `slice/project-stances`: the comment of `stancesNow` says that it is for `slice/project-journal` and `slice/projects`. It adds "and `slice/determinations`, for the project's own answer to a question".
- Nothing more is asked. **Counted on, on paper:** of wave 9 `movesOf`; of 11 `reevaluationChangedAfter`; of 12 `gate`, `tellsOfSource`, `thingsSeen`, `stancesNow`, `WordsGone`; of 13 `DeterminationsForCases`, `tellOutcomes`, `HeldFinding`, `HeldState`; of 8 `chainOf` and `openFor`.

**Users.** Taken anew from `main` and the papers; none has code behind it but `edge/words`.

| Package | What changes |
|---|---|
| `slice/action-keeping`, paper | `OwnActsReader`, `SuccessId` from `slice/success-records` |
| `slice/action`, paper | `SuccessUnknown` from there; `successes: Successes` in its start, for `successOf(successes, ctx, id)` in `createFor` |
| `slice/action` on `main` | the same three types, while its contract stands undivided |
| `slice/action-dates`, paper | none |
| `slice/filings`, contract | `held` goes from its start, and `HeldCases` with it; `judgeFinding` and `findingStands`; each cite keeps its `FindingPin`; no `registerOpened` |
| `slice/escalation`, contract | `breachEnded` takes the call's context, gives `restored` and `addressed`, and no `cured`; no `registerOpened` |
| `slice/plans`, contract | `Standing` has no `stirred`, which stands beside it on `DeterminationShown`; no `registerOpened` |
| `slice/case-checks`, `slice/case-preparation`, papers | comments: the slot is filled by, and outcomes are told to, `slice/success-records` |
| `edge/words` | with each landing the acts, items, refusals and codes. New: `rows_missing`, `norm_moved`, `acceptance_unread`, `withheld` of `Follows`, the reasons of `not_a_cure` and `edition_not_standing`, `expunge_from_success_records`; `fact_withdrawn` of a figure named; and, `calculation_stale` of one named; by the words that `found/calc`, `substrate/analysis` and `substrate/money` have already, what `chosen`, `standings`, `standing` and `why` tell; and new, `stale` and `otherStates` |

- `app/plane`: `startDeterminations` after `slice/project-stances`, `slice/reevaluation`, `slice/import`, `slice/contradiction-acts` and `slice/case-preparation`; `startSuccessRecords` after it. `HeldCases` from `heldFindings`, `heldStateOf` and `heldMovedAfter`; `registerDeterminations` of `slice/case-checks` from `determinationsForCases`; `registerOwnActs` from `slice/action-keeping`. In `src/own.ts` both packages, readings and rebuilds. A source of each feed for `registerRemovedUnderHold`, with `over`: in w14's table `slice/determinations` gives it now. `DETERMINATIONS_TEAM_TEXTS` and `SUCCESS_RECORDS_TEAM_TEXTS`. No `restingReader`: all kept here cites by the record's edges.

**The plan of the splits, for the coordinator:** `splits/ORDER.md`, wave 14, before `action-keeping`: "**W** `determinations`, `success-records`". `splits/README.md`: a row `determinations` | 80 | `determinations` 87 (90 bound, two checkers), `success-records` 29 (31 bound), measured on the contracts. Both are there.

## Owes

**In what order, and in how many pull requests:** three, `main` whole after each.

1. *The contracts, before any code.* Both papers become contracts, as contracts alone; `slice/action`, or whichever of its pieces stand, takes its three types from `slice/success-records`; `slice/escalation`, `filings` and `plans` compile as they are. What goes above can't be passed on from beneath, so it is one pull request. Needs the contracts of waves 8, 9, 11, 12 and 13 on `main`; that of `substrate/analysis`, with the rule on figures, is there (799).
2. `slice/determinations`, with `app/plane`, `edge/words`, and what is owed beneath.
3. `slice/success-records`, with `app/plane` and `edge/words`. From then on a case can be prepared.

- *Source of `slice/determinations`,* about 260 KB, in five parts, each one worker's: **(a)** the spine, 60: tables, bundles, who sees, what is withheld, words, one spelling, the wrap of an act, positions, the feed; **(b)** standing, 50: pins, the act's day, `norm_moved`, `stirred`, `seen`, `judgeFinding`, `breachStands`; **(c)** judging, 60: "the act judged" to "determining", and comparisons; **(d)** harm and cures, 50, with `breachEnded`; **(e)** reads, consumer, items, expunging, rebuild, 40. (a), with the signatures of (b), first; then (b); then (c) and (d) side by side; (e).
- *Of `slice/success-records`,* about 75 KB, in two: success records, outcomes carried and expunging, 45; `determinationsForCases`, 30.
- *Tables:* the lower one, a determination with its findings, norms, rows and questions; a look, with what stood, of each figure too, and that a norm fell since; a part, a statement, a cure; an act and its words; comparisons used; not exported: notes, consumer positions, pairings told, the secret of `seen`, the feeds. The upper one, a success, an outcome carried, an act and its words; not exported: its feeds.
- `norm_moved` and the refusals of `determine` are one function over the norm's two answers; `followsOf` and `addressedOf` have one body for the caller's eyes and for `whole`; `holds` and `carryOutcome` one judge; how a figure reads, and whether it moved, is `figureNow` alone, for the upper package too.
- *Worlds of tests.* `slice/determinations` starts over `tools/world-stances` (wave 12), which has the questions, the publication, the import and reevaluation, by one call, and stands in for `HeldCases` with three functions. `slice/success-records` starts the same and `slice/determinations` over it; its slot for own acts is a stand-in. `tools/world-actions` (wave 14) starts both beneath the family of actions. No starter of their own.
- *Tests,* first those of the design's §7. T1 and T2 walked together; harm over the line of three determinations, found, not found and found again.

### For Bob

All answered "As recommended." (items 717, 762 (b) and 763), and folded: the papers stand, and nothing here waits for him.

- `q6nvarze9` and `qngg4eeww` (C14): a judgment whose rule turns out not to have applied, or was changed twice, reads undetermined until a member looks again.
- `qm1wzm2jx`: the cut, as drawn.
- `q05mpyjet`: harm stays with the last judgment that finds the breach, and goes on to a third that finds it again.
- `qczjnxtbn`: after a new judgment, harm put right goes into a case by a success record, which needs no breach.

## Must act

- `slice/determinations` * -> none: no contract on `main` changes; the papers are documents.
