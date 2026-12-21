# Substrate level 1 follow-ups: contracts from captured text, holidays due from 1 November

Harvest map §6 item 292's two follow-ups for `substrate/contracts` and `substrate/time`.

## What was done

- **contracts** (`dfzs9q`): a contract whose body publishes no number is held. Where the citation names a body's
  contracts source that the profiles mark `published: false` and states no number, `holdTerms` holds the text (passages
  by document and extent, as for any document) under `UnpublishedInstrument`, `{ key: "unpublished_at_source",
  contract }`, and no longer refuses `unpublished_at_source`. Amendments, clauses, `clauseAt` and period bounds work
  as for a keyed instrument. Every other reason a key cannot be made stays `instrument_key_unresolved`. The index
  table gains `unpublished` (migration step 2). The key stays `NULL`, so two unpublished contracts never collide.
- **time** (`1v432c`): `factsDue` also lists the coming year's holidays from 1 November, on the profile's local day,
  for each holiday calendar (the same profile, list and offices) that a live deadline is counted on, whatever their
  status. The year-end and 183-day horizons are unchanged and now also cite `1v432c` (`src/local-facts.ts`
  `comingYearDue`, `src/due.ts`).

## Tests

- contracts (50 cases, all pass): 1 dropped (the refusal `unpublished_at_source` on a marked source; its behaviour
  is reversed). 2 changed in place (the profile-mark matrix and the first-matching-source case now expect a held
  instrument whose key reads unpublished, not a refusal; every other assertion is unchanged). 2 added: an unpublished
  contract held with its amendment, clause, `clauseAt` and a period bound citing it; and two unpublished contracts
  plus a keyed one, where `clauseAt` reads only through each contract's own instrument and refuses a published
  contract named as unpublished, an unknown key form, a bare string and `null`.
- time (77 cases, all pass): 1 changed in place (the factsDue listing on 21 December now also expects
  `holidays/2027`; the paging assertion confirms 2027 first, so it still shows `next: null`). 1 added, ported from
  the old `status.test.mjs`: "R3 a holiday year not confirmed by 1 November of the year before is due, from that
  local midnight". It covers the boundary at local midnight, not UTC; confirmation clearing it; a count reaching
  into the coming year before 1 November; and no listing for a year the profiles do not hold.
- Old tests kept: the R3 1 November test and the R3 year-end test pass on the old code
  (`node --test --test-name-pattern=...` on `bio-plane/test/m/local-facts/status.test.mjs`, 2/2). The old code has no
  test for unpublished contracts. Old `factsDue` tests (every unconfirmed fact of the profiles, `paths`, `unknown`)
  were dropped as old process: the canon (`c6qy4p`) lists only facts that live deadlines read.

## Contract changes and their users

1. `substrate/contracts`: `UnpublishedAtSource` is now what the key reads, not a refusal code. It is gone from
   `holdTerms`' codes, and the doc of `holdTerms` says the terms are held. New `UnpublishedInstrument` and
   `ContractInstrument`. `ClauseRef.instrument`, `ContractRecord.terms.instrument` and `holdTerms`' answer widen from
   `InstrumentKey` to `ContractInstrument`. The doc of `InstrumentKeyUnresolved` now excludes the unpublished case.
   Users: `substrate/obligations` (contract.ts: `ObligationSource`'s `clause: ClauseRef`, and the doc of
   `declareObligation` "a clause at its key"; it has no code yet). The coordinator raises the notice.
2. `substrate/time`: the doc of `factsDue` extended (the coming year's holidays from 1 November). Signature
   unchanged. No other package uses it.

## Notices taken

`nqnz81k21` (dfzs9q, implemented), `ngnry1awp` (1v432c, implemented), `naepy0e2g` (w836t9 reworded; the code already
reads the profile's mark on the body's contracts source, item 284; the citation title is unchanged), `nheh82rtg`
(k36rq5's package entry lists the debt instrument; the contract and `CLAUDE.md` already do). To close with
`notices-done` once merged.

## Decisions (technical, canon open)

- **Unpublished instrument shape**: a union member `{ key, contract }`, not a contract field on every `ClauseRef`.
  *Tradeoff:* keyed references are untouched, but an unpublished reference is an object, so users compare
  references by deep equality.
- **Index**: a column `unpublished` added by migration, instead of inferring it from a `NULL` key plus held versions.
  *Tradeoff:* one more column, but `indexed` reads one row.
- **Coming year**: the profile zone's local year of today plus one, for each holiday calendar the live deadlines read.
  A coming-year entry the profiles do not hold is not listed (as `absent` facts never are). A deadline that already
  reads next year's calendar lists it before 1 November too. *Tradeoff:* a calendar no deadline is counted on is
  never prompted.

## Questions

- `1v432c` with `c6qy4p` (technical): does "due from 1 November" add the coming year only for calendars that live
  deadlines read, or every holiday calendar of the profiles? Also, is an entry a deadline already reads listed before
  1 November? Recommendation, followed: calendars that deadlines read, and yes, since a count already rests on it.
