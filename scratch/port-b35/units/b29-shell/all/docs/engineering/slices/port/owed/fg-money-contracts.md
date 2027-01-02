# `fg-money-contracts`: the contracts of `substrate/money` and `substrate/money-sums`, with the rule on figures, on paper

The papers were `substrate-money.ts` and `substrate-money-sums.ts` of `splits/contracts/`, taken out since the contracts of the two packages have replaced them (778); git keeps them. They were made from the contract of `substrate/money` as `main` had it at `0c7e7ad82` (last changed there at `5e6a762c5`), by the drawing ([`money.md`](../../splits/money.md), `qcy604rqg`, item 770). No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | At most | The drawing expected |
|---|---|---|---|---|
| `substrate-money.ts` | 85,392 | 88,175 | 89,130 | 79 KB |
| `substrate-money-sums.ts` | 42,145 | 43,271 | 43,446 | 33 KB |

"Bound" is worked out by script: each constant bound from the file of `src/` it comes from today, a new one from a file for ops or for functions. "At most" has every constant that is no op in a file of its own. Neither passes 90,000. `money` has some 870 to spare at the worst, so what `slice/registers` wants of it (some 1 KB) is measured before it is added; past the line it is cut again, as the drawing names it, its types beneath.

**Every item is there, by script.** `main` has the 167 items of the drawing, none more and none fewer. Each stands in exactly one paper: 128 in `money`, 39 in `money-sums`. 134 read as they did, comment and canon lines word for word, but for how a constant is declared. 33 are changed, below, and 33 are new, 20 and 13. No citation is lost between the two. Both were type-checked together, in a scratch copy, with the contract of every other package on `main`, and with every paper of `splits/contracts/` in place of its package's; and once more by a small use of both, in which what `statesOf` answers goes through `statesCounted`. The papers of `slice/action`, `action-keeping`, `sweeps` and `tool/team-copy` have errors there of their own, which don't touch money.

`money` has two checkers, whose halves part at "acts on facts" (some 39 KB before it, 46 after); `money-sums` has one.

## Met

On paper, for the units that write the code to make true. The eighteen notices of item 714's fold on `substrate/money`, and `nzc6x7mf5`, stay open until `claude/fg-money-sums` lands.

**The lines of [`rulings-figures.md`](rulings-figures.md):**

- `substrate/money`, "`MoneyFact` and `recordFact` *lack* the standing with its passage, and the link to an earlier state of the same figure": `FactStanding`, `StandingAsked`, `stateStanding`; and `sayWhetherSame`, `statesOf`.
- `substrate/money`, "`Summable` and `summable` take no period asked for": `SumChosen.resolution`, `Suggested`, and what is left out of the period (`LeftOut`).
- `substrate/money`, "`sumOf` ... add every fact held, two readings of one payment too": the first rule of the head of `money-sums`, by which every sum goes. That the later state counts holds only once a member chose the latest (`dk2vmd`).
- `substrate/money`, "`ReconcileDimension` and `Reconciled` *lack* `standing`, and that one is an earlier state of the other": both. `standing` is named only beside another dimension, since two equal readings are consistent.

**"What crosses", 1 to 6:** `standingFactsOn` (`FactsGiven`), `factsAttributed`, `setsIncluding`, `moneyMoved`, `hypothesisNamed`, `statesOf` (`StatesAnswered`).

**"For whoever writes the contracts":**

- *What one figure in several states goes through* stands once, as the rule "which facts a sum counts" in the head of `money-sums`, with what moves each on. *What members said of two facts* is a state too, and stands once, as the rule "when two facts are one figure" in the head of `money`, which holds it: said, said otherwise later, linked through a third, one withdrawn, one out of sight, no longer alike.
- *States linked through a third* are linked until a later act parts them, or they are no longer alike. In code: the acts are gone through from the latest to the earliest, each fact standing with all that later acts made one with it. An act that says two parts every two of its facts that aren't one already. An act that says one joins those of its facts that are kept apart from none of the others it names, by a later act or since a state of the one isn't alike to a state of the other; what is kept apart so, it joins to nothing. So no answer turns on the order in which an act names its facts, and what stays open is told in `unsaid`.
- *Refused by name:* `not_one_figure`, with each `axis` and the two facts, which may be states already linked to those named. What a source leaves open (a debt part, a class, a side, an undetermined basis or period) tells nothing apart. An adjustment is never alike to a fact.
- *`moneyMoved` and a copy put back:* its comment says what it tells and when it is read.
- *Tables that go up,* and the new one, under "Owes".

**What they must never do:** in the heads, and in `statesOf`, `FactsGiven`, `StatesAnswered`, `SumChosen`. `unseen` is told to the package that asks and to no caller of an op; what an op answers of a fact's states (`FactRead`) has no such field.

