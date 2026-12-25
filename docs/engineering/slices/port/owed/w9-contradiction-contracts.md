# `w9-contradiction-contracts`: the contracts of `slice/contradiction` and `slice/contradiction-acts`, on paper

The papers are [`slice-contradiction.ts`](../../splits/contracts/slice-contradiction.ts) and [`slice-contradiction-acts.ts`](../../splits/contracts/slice-contradiction-acts.ts), made from the contract of `slice/contradiction` as `main` had it at `e0ffd3c28`, and changed since for Bob's rule on figures (item 714), as [`fg-contradiction-papers.md`](fg-contradiction-papers.md) says. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-contradiction.ts` | 87,050 | 89,416, at most 89,849 |
| `slice-contradiction-acts.ts` | 57,786 | 60,393, at most 60,552 |

**Two pieces, as drawn.** The lower one came to 95,531 bytes at first, and to 90,016 bound before the last cuts; the drawing's reserve, the conflicts with an unseen record as a third package, wasn't needed. It would have cost a slot or a second feed inside the removal of what an expunged document left, and a second handle for `ui/document`'s screens. What brought it down: `CandidateState` holds the one table of states, which nothing repeats, and eleven items that no act of the lower package uses stand in the upper. **It has some 150 bytes to spare under 90,000 at the worst:** the rule on figures brought it over, and two items went up and two types are taken from where they are declared already. So whoever adds a promise to it makes that cut first. It has two checkers, and the halves part at the section "the marks on a side" (about 47 and 40 KB). The upper one has one checker.

`main` has the 155 items of the drawing's list, none more and none fewer: 154 exported, and `ActRefused`, private, which stands in the upper alone, where many acts use it. `RegistrationRefused` stands in both papers, since each start has it. `OwnMatterReader` and `DemandKindReader` are declared in neither, but imported from `kernel/authority` and `slice/inquiry`. Every other item stands in exactly one, shown by script. 122 read as they did but for how a constant is declared and where lines break; 33 are changed, as said under "Met"; since then the rule on figures changed ten of the lower's and six of the upper's, and some more of the lower's lost words said twice, as its own page lists. Thirteen stand elsewhere than the drawing has them:

- Up, since only the acts there refuse or use them: `RespectUnknown`, `CandidateClosed`, `CandidateTakenUp`, `SideNotHeld`, `NotStanding`, `RecommendationUnknown`, `PAIRING_KEYS`, `EvidenceAsked`, `RESPECTS`; `contradictionOf`, which answers of a question opened there; and `CONTRADICTION_REBUILD`, since the tables that are made again are the upper's. No code outside the package uses one, but `app/plane` for the last, and a test of `ui/document` for `RESPECTS`.
- Down, and passed on by the upper, so that its users find them where they were: `JudgedNoConflict`, which the lower answers of two sides (`PairStanding`), and `QuoteAbsent`, which `raiseCandidate` refuses, since the lower keeps a quotation as its place in the side.

`CONTRADICTION_ITEMS` is the one item divided: the four kinds for leads and duties go up with their doors; the kind for a conflict with an unseen record is `UNSEEN_ITEMS` below, where `askToResolve` and all that it tells are. The papers were type-checked together with those of waves 4 to 8, and with the contracts of `slice/case-preparation`, `determinations`, `understanding` and `assistant` and the source of `ui/document` on `main`. They were again for the rule on figures, with `found/calc` as `claude/fg-calc` has it. What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the unit that writes the code to make true. The notices are closed by its pull request, not by this one.

- **The rule on figures** (item 714; the notices `n0fcppb25`, `nc85fdcgd` and `nqn2wz9ev` on the lower, `n0e5zrm71` and `n7vyqv7ex` on the upper), in the words of the papers:
  - `standing` is a respect for any two sides but projects' conclusions, and what the record holds of it on each side is a fact (`RespectFact`), shown to the member. A leg shows it, the side's own among them.
  - `SideShown.standing` says it with the source's own words. It is asked for at each showing and kept nowhere. `JudgedSide.standing` tells whoever judges.
  - `superseded` is no kind of error any more. A side that is wrong but neither misquoted nor misread is concluded with `error` as `null`.
  - Two states of one figure are no pair, and are counted (`KeyReport.toldApart`). Which two amounts for one payment are one is said once, in the table at `CandidateState`.
