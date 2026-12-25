# `w3-time-acts`: what a member finds in a document themselves, and the letter a later reading earns

## Met

- `substrate/time`: `askForDate` and `holdEventFound` of [`substrate-time.ts`](../../splits/contracts/substrate-time.ts), word for word, with `DrawnFor`'s third kind and the migration of `drawn_for`, tested against the shape before. The words of both acts are in `edge/words`.
- `substrate/time`: the types of what its acts take: `DateGiven`, `DateReadGiven`, `DatedFactGiven`, `AttestationGiven`, `SourceRowGiven`. They only name it: no act takes or refuses anything else for them.
- `substrate/time`: the flaw `n6kdt9e6v`: a dated fact of undetermined grade takes the letter `recordDatedFacts` is then given, with how it was read, and so does every attestation resting on it. A new table `earned_grade` holds it, since `dated_fact` is append-only; time now keeps 15 tables, not the 14 of `w3-time-contracts.md`. The flaw `n800w5111` was mended by `w3-time-reads`; `askForDate` and `holdEventFound` leave the mark of a stale date too.
- `substrate/time`: found on the way and mended: `recordDatedFacts` held a date though its document or its request had gone while the passages were being read; both are asked again before it writes.
- `substrate/time`: its contract is now the paper's, item by item, but for what ends as calendar's code leaves, below.
- `substrate/time`: every act that draws, finds or proposes a date, and the passage an attestation cites, take a captured document alone: a bundle whose live version states its captured original. A passage of a finding, or of an event, is refused `passage_unknown` (the flaw `n7w8yvbcx`; an event attested by a passage of itself could never be read again).
- The test worlds of eleven packages now state the captured original of the documents they make, as `intake/capture` always does: `substrate` analysis, judgments, law, money, norms, obligations, organisations, policies and standards, `slice/export` and `slice/restore`. No code of theirs changes.

## Owes

For the builder of `substrate/calendar`, who takes these from `packages/substrate/time/contract.ts` with the code: calendar's own sections and slots; `TimeStart.traverse`, and "the handles of entities and traverse"; in `startTime` the consumer `overdue-scan`; in `TIME_READINGS` the progressions' versions, and in `timeRebuild` the sentence on settled stages; `recurrence` and `progression` in `TimeRecordType`, and in `TimePart` `body`, `rule`, `start`, `name` and `stage`; what a member placed, in `eventsResting`; `placed` in `eventKinds`; in `registerHypothesisTest` "a placement", which becomes `substrate/calendar`'s, by `noHypothesisCited`; and in the file's head what is due, expected or late. Each then has the paper's words.

## Must act

- `substrate/time` * -> none: `askForDate`, `holdEventFound` and the types of what acts take are new; a third kind in `DrawnFor` is told only to the member who asked, and no package reads the kinds; the other items' words say more, and what they take, answer and refuse keeps its shape. `recordDatedFacts` and an attestation's passage now refuse what isn't a captured document with `passage_unknown`, which they gave already; `intake/acquisition`, the one package whose code draws dates, gives only documents it captured.