**Changed, with who uses each on `main`** (what each must do is under "Owed by others"):

| Item | What changed, and why | Users |
|---|---|---|
| `MoneyStart`, `startMoney` | no `scheduler`, no `contribute`; the consumer `money-detectors` is the upper's | `app/plane`, 19 worlds |
| `ContributeReader` | its comment: money asks it nothing | |
| `MONEY_READINGS`, `factsResting` | the detectors' versions, and what governs checks and detectors, are told above; what was said of facts is told here | `app/plane` |
| `AdoptedBinding` | `standing`, the table's own, read afresh and never copied (`qgypzy`); and `dated`, each of which may be left out: the date a member gave a table's source, so that figures read from tables are ordered as the tables are (`0f45ks`, `r2pxqg`) | `substrate/datasets` |
| `MoneyFact`, `recordFact`, `FactLabel`, `MONEY_FIND_FIELDS`, `MoneyProposal` | the standing | `slice/contradiction`, `slice/export`, `substrate/analysis`, `ui/find`, `ui/subjects`, seven worlds |
| `FactRead`, `readFact` | beside the fact, the states of its figure, the facts that may be the same payment, and what members said of its standing since | `ui/subjects` |
| `moneyOf` | in one period the states of a figure together, the latest leading (`dk2vmd`), each naming its other states and what may be the same payment (`FactListed`, a `MoneyFact` with two fields more) | `ui/subjects` |
| `BoundRow` | a row's own standing | `substrate/datasets` |
| `proposeToMoney`, `acceptMoneyProposal` | refuse what `recordFact` refuses of a standing | `app/plane`, `ui/subjects` |
| `ContactInText`, `TextMalformed`, `VocabularyUnknown` | their comments cover a standing's words, and its list | `edge/words` |
| `registerPositionReader`, `contractMoneyReader`, `detectorNoticedBy` | take `MoneySums` | `app/plane` |
| `Summable`, `summable` | the choice, what counts, what is left out, what is waited for, a period suggested | `edge/words` |
| `ReconcileDimension`, `Reconciled` | `standing`; and `related` (`ReadingsRelated`): one figure, with the earlier or that it can't be told; two; or undetermined | `slice/contradiction`, `ui/subjects` |
| `AmountCheck`, `AmountCheckUndetermined`, `contractChecks`, `flowChecks` | the same for the sums of a check, with the facts they counted | `ui/subjects`, `edge/words` |
| `ConditionAsked`, `detectorResults` | a figure counts once; what would wait is undetermined | `ui/subjects` |

**Beyond the drawing's list of new items:** `StatesAnswered`, `SumChosenAsked`, `ChoiceUnknown`, `ReadingsRelated`, `FactListed` and `MayBeOne`; and `stateStanding` with `StandingSaid`, since a fact written from a table's row can't be recorded anew while it stands (`t9qem8`), and withdrawing any other loses its place in trails, attributions and figures. `sayWhetherSame` takes two facts or more: twelve payments of one year read from twelve documents would else ask 66 reasons, and Bob was told that a member says it once.

## Owed by others

