# `six-success-records`: the code of `slice/success-records`

Written to its contract, by [`six-determinations-contracts.md`](six-determinations-contracts.md) and [`determinations-build.md`](../../contracts/determinations-build.md), in two parts. How it is built, its tables of states and who answers each fact: the package's `CLAUDE.md` and the head of `src/state.ts`.

## Met

- `slice/success-records`: `na7x9y2ym`, in `carryOutcome` and `holds`: a success shown by the team's own acts alone is no outcome. `nxkdzv5js`: a harm or a cure is carried, and holds, only while the breach is found.
- *Where nothing says it:*
  - *Of a question, only what supports it shows anything:* a leg that cuts against it doesn't, nor a hunch, nor one on a thing out of use, taken back, gone, or no longer accepted. *Tradeoff:* evidence against the claim, though another's, never counts as evidence for it.
  - *A leg on the team's own published finding is judged by that question's answer as it stands now,* since the edition doesn't tell what its version rested on at once. Where that question has no answer now, it can't be told (`own_acts_unreadable`). *Tradeoff:* a finding published and since reopened shows no cause until it is answered again.
  - *Another team's finding is never the team's own act,* though it may rest on something the team sent: what it rests on isn't in this record.
  - *A calculation, a rule or an occurrence is asked about by its own id,* and not by what it was made from. *Tradeoff:* a figure worked out from the team's own letter would count as evidence beside it; the grade of the figure says what it is made of.
  - *A piece that was taken back, or is held no more, shows nothing.*
  - *A question given as evidence has an answer,* the project's own or the team's, as in `slice/determinations`; any other is `question_unknown`.
  - *That a success was replaced sets the record's flag on what cites it* (`source_status`), so it reaches an action; and the flag on the one replaced is settled by that act.
  - *An outcome carried on an earlier statement,* where the part was since said to be put right anew, holds no more, and the new statement may be carried beside it. *Tradeoff:* the earlier waits until somebody withdraws it, and is shown as one that doesn't hold.
  - *An outcome of a breach that rests on a held finding may be carried,* while that determination stands: `outcomeStands` tells nothing of it, so this is asked of the determination itself, and only for a member, never for a case.
  - *What shows a cure* is what shows the later act that is one, since a cure has no evidence of its own.
  - *A published case whose project the call can't read has nothing waiting,* where a case unknown is refused: the case is public, and that something waits for it isn't.
  - *Which field a refusal is about is told as a code:* `says`, `sequence`, `cause`, `why`, `label`, `on`, `shown_by`, `figures`, `reason`.
- `slice/success-records`: `nvw7c5mk3`: what rests on a held finding, and an outcome of it, waits and is told only once its case is known to be published; `outcomesPublished` is told after the commit, again without harm, and of one withdrawn meanwhile too. `njqy49t7d`: the class of each table, and `SUCCESS_RECORDS_READINGS`. `nep6pe2ba`: a success's focus is its project.
- *What a case is given, where nothing says it:*
  - *A determination is of the case* where it rests on a finding at the version the case states, or on an earlier edition of the case. One on another version of the question, which another case published, is left to that case: `determination_unsupported` of `slice/case-judging` would refuse it here. `movedAfter` can't tell the two apart, so a move of such a one is told too. *Tradeoff:* a held case may be checked again for nothing.
  - *The act is named by the kind of its event,* as "A vote", since the record gives an event no name; the office, the day, those who acted and what was done stand beside it.
  - *What a norm asked and what was done* are the words of the passages compared, in quotes, where the case carries their document; of any other passage it is said that this case doesn't carry it (`vby91z`). A row's note, a member's thinking, is never stated. *Tradeoff:* the publisher who wants a reader to see the words cites the passage in a finding; a passage of a document carried, but quoted by no leg, is refused by the case's own check until one does.
  - *A calculation's result is read where the case states the calculation,* and isn't said again. *Tradeoff:* the sentence names no figure.
  - *A cause that nothing the case carries shows* reads "not established", as an expunged one does (`nh6ewp`).
  - *A determination or an outcome of which something is withheld from the preparer* isn't stated in part: it is left out, and `unseen` says that something is.
  - *An outcome that no case could state* is told as ended, or not at all to whom it is out of sight, and never as `unseen`, so that nobody has to be found to see it.
  - *When another team's edition was published* reads as not known (`publishedOn`): nothing that comes with one says it.
  - *Whoever can't read the project* is answered as where it can't be told (`null`).
- `app/plane` starts it after `slice/determinations`, with its package, readings, rebuild and team texts; `edge/words` has its words.

## Contract changed

- `SuccessRecordsStart`: `importing`, for the claim, publisher and stake of another team's finding that a determination rests on; and `editionAddress`, for where an edition of the team's is read. `DeterminedOn` of `slice/case-document` asks for both, and nothing given at startup told either.
- `OutcomeCarried`: `withheld`, as the head's rule "what is withheld" promises of every record (`98qhc1`): what shows an outcome was left out in silence.

## Owed by others

- `slice/determinations`: a flaw raised on `determinationsOnFindings`: nothing there tells that a live determination reads otherwise than it did, as after its act was placed at another day, so `movedAfter` can't tell a case of it (`4v8k5m`). With a mark beside each standing, `src/moved.ts` takes it in one line.

## Owes

- `app/plane`: `determinationsForCases` to `registerDeterminations` once `slice/case-checks` has its code, and `registerOwnActs` once `slice/action-keeping` has: whichever lands second fills the slot. Until the second, no success states a cause or is carried into a case.
- `app/plane`: a source of `registerRemovedUnderHold` from `successesExpungedUnderHold`, with `over`, once `slice/litigation-holds` has its code.
- `slice/restore`'s test starts nothing for this package, which rebuilds no table, as with `slice/determinations`.
- No test here states a determination on another team's finding: the world of tests it rests on brings none in, as with `slice/determinations`.

## Must act

- `slice/success-records` `SuccessRecordsStart`, `OutcomeCarried` -> none: `app/plane` alone starts it, in this pull request, and nobody else reads what waits.
- `slice/success-records` * -> none: its items are bound to their code, and promise the same.
