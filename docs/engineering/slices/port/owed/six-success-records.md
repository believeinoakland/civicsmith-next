# `six-success-records`: the code of `slice/success-records`

Written to its contract, by [`six-determinations-contracts.md`](six-determinations-contracts.md) and [`determinations-build.md`](../../contracts/determinations-build.md), in two parts. How it is built, its tables of states and who answers each fact: the package's `CLAUDE.md` and the head of `src/state.ts`.

## Met

- `slice/success-records`: `na7x9y2ym`, in `carryOutcome` and `holds`: a success shown by the team's own acts alone is no outcome. `nxkdzv5js`: a harm or a cure is carried, and holds, only while the breach is found.
- *Where nothing says it:*
  - *Of a question, only what supports it shows anything:* a leg that cuts against it doesn't, nor a hunch, nor one on a thing out of use, taken back, gone, or no longer accepted. *Tradeoff:* evidence against the claim, though another's, never counts as evidence for it.
  - *A leg on the team's own published finding is judged by that question's answer as it stands now,* since the edition doesn't tell what its version rested on at once. Where that question has no answer now, it can't be told (`own_acts_unreadable`). *Tradeoff:* a finding published and since reopened shows no cause until it is answered again.
  - *Another team's finding is never the team's own act,* though it may rest on something the team sent: what it rests on isn't in this record.
  - *A calculation shows what the documents behind its inputs show* (`gradeFactsOf` of `substrate/analysis`), so one worked out from the team's own letters alone shows no cause (`6zes3v`). Where those are not all of them (an input is somebody's word, in no document) and every one told is the team's own, it can't be told (`own_acts_unreadable`). A rule and an occurrence are asked about by their own ids: neither is an act of the team's.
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
  - *A determination is of the case* where it rests on a finding at the version the case states, or on an earlier edition of the case. One on another version of the question, which another case published, is left to that case: `determination_unsupported` of `slice/case-judging` would refuse it here. `movedAfter` isn't told which version a case states, so it tells a move of such a one too, as the slot allows: what is given "may have changed" (`SlotMoved`). *Tradeoff:* a held case may have to be checked again for nothing.
  - *The act is named by the kind of its event,* as "A vote", since the record gives an event no name; the office, the day, those who acted and what was done stand beside it.
  - *What a norm asked and what was done* are said to stand in the material shown, or in material the case doesn't carry, and no words of a document are said. A quotation here would publish words that no finding relies on (`z2ae71`, `vby91z`), or that a copy covers, as an address; and one that no leg quotes, or that says "violated" of a benchmark, would stop the case with nobody able to change it. What the slot is told (`StatedInCase`) tells of a piece only where its document stands in the case. *Tradeoff:* a reader sees the words where a finding of the case quotes them, or in the material itself.
  - *A calculation's result is read where the case states the calculation,* and isn't said again. *Tradeoff:* the sentence names no figure.
  - *A cause that nothing the case carries shows* reads "not established", as an expunged one does (`nh6ewp`).
  - *A determination or an outcome of which something is withheld from the preparer* isn't stated in part: it is left out, and `unseen` says that something is.
  - *An outcome that no case could state* is told as ended, or not at all to whom it is out of sight, and never as `unseen`, so that nobody has to be found to see it.
  - *When another team's edition was published* reads as not known (`publishedOn`): nothing that comes with one says it.
  - *Whoever can't read the project* is answered as where it can't be told (`null`).
  - *Where whose acts they are can't be told,* or what a question rests on, both `read` and `movedAfter` answer `null`: the outcome is not told as ended, nor as moved, which would void a held case for good (`8ghvb1`, `4v8k5m`).
- `app/plane` starts it after `slice/determinations`, with its package, readings, rebuild and team texts; `edge/words` has its words.

## Contract changed

- `SuccessRecordsStart`: `importing`, for the claim, publisher and stake of another team's finding that a determination rests on; and `editionAddress`, for where an edition of the team's is read. `DeterminedOn` of `slice/case-document` asks for both, and nothing given at startup told either.
- `SuccessRecordsStart`: `analysis`, for the documents behind a calculation that a question rests on (`6zes3v`).
- `OutcomeCarried`: `withheld`, as the head's rule "what is withheld" promises of every record (`98qhc1`): what shows an outcome was left out in silence.

## Owed by others

- `slice/determinations`: the flaw `nscep1k0p` on `determinationsOnFindings`: nothing there tells that a live determination reads otherwise than it did, as after its act was placed at another day. **Until it is mended `movedAfter` breaks its promise there (`4v8k5m`),** so it is mended before `registerDeterminations` is filled: no held case asks this before then. The mark it recommends has to cover all that a case states of a determination: the act's kind, day, office and actors, by their labels; each norm's citation, and whether and why it was in force and binds; and the words of the open questions. `src/moved.ts` then takes it in one line.
- `slice/case-judging`: the flaw `


nry9681wc` on `DocumentCheck`: `benchmark_called_violation` judges a determination's words with their quotations in, as a member's cause that quotes "violated". Nothing here waits for it.

## Owes

- `app/plane`: `determinationsForCases` to `registerDeterminations` once `slice/case-checks` has its code, and `registerOwnActs` once `slice/action-keeping` has: whichever lands second fills the slot. Until the second, no success states a cause or is carried into a case.
- `app/plane`: a source of `registerRemovedUnderHold` from `successesExpungedUnderHold`, with `over`, once `slice/litigation-holds` has its code.
- `slice/restore`'s test starts nothing for this package, which rebuilds no table, as with `slice/determinations`.
- No test here states a determination on another team's finding: the world of tests it rests on brings none in, as with `slice/determinations`.

## Must act

- `slice/success-records` `SuccessRecordsStart`, `OutcomeCarried` -> none: `app/plane` alone starts it, in this pull request, and nobody else reads what waits.
- `slice/success-records` * -> none: its items are bound to their code, and promise the same.