- `slice/contradiction`, at the landing: `factOf` and `factsListed` stay; `reconcile` and `ReconcileDimension` from `substrate/money-sums`. An op needs no handle, so its start takes none. `same_payment` asks `statesOf`, as `slice-contradiction.ts` and [`w9-contradiction-contracts.md`](w9-contradiction-contracts.md) have it: of two facts, two states with places tell the later, `others` that they are two. `not_stated` and `not_read` of an amount are `why` of `FactStanding`; `row_says_other` is `not_read` there. A standing whose passage the call may not see is answered as if it hadn't been said.
- `ui/subjects`: `contractChecks`, `reconcile`, `AmountCheck` and `Reconciled` from `substrate/money-sums`, at `claude/fg-money-name`. Then, so that it compiles at the landing: `standing` in `recordFact`, `chosen` in `contractChecks`, `related` of `Reconciled`. The screens themselves are `claude/fg-money-shown`.
- `ui/find`: `standing` in `recordFact` (`src/recording.ts`), at the landing.
- `edge/words`: the codes and lists of sums, checks and detectors under a heading of their own; the new words, under "Owes".
- `app/plane`: `startMoneySums` after `startMoney`, given the same reader of the team's fiscal year, and `whole`, which its `common` holds already; `MONEY_SUMS_PACKAGE` and `MONEY_SUMS_READINGS` in `src/own.ts`; `contractMoneyReader`, `registerPositionReader` and `parametersResting` from there, with the package among `WithholdingStart.resting`.
- `slice/understanding` (paper `slice-understanding.ts`): `readNoticed` calls `detectorNoticedBy` of `substrate/money-sums`, so its start takes `MoneySums` beside `Money`.
- `substrate/contracts`, with `claude/fg-money-worlds`: `ContractMoneyReader`'s two reads take the choice, and `contractValue` and `debtService` with them. Contracts stands beneath, so it declares the choice itself in the shape of `SumChosen`, from `found/calc`'s types; the compiler holds the two together where `contractMoneyReader` is typed. `MoneySide` then tells what is left out, and a refused one what it waits for. Until then a side that waits is refused by name, with its facts.
- `substrate/datasets`, with `claude/fg-money-worlds`; the landing needs nothing of it, since the new fields may be left out. Its binding resolver gives the table's `standing` as the call may see it (its own rule already answers a caller the last one they may see), whichever document says it: `not_stated` where a member said that the source says nothing; left out where nobody said anything, or the source says it row by row (`by_row`), since "the source says nothing" would be untrue. A cell of the role `standing` goes in `BoundRow`, an empty one as an empty text, one held undetermined in the words read there, so that it is `row_says_other` and never the table's standing; `SourceDate` as `dated`, with `passage`.
- `substrate/analysis` (`claude/fg-analysis`): asks `statesOf` for the facts it cites, their `unsaid` among them, and `statesCounted`. It lists neither again.
- `slice/export`: a fact's standing with its words in what it renders (`src/render-money.ts`), at its next job.
- `slice/registers`, when its rows are read into facts: two rows joined by an amendment are of one document, and each counts until a member says that they are one figure. Whether the row's own statement links them is that job's to say.
- `slice/determinations`, `success-records`, `projects`, `case-checks` (papers), `substrate/obligations`, `organisations`, `interest-checks`, `patterns`: nothing. `PositionReader` and `ContributeReader` stay types of `money`.
- **The plan of the splits, for the coordinator:** `splits/README.md`, the row of money: `money` 85 (88 bound, two checkers), `money-sums` 42 (43 bound), measured on the contracts. `splits/money.md`, at its head: "The contracts are in `contracts/`; what stands otherwise than below is in [`fg-money-contracts.md`](../port/owed/fg-money-contracts.md)."

## Owes

**`claude/fg-money-name`** (one part): the package `substrate/money-sums` with its manifest, its start and handle.
- For this one merge money still holds the code and the tables, and the new package passes its items on, as `main` has them, with nothing of the rule. `MoneyStart` stays as it is, since money still runs the detectors.
- `slice/contradiction`, `ui/subjects`, `app/plane` take the items from there. An op's name is held once, so it is declared once, by money until the landing.

