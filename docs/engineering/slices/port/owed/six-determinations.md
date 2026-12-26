# `six-determinations`: the code of `slice/determinations`

Written to its contract, by [`six-determinations-contracts.md`](six-determinations-contracts.md), [`fg-determinations-papers.md`](fg-determinations-papers.md) and [`determinations-build.md`](../../contracts/determinations-build.md), in five parts. How it is built, its tables of states and who answers each fact: the package's `CLAUDE.md`.

## Met

- `slice/determinations`: "In its code: `acceptedWork` answers a promise": `determinationWhole` alone waits, and `HeldShown` of `src/forms.ts` doesn't.
- *Otherwise than the page or the design has it:*
  - *A bundle's document holds its searchable words* (a cause, a row's notes, whom a part reached), where F10 of the design has them in one place alone. A search is given the bundle and no handle (`TeamText` of `slice/find`), so nothing else could be found. The table `words` is still what every read asks, and the document is only ever written from it. *Tradeoff:* an expunging rewrites the document and expunges the bundle's earlier versions.
  - *The litigation hold is asked of the bundle whose words go,* for a part of a harm the part itself: `askHold` of `kernel/store` and `expungeHistory` of `kernel/record` take an answer for the very bundle. The contract's words on `over` say so now.
  - *A cure is no edge.* It would tell who sees the one project of what was done in the other (`m3nb22`). The kind `cures` is registered.
  - *What moved since a look is kept by thing* (`moved`, `src/moves.ts`), which the page has nowhere: the feeds of norms and bindings, the record's moved dates, and `reevaluationChangedAfter`. Else each read of a determination would go through every feed from its last look on. *Tradeoff:* a table that says again what the feeds say; it leaves with no copy, and a read is right without it.
  - *"Changed more than once" counts what a refusal turns on, and no more:* of a norm, relations, overrides and known-through records, which name it; whom it binds, only where the act was found noncompliant; and the dates of the act and of what begins, ends or adopts it. A successor declared, or a portion held, counts for nothing. What the paper calls its force is when it was in force: a provision's own force (`recordForce`) refuses nothing.
  - *`stirred` waits:* that something under a finding moved is told only by `causesOn` in the reader's own call. Where nothing that the call sees stands and something else does, it is told that something is withheld.
  - *An edition deleted falls as one withdrawn* (`edition_withdrawn`), as `e2accy` has it; an edition of which nothing can be read reads `check_unread`.

- `slice/determinations`: `na7x9y2ym`, in `determine`: a norm with no row, or one found either way with no row that shows what was done, is `rows_missing`. `nm3wfs70r`: a finding kept is refused in `reevaluate` only by what would leave the determination undetermined.
- *In judging, where nothing says it:*
  - *A norm that the member can't see to have been out of force, or not to bind, is refused all the same,* by the code alone (`k1g17w`, `fn3v54`). *Tradeoff:* the code tells that something is withheld; made and at once undetermined, it would have told the same, and left the member something they can't settle.
  - *A finding the member can't see stays pinned* when they name what it is to rest on from now, since they were told only that something is withheld. *Tradeoff:* one that fell is settled by a member who sees it.
  - *A question given as evidence has an answer,* the project's own or the team's; any other is `question_unknown`, as the contract has no code of its own for it.
  - *A question a determination asks* is opened about its office, so that passages about that office connect to it.
  - *Too much for one record* (`too_many`) is refused before anything else that is stated, since each piece and finding has to be waited for.
  - *That a row's `requires` lies in the norm's own text isn't judged:* the contract has no code for it (`rq3rct`). *Recommended:* it stays so, and a screen offers the norm's passages; a norm held without its text is quoted from where a member read it.

- `slice/determinations`: `nq9f05t57`: harm reads as come of the act only by the very answer that the member read, while it stands; `nh8xqa8bv`: a cure stands no more once the dates say that its act came first; `nypm2pjmx`, of a part of a harm and of a cure: what the call may not see is `null`, or `withheld`.
- *In harm and cures, where nothing says it:*
  - *A person is harmed by the piece that names them alone:* one named as a body, or beside the words of a class or a fund, is refused as `person_not_named` (`1rd2xv`). *Tradeoff:* whoever means a person's estate or firm registers that.
  - *Harm is said to have happened,* so an end of its period that lies ahead is `day_malformed`. *Tradeoff:* harm that goes on has no last day yet, and is in no total until it has.
  - *A part that takes another's place is recorded on the determination under which that one is read,* and so of a breach which is read there: of one that a later determination finds, `determination_superseded` names that one. *Tradeoff:* harm recorded under the wrong norm is then recorded anew there, and the first is revised to say so.
  - *An answer is that very answer:* the project's own, though on the account that the team concluded on, is another than the team's, as is one taken back and given again. *Tradeoff:* the part reads unproven, and says what moved, until a member revises it.
  - *Where a figure is withheld,* that it may be zero is too, so its cause reads withheld and not unproven, unless the call sees an answer that establishes it.
  - *What was said to show that a part was put right is cited by the part's bundle,* so that the record flags the part where that moves.
  - *Of a part that was replaced nothing stirs:* no look at it could end that.
  - *A cure is linked by the newest determination of its line, live,* and any other is refused as an act on it would be. The order a member stated between the two acts is read before the transaction, since only waiting answers it; the dates are compared again within it.
  - *`undetermined` of `consequencesOf` counts* what reads undetermined, by a member or by a calculation. A figure that can't be read any more is in no count, and says so itself.

- `tools/world-stances` gives `importingOf` beside `reevaluatingOf`, since this package's world needs both; what it started for `slice/import` alone, the standing acts, is out, as `slice/import` takes none since 827. `slice/project-stances`' own copy (`test/workers/reevaluating.ts`) still hands them over, which no longer compiles: that is `claude/w12-project-stances`'.

## Contract changed

- `FindingAsked`: an accepted finding is named with the number of its edition (`edition`), as a leg names it. `acceptedWork` and the reader of accepted findings refuse one without the right number, and nothing in `slice/import` tells the number of an edition by its id.
- `openComparisons` answers `ComparisonShown`, which is new, in place of `ComparisonProposal`: a row against a norm that doesn't bind was promised to read `below_benchmark` there too (`rq3rct`), and the type of a proposal has no such reading.
- `consequencesOf`: a part whose cause is withheld is "not unproven", where the comment had it in neither count: one whose amount is undetermined is counted so all the same (`zxxqde`). The type is as it was.

## Must act

- `slice/determinations` `determinationsExpungedUnderHold` -> none: the comment names what `over` may be; its type is as it was, and nobody reads the feed yet.
- `slice/determinations` `FindingAsked` -> none: `slice/filings` passes it on as it is, and has no code yet; `slice/success-records` doesn't use it.
- `slice/determinations` `openComparisons`, `ComparisonShown` -> none: nobody uses them yet; their words are this unit's, in `edge/words`.
- `slice/determinations` `consequencesOf` -> none: its comment alone; nobody uses it yet.
- `slice/determinations` * -> none: the other items are bound to their code, and promise the same.
