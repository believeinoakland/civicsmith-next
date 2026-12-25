# w4-interest-checks

`substrate/interest-checks` holds the interest checks, moved up out of `substrate/organisations`, which gives it `linesConcerning`, `peopleWithLines`, `sectorFor` and `linesMark`.

## Met

- `substrate/interest-checks`, from `w4-organisations-contracts.md`: everything under "Owes" that names it, but that no `slice/export` starts it: that package's full copy names no table of the checks, whose readings are held to their tables here. The paper is taken out of `splits/contracts/`.
- `substrate/organisations`, from the same page: `peopleWithLines`, `linesConcerning`, `sectorFor`, `linesMark`; the checks, their tables and `checks.cases.ts` are gone from it. The mark is a table of its own, `lines_mark`, which never leaves.
- `app/plane`, `edge/words`, `slice/restore`, `tools/world`, from the same page: the checks' part.
- Notice `nb4vpjd8x`: the position of `checkResults` is made of the check, its version and the ids cited.

## Owed by others

- `substrate/time`: notice on `mergeEvents`: merging two events that concern one entity keeps one statement of it alone, so who saw only the other's reads it no more. And `Event` names no attestation for what it concerns: with that, `found` of a check's result would be exact after a merge too, and `Joined` in `src/told.ts` of `substrate/interest-checks` could go. Nothing is blocked.
- `substrate/money`: the comment on `factsOfParty` says that it is read by `substrate/organisations`' interest checks; they are `substrate/interest-checks`'. For whoever next changes that contract.
- `slice/understanding`: `UnderstandingStart` gets `readonly checks: InterestChecks`, for `interestChecks`, `checkResults` and `checkNoticedBy`, as `w4-organisations-contracts.md` says. A contract alone.

## Owes

- `substrate/organisations`: `OrganisationsStart.contribute` is asked by nothing now. It goes with the last unit of this family, with the line in each world that starts organisations.

## Must act

- `substrate/organisations` * -> none: nobody but this pull request's packages used what moved, and the other items promise what they did.
- `substrate/interest-checks` * -> none: a new contract; `slice/understanding` takes it with its code, as above.
