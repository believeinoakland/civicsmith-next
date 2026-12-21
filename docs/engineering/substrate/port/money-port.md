# Port report: `substrate/money` (level 2)

Mode RESHAPE from the old `bio-plane/src/money` and `src/money-checks`. Branch `claude/sub-l2-money`.

## What was done

- `src/declare.ts`, `tables.ts`, `state.ts`, `start.ts`, `handle.ts`: `MONEY_PACKAGE` (14 tables, meaning scope), `MNY`/`MSR`, the closed lists, 27 ops, `MONEY_WORK_KINDS`, the three slots (closed at the first call served); `startMoney` registers `MNY` as a row kind with `kernel/record`, `money_flow` and its read with `kernel/dimension`, `money-detectors` with `kernel/scheduler`.
- `judge.ts`, `record.ts`, `period.ts`, `facts.ts`, `funds.ts`: one write site judging figure (`found/calc`, currency required), axes, period, parties, balance class, buys, concerns, one source, adjusts, inquiry, hypotheses; withdrawal, attestation, rows from a bound table; grades earned at each read.
- `reads.ts`, `sums.ts`, `sets.ts`, `flows.ts`, `checks.ts`, `detectors.ts`, `proposals.ts`: every read and act of the contract; contracts' money reader and debt schedule; the money lane.
- Not brought: ingest markers (G55), the jurisdiction-view cache, listeners (R23), `checkConstant`, `factBySource`, trail rows (R25), set neighbours (R35), promotion projection (R5), scheme codes (`money_codes`, D14), words, ops maps, declared-op tables, the shipped detector.

## Tests

All 173 old tests (`test/m/money`, `test/m/money-checks`) pass on the old code (`node --import ./test/platform-sqlite.mjs --test …`, 173/173); every kept test is among them.

- **Kept, behaviour re-expressed (82):** money record 16, reads 7, rules 9 (R10, R11, R14, R15), sets 5, moneysets 6, connections 3, recorded 2, found 2 (inquiry), refusal-codes 2, t52-w8 2, trail 1 (adjustments beside); checks amounts 10, detectors 6, noticed 6, run 4, sight 1.
- **Assertions changed on purpose (not weakened):** codes replace reasons; a repeat withdrawal is `fact_withdrawn`; a detector with no switch is on (`wj61f9`), not off; a period states its zone; an unknown field is `arguments_malformed`.
- **Dropped (91):** ops maps, declared ops, fixtures, words and sentences, refusal catalogue rows (checks, declared-ops, fixtures x2, ops, refusals x2, refusal-census, hint, notice), ingest markers and the view cache (g55), team zone, `checkConstant`/`factBySource`, trail rows and set neighbours, listeners, budget slices and cursors, the read-contract table (R19), calc's own figure parsing (mm1).
- **Added:** 58 workerd cases (`test/workers/*.cases.ts`, seven files) over a real store, record, ops, registry, scheduler, work, entities, traverse, time, `kernel/instance` (the team's fiscal year set through `setTeamFiscalYear`) and `kernel/authority` (its contribute reader, beside a fake): every contract item and every refusal code the code can reach, sight on every read, the slots with fakes of their exact types. `tools/workers-test` not extended.

## Contract changes (users from `grep` of `packages/*/*/contract.ts` and `src`)

1. `MONEY_WORK_KINDS` added: `startMoney` is given a `WorkHold` already bound, so the composition root must bind the kinds (as time's `TIME_WORK_KIND`). Users: none.
2. `startMoney`'s detail `code` renamed `kernelCode` (item 292). Users: none.
3. `AuthorityHop.attestation` replaced by `cites`: traverse's hop carries the content cited, not the attestation's id. Users: none.
4. Docs: `recordFact` says its rules are kept at its one write site (a row never reaches the record's gate); `BoundRow` names the fields it reads, `payerSpace`/`payeeSpace` among them (user: `substrate/analysis`, which builds rows); `authorityChain` states that traverse's hops carry no direction.

## Notices taken

`nfhdy62jd` (`xsghym`: the team's own fiscal year read first, else the profiles'; `TeamFiscalYearReader` and `AccountingPeriod` already said so) and `nv7w0j0d9` (traverse's `Walked`: no field changed; money's flows are never timeless). Taken with `--take`; to close with `notices-done` on the pull request. `followFlow`'s codes settled: `answer_nonconforming` or a foreign code from a walk over money's own kind alone is a defect of money's read and throws; no contract change.

## Decisions (technical)

1. **Reading grade:** every single reading (typed, reader, OCR, table) is capture C; a typed figure a second member attests is B; a fact on a fact takes its source's. **Parties' grade:** A where the side's identifier is one its entity holds, else the entity's strongest resolution in the fact's document, else the recorder's testimony D. *Tradeoff:* conservative letters, against no provenance read.
2. **Sight:** a fact follows its root document's sight (copied from the fact it rests on); a table fact follows the binding resolver's answer, so none sees it while the resolver is absent. The row resolver answers a held fact for any sight (as time's V5).
3. **Period:** given as `{ period, fiscal }`; a fiscal label is placed under the team's statement when stated, else the profile's year for the body (by label or alias), as an EDTF band in the period's or the jurisdiction's zone. Sums compare spans, so `2026-03` and its days differ.
4. **Empty side:** a sum of no fact is `0` with no currency. **Committed/paid:** award events are found through time's `concerns` kind, change orders through `amends`, one hop either way.
5. **Checks:** `share` is the one parameter (proportion or percent); derivations are `key=value` codes; a check over an unseen fact is withheld. Flow checks read award and signing events placed in the instance.
6. **Detectors:** ids from the label; subjects per fact, set, contract or payee (never a person); none ships (a shipped detector would need a stated threshold, `g5cxf1`); the run stops at 1 s and stays due.
7. **Table rows** are attributed to `machine:substrate-money`; a row's identity is table, binding and row; fund and account roles are not read.

## Questions (none raised; recommendation followed meanwhile)

1. Technical, `5zrebd`/`883tks`: `entityByIdentifier` admits interface and assistant only, so rows written by `substrate/analysis`' consumer (the scheduler's class) never resolve a party. Recommend entities admit the scheduler to it, or offer a synchronous read for packages.
2. Technical, `bh5774`/`qe1kkf`: traverse's hops state no direction, so the chain of authority and committed's change orders also walk the downward relation. Recommend `Hop` carry the relationship's own direction (time's question 4).
3. Technical, `3ztqd4`: rows never pass the record's gate; money keeps its one-home rules at its write site. Recommend the canon say a row kind's owner keeps them in its transaction.
4. For Bob, `08rvry`: two exact figures that differ, all else equal, have no dimension; money names `rounding`. Recommend adding "amount" to the list.
5. Technical, `xsghym`: whether a team's own fiscal year governs every body's facts or only the team's. Money reads it for every body, as the contract says; recommend the canon say so.
6. Technical, `1h6fmx` (l23a Q2): debt facts on no dated event have no schedule row; recommend contracts' `undated` list.
7. Technical, `BoundRow`: analysis's fund and account roles have no place on a side; recommend analysis give `payerFund`/`payeeFund` with their spaces.
