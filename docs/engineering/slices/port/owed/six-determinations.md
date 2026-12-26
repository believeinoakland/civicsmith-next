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

- `tools/world-stances` gives `importingOf` beside `reevaluatingOf`, since this package's world needs both; what it started for `slice/import` alone, the standing acts, is out, as `slice/import` takes none since 827. `slice/project-stances`' own copy (`test/workers/reevaluating.ts`) still hands them over, which no longer compiles: that is `claude/w12-project-stances`'.

## Contract changed

- `FindingAsked`: an accepted finding is named with the number of its edition (`edition`), as a leg names it. `acceptedWork` and the reader of accepted findings refuse one without the right number, and nothing in `slice/import` tells the number of an edition by its id.

## Must act

- `slice/determinations` `determinationsExpungedUnderHold` -> none: the comment names what `over` may be; its type is as it was, and nobody reads the feed yet.
- `slice/determinations` `FindingAsked` -> none: `slice/filings` passes it on as it is, and has no code yet; `slice/success-records` doesn't use it.
- `slice/determinations` * -> none: the other items are bound to their code, and promise the same.