**`claude/fg-money`** (two parts: a fact's standing in every act, read, name and search, with `src/record.ts`, `judge.ts`, `reads.ts`, `find.ts`, `proposals.ts`; and what was said of facts, the order of states and the functions of "for the package that takes facts together", with `src/resting.ts`):
- New table: what members said, its facts as rows of their own, so that they are found by a fact; exported, and stated in `MONEY_READINGS`. Another: what members said of a fact's standing, exported too. New columns on the fact: standing, why, words, passage; a fact from a table whose row says nothing keeps none, and asks the binding at each read.
- A standing's passage is judged as the source's is, and again as the act writes. One reader answers a fact's standing for a call, for every read, label, search and `statesOf`: what members said, the fact's own, its table's, passing over each whose passage's document the call may not see.
- `factsResting` tells of the facts whose standing a passage of the documents states.
- `alike` is written once and used by `sayWhetherSame`, by which acts still hold, and by `unsaid`. Whether two periods are one is asked of `comparePeriods`.
- `place`: the documents are asked in one call of `statedOrder`, with `dated` where a table's binding gives it. It is no full order, and may run in a ring: `laterThan` gives each pair as it is told; `place` parts the states wherever all of one part are later than all of the other, and no further.
- `unseen` is told for a fact that a hidden act names too; `StatesHeld` shows nothing of such an act.
- `moneyMoved`: the feed's last position, the last act in a set and the last of what was said, and each period held undetermined as it is read now. A body's year is found by its names, and `substrate/entities` answers those to a call alone, so `moneyMoved` takes a function that gives the scheduler's own context. A date of a document moves nothing here, since no detector chooses the latest.
- The detail that new refusals name: `axis`, and `items` of `not_one_figure`; `field` `standing`, `standing_words` and `standing_passage`.
- `src/model-uses.ts`: the assistant is told to give a proposed fact's standing with the source's words, and never `final` where the source doesn't say it.

**`claude/fg-money-sums`** (two parts: sums, reconciling and checks, by `src/sums.ts` and `checks.ts`; the detectors), landing with `claude/fg-money`, `app/plane` and `edge/words`:
- Goes up: `sums`, `checks`, `detectors`, and of `flows` `eventsConcerning` and `eventsRelated`. The tables `check_parameter`, `detector_version`, `detector_switch`, `detector_gate`, `detector_result`, and the two kept for a run as one, never exported: the text of `moneyMoved` it last read, and whether a detector was defined since.
- One function takes the facts of a question to those that count, in the order: another axis differs; the period; the states, by `statesOf` and `statesCounted`; and every sum goes through it, a detector's tables too. A question's facts, and what their adjustments adjust, are asked of `statesOf` in one call. What one state leaves open beside another of its figure is no axis that differs.
- A detector's run sees the whole record, so as its results are read, `statesOf` is asked again in the viewer's sight of the facts each rests on and what they adjust: with `unseen`, the result is withheld.
- The schedule of a debt: a figure whose states fall on different dates makes each of those rows wait.
- `unseen` of any of the reads withholds a check whole; the sums an op answers say nothing of it.
- Closes the eighteen notices and `nzc6x7mf5`. Tests first: one that walks the head's first rule through a sum, a contract's page and a detector; and one that a check resting on an unseen fact, or an unseen state, is withheld.
- `edge/words`, in that landing: `not_one_figure`, `same_standing`, `choice_unknown`; the axes `debt_part`, `balance_class`, `payer`, `payee`, `adjusts`; `not_stated`, `not_read`, `row_says_other`; `standing` as a dimension; the reasons of `WaitsOn`, `LeftOut` and `AmountCheckUndetermined` that are new; the search field `standing`. The standings, `StatesWaitCode`, `StateLeftOutCode` and `LeftOutCode` have theirs with `found/calc`.

**`claude/fg-money-worlds`** (one part for the worlds, one for `substrate/contracts` with `substrate/datasets`): `scheduler` and `contribute` leave the start of 19 worlds. From the landing until then the two fields stand in `MoneyStart` as optional and unread, which the paper leaves out. The seven that call `recordFact` give a standing, which the landing needs already: `null` serves where the case turns on none. Those of `contradiction` and `export` start `money-sums`, and the list in the test of `slice/restore` names it.

**`claude/fg-money-shown`** (one part), `ui/subjects`: a fact's standing in the source's words, in the form that records it too, with "the source doesn't say" told apart from not having looked; the act that states or corrects it; its states, the latest leading, and the act that says one or two, for more than two facts at once; on a contract's checks and beside two readings, what is waited for, all shown and none leading, the choice, a period suggested with its "accept", and what was left out and why.

## For the canon

By the drawing's "Canon"; the discussion session folds it. The keys were divided by script, from which paper cites each.

- New, under `prhh8k`: "`substrate/money-sums`: money facts taken together". Body: "Whether amounts may be added, refusing across axes; two readings reconciled; what was committed and paid on a contract; amount checks and detectors, which raise questions, never verdicts." It implements `spvyjw`, `bkt87w`, `g2kmmr`, `ff7mcn`, `zdtd89`, `1h6fmx`; and of `j09xnc`: `afjdth`, `dk2vmd`, `fg7emm`, `h8fhyy`, `nszpfm`, `rwz6hm`, with `0f45ks` shared.
- `bb0wwv`, body: "Money facts with their axes and standing, members' trails and attributions, and what members said of facts that may state one figure. Budget document kinds come with it." It keeps `p3t6zb`, which holds `47tz5j`, `qgypzy`, `0f45ks` and `5hqfdw`; and in place of `twykxh` whole, its groups `kkxfsh`, `210bak`, `f8dkte`, `2hfscx`, `n8cfrm`, `22pzh2`, `ce59rg`, `kenpqz`, `4868m3`, `31egtw`.
- Cited by both papers: `0f45ks`, `19f91f`, `1h6fmx`, `3xddsj`, `72kdx3`, `8ghvb1`, `8vc2p7`, `9vkpjy`, `dk2vmd`, `gkb9v6`, `hv0erp`, `j69h1r`, `m3nb22`, `tzr9r5`.
- The two readings of item 770 (c), as rules under `j09xnc`: "Two amounts from two documents that nothing tells apart aren't added until a member has said whether they are one payment or two"; and under `btm1tg`: "Where a figure's states differ in amount, a detector notices nothing and counts its subject as undetermined".
- `nj9e72`: no sentence is untrue by a paper. With the landing of `claude/fg-money-sums` these are: "That a money fact has a standing, that the earlier and later states of a figure are linked"; "The code adds amounts only of equal periods"; "Two readings of one amount can be added together". What it says of calculations stays until `claude/fg-analysis`.
- `0vxfpt`, `1a76ee`: nothing here touches them.

## Must act

- `substrate/money` * -> none: the contract on `main` is unchanged; the papers are documents.
