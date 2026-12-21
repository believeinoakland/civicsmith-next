# Substrate level 1 follow-ups (§6 item 292): contracts from captured text, holidays due from 1 November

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

## Fixes (from the blind verifier's findings, `l1-followups-verify.md`)

- **V1 fixed.** `1v432c` makes a year's holidays due from 1 November of the year before, and `c6qy4p` lists only facts
  due: an unconfirmed year not yet due is no longer listed even where a count reads it (a disputed one still is). This
  reverses the earlier recommendation under Questions. Test: "a holiday year a count reads is not listed before it is
  due, and stays listed past the turn of the year until confirmed" (2027 read on 1 October 2026; 2028 read on 15
  November 2026).
- **V2 fixed.** For each holiday calendar a live deadline reads, the current local year is listed too, as well as
  the coming year from 1 November. A year that came due on 1 November stays listed after 1 January until it is
  confirmed. The same test covers 31 December 23:59:59 and 1 January 00:00 local time.
- **V4 fixed (doc and test).** With no zone there is no local day, so no year is added, and every unconfirmed year a
  count reads is listed (no confirmation holds without a zone). The `factsDue` doc says so. Test: "with no zone in the
  profiles there is no local day, so only the years a count reads are listed, whatever the date".
- **V3 fixed (doc and test), no change in behaviour.** The instrument stays fixed by the first version (`qy39an`: a
  clause's identity is fixed before obligations adopt it; `76z2ny`: an amendment is a version of the same instrument),
  as it already did for keyed instruments. The `holdTerms` doc says so. Test: "a contract's instrument is fixed by its
  first text: a number cited later by an amendment does not change it". It also shows that another contract entity can
  take the number's key: contracts are identified by their entity (`rv8nb9`), and joining two entities is the
  entities' merge.
- **V5 fixed.** Test: "contracts indexed before the unpublished column read on after it, keyed or with no terms". It
  writes step-1 rows (a keyed contract with version 1, and a contract with no terms), reopens the store under step 2,
  and reads them back through `readContract`. The keyed row still refuses its key to another contract, and the
  contract with no terms then takes an unpublished instrument. `bound()` in the test support takes contracts' tables
  so they can be bound in the earlier shape.
- **V6 fixed.** The test of the 183-day and year-end lapses also cites `1v432c`.

Contract changes (docs only, signatures unchanged): `substrate/time` `factsDue` (V1, V2, V4) and
`substrate/contracts` `holdTerms` (V3). No other package's `contract.ts` uses either. Tests: contracts 52, time 79,
all pass.