- **What the upper piece is given,** by one hold, `CandidatesHold`, which the start of `slice/contradiction` answers beside its handle and the root gives to `slice/contradiction-acts` alone. No other package can raise a candidate or keep an act.
  - Writing, each in the caller's open transaction, waiting for nothing, told in the feed in the same commit: `raiseCandidate`, `keepAct`, `takenUpAs`, `holdRecommendation` (in no feed, since it is no act).
  - Reading: `candidateToActOn`, by a candidate, a question or a recommendation; `candidatesToTell`, the same page by page, for items and counts; `recommendationsOpen`; `pairsStanding` and `sidesShown`, for pairing. `questionsOnSide`, which the drawing has, is no promise: pairing reads which questions rest on a passage from its own table of legs, so the lower alone needs it, inside.
  - The upper judges whether an act may be made. The lower refuses only what no caller could have known otherwise: no such candidate, a text that can't be held, a side or a quotation that isn't there.
  - **Which act another undoes is never given:** the lower reads it from the rows. It also records by itself the run a candidate came from, which recommendations were open when a difference was said, and that an act opens a candidate to all.
- **One table of how a candidate stands,** the comment of `CandidateState`: what each state is, what brings and ends it, by which act, what is undone, what stands beside a side, which package asks for it. `keepAct` goes by it. A lead too can be `explained`, by its question's conclusion, and what a question concluded only that question ends. Which acts open what a hidden project's run found is said at `CandidateShown`.
- `np4yqcjs2` (`slice/content`'s line in `w7-content-contracts.md`): **an observation expunged,** at `startContradiction`. The consumer of `slice/contradiction` reads `observationsChangedAfter` and removes, in one transaction of its own for each observation, all that it removes for a document; the upper drops what it joined pairs by, from the same feed. Between the expunging and that turn no reader sees any of it: a candidate is answered only where both sides can be seen, and a side that is gone can't. One only withdrawn removes nothing: the side is held no longer, and that is told.
- `n0febwv3y` (`OWED.md`, "`CandidateShown` says whether a member's first act"): `firstActOpens`. The same holds for a recommendation made in a run over a hidden project (`n8r6sp0a0`): taking a respect from it opens its reason to all. `RecommendationShown.takingOpens` says so.
- C2 of `inquiry-build.md`: the question of a candidate whose side was expunged or purged is handed back. **By the upper piece, and not by the lower's consumer:** the hold of `slice/citing` belongs to the one package that opened the question, and that is the upper. So the lower lists such questions (`questionsToHandBack`); the upper hands each back and notes it (`noteHandedBack`) in one transaction. The list is a state and no signal, so a turn that was stopped loses nothing, and it leaves with a team's copy.
  - It is listed in the commit in which the lower hears of the expunging, **not when the candidate is removed:** that may wait as long as any litigation hold stands in the team, and nobody is answered the candidate meanwhile. The rows under the hold stay as they are. One that a purge takes is listed as the candidate is removed. *Tradeoff:* nobody can conclude the question until the next turns of the two consumers, which after a purge, of which nobody tells, may take a day.
  - A question that is itself purged by then is noted all the same.
- `setAsideRecommendation` refuses `text_malformed`: on `main` `kernel/work` refuses a reason that is blank or over 2,000 characters, as `arguments_malformed`, but one on more than one line is kept, which every other act here refuses, and which `keepAct` can't hold.
- `w8-inquiry-contracts.md`, its line on `slice/contradiction`: `concludeCandidate` takes `acknowledged` and `limited`, and refuses `person_unacknowledged`, `hunch_uncleared` and `question_over`; the start of each piece takes `reading`, the lower's `citing` too, for `versionStanding`.
- `OWED.md`, "Read `factsChangedAfter` of `substrate/money`", with `w4-norms-contracts.md`, `w4-norms.md` and the row on a feed of norms and content: both feeds are read. So is `useChangesAfter` of `intake/file-safety`, which tells what no page had noticed: that a document went out of use or came back. **One thing is still looked at daily,** what a purge cleared, since nobody tells of one. The upper looks at nothing daily.
- `w6-acquisition-contracts.md` and `w4-capture-contracts.md`, their lines: `text` and `interpreting` in place of `acquiring`; `withholding`. `reviewing` isn't in the start, since `heldDocument` is an op.
- C3 of `case-preparation-build.md`: **not written.** The feed leaves out a candidate that a run over a hidden project judged and no member has acted on. `conflictsToDisclose` leaves out the same one, so signing refuses no case for it. Once a member's act opens it, that act is told in the feed as any other. A conflict with a hidden project's *side* was never left out. So nothing that `recheck` would refuse is missed, and telling of more would say, against `3b8zze`, that a hidden project's run found something. What the design needs is there: a change told whose bearing needs `conflictsToDisclose`, a promise, reads `undetermined` until that is asked. `contradictionsChangedAfter` says so.
- **A side read in part, or not at all:** `SideShown.readInPart` beside `not_read`; `KeyReport.unread`, how many pairs have such a side; `JudgedSide.inPart`, for whoever judges. A side of which no words can be given is judged by nobody: `pairsToJudge` answers `null` and the pair stays `not_judged`. On `main` it goes to the judge as an empty text (`nvjy63jwf`).
- **What refusals name is told in facts** (`p16-refusal-facts.md`): `side`, `respect`, `leg`, `words`, `field` with `size` and `bound`. `main` gives them as `items`, which take ids alone.
- Item 556 (`j69h1r`, `nftb6qz2c`): each piece's readings say what travels. None is a source's, and none is in the class of a complete copy alone.
- Items 462 and 463: `expungeFromCandidate` asks for the password and is terminal. `contradictionsExpungedUnderHold` tells `over`: the project, where a member removed that project's own words alone; `null` elsewhere, where any hold in the team covers them.

## Owed by others

What the rule on figures needs of the packages beneath is in [`fg-contradiction-papers.md`](fg-contradiction-papers.md), item by item. Every user again, from `main`. None takes a second handle in its source or contract today.

| Package | Source | Tests |
|---|---|---|
| `app/plane` | both starts, the hold from one to the other; below | none |
| `edge/words` | both, by name already; below | none |
| `slice/docket`, then `docket-signing` | nothing: marks, the feed and disclosures stay | its world starts both; its cases take their acts from the upper already |
| `slice/assistant` | nothing: `MeasuredReader` comes from the upper already. Its comment on the reader names `slice/contradiction`: at its next job | nothing |
| `slice/case-preparation`, `determinations`, `understanding` | nothing; `determinations`, at its own job, takes `contradictionOf` from the upper, with its handle | none |
| `ui/document` | `src/settling.ts`, for `standing` and `superseded`: below. 12 acts and `TurnedOut` come from the upper already. After the landing: below | one, for `RESPECTS`, from the upper; with the landing |
| `tools/world` | `contradictionsOf` starts both | |
| `ui/feed`, `tools/template` | nothing: they start by `tools/world` | |

- `app/plane`, at the landing: `startContradiction` answers `contradictions` and `acting`; `startContradictionActs` after it, given `acting`, the opener (`bindQuestionOpener` for `CONTRADICTION_ACTS_PACKAGE`), `CONTRADICTION_WORK` and `CONTRADICTION_ITEMS`; `UNSEEN_ITEMS` bound for `CONTRADICTION_PACKAGE`; `safety`, `text`, `interpreting`, `reading` and `citing` to the lower. In `src/own.ts` the two packages and readings, and one rebuild, the upper's. To packages beneath it gives what it gives today: `contestedReader`, `restingReader`.
- `edge/words`, at the landing: the acts, items and codes of each piece under its own name; what is said of `firstActOpens` (the words are there), `takingOpens`, `readInPart`, `unread` and `inPart`; the codes new in `concludeCandidate`, where they have no words there; `text_malformed` in `setAsideRecommendation`; the facts `side`, `respect`, `leg` and `words`. For the rule on figures: `standing`, as a respect and as a fact; `superseded` goes; and `same_fact`, which says today that one side is more exact, is worded for two states of one figure too. The standings have their words with `found/calc`.
- `ui/document`, after the landing: `screen.contradictions.first-act` above the acts on Two documents in tension while `firstActOpens`, with the weight that `jzwjqt` asks, and before a respect is taken where `takingOpens`; `readInPart` beside a side's words; `acknowledged` and `limited` as a member concludes. And for the rule on figures, with the landing and not after it, since the types of its source change: `standing` among the respects, and beside a side's date with the source's words; `superseded` no more among the errors, and in its place, for a member who means that there is a newer figure or text, how the two differ, with `standing` or `time_or_occasion`. On `main` it can't say `not_read` of a side yet: that comes with the landing of `slice/content` (`w7-content-contracts.md`).
- `slice/docket-signing` and `slice/case-preparation`, each at its own job: `readInPart`, where a disclosure shows a side.
- `slice/citing`, at its next job, in the words of `handBack` alone: "once what the package kept of it is gone" becomes "once nobody is answered what the package kept of it", since a litigation hold may keep the rows.
- `slice/action`, then `slice/litigation-holds`: `over` in `contradictionsExpungedUnderHold`.
- `slice/restore` needs no line: the root registers the one rebuild.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 9: contradiction has two jobs beside its contracts and pieces, one for its users before the code and one for `ui/document` after it; its two pieces land in one pull request. "Contract first": `CandidatesHold` and its items.
  - `splits/README.md`, the row of contradiction: `contradiction` 87 (90 bound, two checkers), `contradiction-acts` 58 (60), measured on the contracts.
  - `splits/contradiction.md`, at its head: "The contracts are in `contracts/`. Thirteen items stand elsewhere than below, and the kind of item for an unseen conflict is the lower's: see [`w9-contradiction-contracts.md`](../port/owed/w9-contradiction-contracts.md). `questionsOnSide` is no promise, but the lower package's own: it asks the record and `basesHeld`, not `restingOn`."

## Owes

For whoever moves the code, by piece. Where a word below names a file, it is of `packages/slice/contradiction/src`.

- `slice/contradiction`:
  - *Stays:* `candidate`, `sight`, `sides`, `shown`, `facts`, `about`, `reading`, `marks`, `disclosing`, `unseen`, `holders`, `expunge`, `handle`, `dimension`, `positions`, `pages`, `write`, and of `recommendations` what reads and writes its two tables. `candidatesOver` and `noConflictOf` (`pairing`), `runOf` and `placeIn` (`judging`) and `ofQuestion` (`questions`) come down.
  - Which questions rest on a side (`restingOn` of `holders`) can't be asked of the op `restingOn` of `slice/question-reading`: that waits and pages, while `tensionsOn`, `contestedReader` and the naming of projects in an open transaction must know at once who holds a side. It asks the record who depends on the document or norm (`dependentsOf`), and `basesHeld` of each such question, under the scheduler's own context, once for a call (`Eyes`). A leg held as a hunch doesn't count, as today. `HELD_LEG` goes up, and `holders` reads it no more. *Tradeoff:* more reading for each side than one table; nothing to keep in step.
  - `keepAct` finds the act that gives way as `replacedIn` and `reopenRun` do today, and calls `openToAll` itself; so do `takenUpAs` and `raise`'s giving way. One table in code for the table of states.
  - Tables: `GONE` takes an observation as it takes a document; `UNDER_HOLD` gains `over`; one new, the questions to be handed back, exported, its bundle the question, filled by `hearGone` from the candidates with a side of what is gone, and by `tidy`. `SIDE.document` holds an observation's id already, so that it is found once it is gone.
  - `firstActOpens` is `hides`, since nobody else is answered such a candidate. `takingOpens` is that of the recommendation.
  - `readInPart` comes from `Content.readInPart` for a passage, and from `PassageText.read` for a rule, whose words are `not_read` where nothing was read there: today it says `no_text`. An amount, a claim and a conclusion are never in part.
  - `SideShown.standing` is read where the date and the kind are (`shown`): of an amount from its money fact, of a passage or a rule by its document. The fact `standing` compares the two values there (`facts`, `respects`), and no `standing` that `reconcile` names is put beside it. `reconcile` and `ReconcileDimension` come from `substrate/money-sums`, whose op is called as money's is today, so neither start takes a handle of it.
  - The hold over a project's own words is `{ form: "bundle", bundle: project }`, where every word named is one project's asking or response; else the whole store.
- `slice/contradiction-acts`:
  - *Goes up:* `pairing`, `judging`, `instructions`, `measured`, `acting`, `deciding`, `questions`, the four kinds of `items`, and the pairing half of `consumer`, with `HELD_*` and `EXPLORED`. That becomes two tables, joined by a number: the question and the respect explored for it, whose bundle is that question; and the question that explored it, whose bundle is that one. So a purge of either takes every row that names it, with no turn of the consumer (`loose` goes for it), and what is left names only what still stands. `declare`, `model-uses` and `limits` are divided by whose op or bound each is. `respectsFor` is worked out from `RESPECTS`.
  - Each act reads what must be waited for first, opens its transaction, asks `candidateToActOn` again there, judges, and writes by the hold. A refusal by the hold undoes the transaction, the question opened in it too. After the commit it arms the scheduler, and answers by `readCandidate`, called.
  - `flagCandidate`, where `raiseCandidate` answers one `already`: a lead that was dismissed is `reopened`, and one that could not be told between two things of the team's is then `said_to_conflict`, as `sayTheyConflict` does today.
  - `takeUpCandidate` gives `openFor` an `of` that counts by `timesTakenUp`; the fact `place` of a refusal by `readyLegs` tells which side it is.
  - `same_payment` forms by the table at `CandidateState`, in the one place that judges a pair (`judge` in `pairing`), after `reconcile` found the two not consistent: none where both facts have a standing and the two differ; none where `statesOf` has them as two, or as one with one of them the later; a pair otherwise, `undetermined` on either side included, and always where the two are a candidate already that the call sees. Those it leaves out so are counted, `toldApart`. It is asked afresh each time, in the call's sight, so what a member says in money needs no feed and no table here.
  - `MACHINE_INSTRUCTIONS`: the judge is told of `standing`, and that one fact in two states by what its sources say is `precision`; and `standing` is a respect that may be recommended. Both digests change; no AI has been measured under the older ones.
  - `sweepAmounts` goes: `factsChangedAfter`, read from its start, tells every fact.
  - Its consumer comes after the lower's, in the next phase.
- *Tests.* Those of pairing, judging, deciding and questions go up; the lower's raise and keep by the hold, since they can't rest on the package above. The worlds of both are their own and started by hand: the starter below rests on both.
- *A starter for the tests' worlds is worth it,* though only two worlds need it, `tools/world` and that of `slice/docket`: without it the landing would change six packages. It is `tools/world-contradiction`, beside `tools/world`, which rests on `slice/contradiction` and starts far more than the docket's world wants. It is given a world's own makers of holds and its handles, starts both pieces, registers `contestedReader` and `restingReader`, and answers `contradictions` and `acts`.

**In what order, and in how many pull requests:** three, `main` whole after each. The family needs what waves 4 to 8 bring: norms' feed, `text` and `interpreting`, `observationsChangedAfter`, `reading`, `citing` and `handBack`.

1. *The users, one job, before the code:* done ([`w9-contradiction-users.md`](w9-contradiction-users.md)).
2. *Both pieces together:* `slice/contradiction`, `slice/contradiction-acts`, `app/plane`, `edge/words`, `ui/document` for its one file on the rule on figures, and the inside of the starter. Six. No other user and no world changes but its own, which starts `substrate/money-sums`. **After** `found/calc` (`FigureStanding`), `substrate/money` and `substrate/money-sums` with their part of the rule; it doesn't wait for `intake/interpretation`. The code is moved, but can't land piece by piece: an op's name is held once in the program, so what the upper provides leaves the lower in the same commit. One branch, the lower written and checked first, then the upper.
3. *`ui/document`,* one job, after it.

## For the canon

- `v08051`, `wt9dw8` and the keys divided between the two: folded (item 645).
- What the rule on figures asks: [`fg-contradiction-papers.md`](fg-contradiction-papers.md).
- `jzwjqt`, `3b8zze`, `2tmbhk`, `d5kpaf`, `5qbxm3`, `m3nb22`, `72kdx3`, `gse9ge` and `j69h1r` hold as they are.

## Must act

- `slice/contradiction` * -> none: no contract on `main` changes; the papers are documents.
