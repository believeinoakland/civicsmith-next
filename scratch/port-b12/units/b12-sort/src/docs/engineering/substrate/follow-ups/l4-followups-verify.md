# Level 4 follow-ups: blind verification of `substrate/time`'s `eventsConcerning` and organisations' party reader

Verified: commit d5c223c on `claude/sub-l4-followups` (the change since the level 3 organisations merge), against the canon entries the two items cite (p80hn5, vehp3e, p0bxjx, kf1hnz, d5zbg0, txex87), the time and organisations contracts, `substrate/contracts`' `PartyReader`, and the standards groups 8d8r8x, t0er24, sb2bzx and emxdxn.

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-time` passes (41 tasks); `pnpm exec biome check packages/substrate/time packages/substrate/organisations` is clean.

Probes were run as extra cases in a copy of the worktree (`/tmp/claude-0/s/637556212764/scratchpad/l4-followups/packages/substrate/organisations/test/workers/probe.cases.ts`); no file in the worktree was changed except this report.

## Findings

### V1 (defect): a concern stated only by a document the caller may not see is answered, and makes the party reader answer true

- Where: `packages/substrate/time/src/event-reads.ts:187-188` (the filter keeps an event when `event.concerns.includes(held)`); the promise is at `packages/substrate/time/contract.ts:928-930`. It carries through to `packages/substrate/organisations/src/handle.ts:112-117`.
- What is wrong: the contract promises that an event the call "sees only through attestations that do not name the entity, is not answered". An event's concerns are not tied to any attestation: the concern rows are held with the event at `holdEvent`, and `eventView` shows them to anyone who can see any one of the event's attestations. So if a signing is held from a restricted document with `concerns: [contract]` and later attested by a public document, a caller who sees only the public attestation still gets the signing answered as concerning the contract. If the public attestation also states a signatory, `partyReader` answers `true` for that caller. The only link between the signing and the contract is a fact from a document that caller may not see.
- Evidence: probe P1. Ann holds a signing from a dated fact of a document restricted to project A, with `concerns: [contract]`. She then attests it with a public document's dated fact and adds Paving Co as `signatory` on that public attestation. Bo's results: `eventsConcerning(time, bo, contract, null, 10)` answered 1 event, with `concerns = ["ENT-2026-0001"]`, and `partyReader(organisations)(bo, contract)` answered `{ ok: true, value: true }`.
- Source it breaks: canon p80hn5 (a fact from a public document follows that document's visibility; the concern came from the hidden document), and the promise of `eventsConcerning` itself at contract.ts:929-930. The root, concerns held uncited in `eventView` (`packages/substrate/time/src/events.ts:410-412`), was already there before this change. The new read and the party reader are what turn it into a disclosure of a contract's parties.

### V2 (gap): no party-reader case where the signing is visible but its signatory is stated only by a hidden document

- Where: `packages/substrate/organisations/test/workers/start.cases.ts:208-228`.
- What is wrong: the case for a hidden signatory hides the whole event (its only attestation is restricted), so Bo never sees the signing at all. Nothing proves, at the party reader, the case the task names: a signing Bo can see, whose signatory participant cites an attestation from a document he may not see, must not be read as a party. The current behaviour is correct (probe P2: Ann gets `true`, Bo gets `false`), but no case of the package proves it. The only coverage is time's own case at `packages/substrate/time/test/workers/concerning.cases.ts:61`, which tests a participant entity rather than a signatory of a contract read through `partyReader`.
- Source: sb2bzx 2nzkzj (a test proves the promise its package's contract makes); organisations' contract.ts:339-343 ("as the call's sight allows").

### V3 (gap): `eventsConcerning`'s sight case does not cover a concern stated only by a hidden document

- Where: `packages/substrate/time/test/workers/concerning.cases.ts:61-88`.
- What is wrong: the sight case covers two things: an event attested only by a hidden document (`unseen`), and a participant stated only by a hidden attestation on an event that is otherwise visible. It does not cover an event that is visible through a public attestation and linked to the entity only by a concern from the hidden document. That is the case that fails (V1). A case for it would have failed against the current code.
- Source: sb2bzx 2nzkzj; time's contract.ts:928-930.

### V4 (gap): branches of the party reader that no case reaches

- Where: `packages/substrate/organisations/src/handle.ts:115` and `:118`.
- What is wrong: no case covers:
  - a signing where the contract itself is named as `signatory` (the `part.entity !== contract` exclusion);
  - a read cut at 500 signings where one of the first 500 names a signatory, which must answer `true`, not `signatories_unread`.

  The cut case at start.cases.ts:231-239 holds 501 signings and none of them names a signatory, so it proves only the `signatories_unread` path.
- Source: sb2bzx 2nzkzj; organisations' contract.ts:339-343 (true where "a signing event concerning it names a signatory"; `signatories_unread` only where "none read names a signatory").

### V5 (gap): the read does all its work before it applies the bound, synchronously

- Where: `packages/substrate/time/src/event-reads.ts:156-168` and `:187-190`.
- What is wrong: `concerningIds` reads every participant and concern row of the entity with no limit. `viewsOf` then builds a full view of each event (about eight statements each, with `deriveWhen` run twice) before sorting and taking the first `limit`. The answer is bounded, but the work is not. Called with `kinds = null` on a hub entity (a council with thousands of meetings), one synchronous call does thousands of reads inside a single Workers request. The party reader filters to `signing` before building views, so it is not much exposed. `eventsFor` (event-reads.ts:132-136) has the same shape and predates this change.
- Source: the task's "bounded, stating a cut"; time's contract.ts:927 ("a limit (at most 500)"), which a caller reads as a bound on the read itself.

### V6 (standard): the doc comment lists the refusals in prose

- Where: `packages/substrate/time/contract.ts:930-931` ("Or refuses: a malformed limit or kinds, an entity the call may not see, a kind not of the list").
- What is wrong: the item's doc comment lists its refusal codes, which its type already lists. No other item in time's contract does this; the others say "or refuses" or "Or refuses as `eventOf` does". The phrase "an entity the call may not see" is also inexact: `entity_unknown` here means that entities does not hold the id (entities apply no sight to an entity), and the case at concerning.cases.ts:119-120 shows that a number given as the entity is answered `entity_unknown`.
- Source: t0er24 xh1y8s (refusal codes are listed once, in the type; the item's doc comment does not list them).

### V7 (standard): `signatories_unread` is a code the contract never declares, and the read's bound is copied by hand from time's contract

- Where:
  - `packages/substrate/organisations/src/handle.ts:98`, where `SIGNATORIES_UNREAD` is cast to `ForeignCode`;
  - `:113`, where `signings.code as ForeignCode` is cast;
  - `:101`, where `SIGNINGS_READ = 500` restates time's bound.
- What is wrong:
  - `signatories_unread` appears only in the prose of organisations' contract.ts:342. No declared type holds it, so the edge's map of words cannot be typed over it. This predates the change, which keeps it.
  - The limit of 500 copies time's contract by hand. If time lowers its bound, the party reader starts passing on `arguments_malformed` as if it were a refusal of the read.
- Source: emxdxn 19f91f (words bound at the edge through a map typed over every code a contract declares); 8d8r8x rzqj80 (use another package only through items of its contract; no hand-made copies or casts around them).

## Checked and found sound

- The read's kinds and limit validation; that an empty list of kinds answers none.
- An absorbed event is answered once, as the event it was merged into.
- The order is by when, with undated events last; the cut is stated, and hidden events are never counted toward it.
- Participants are filtered to the attestations the call sees (vehp3e).
- The party reader answers `false` where nothing is recorded (p0bxjx), and the case for it would fail without the change.
- Workers safety: the read is synchronous, holds no module state and makes no promise; the clock is not read.
- No old ids, TODOs, old comments or foreign SQL were brought across. The only other place that mentions the party reader's promise is `substrate/contracts`' `PartyReader` (contracts/contract.ts:413-421), which already names signing events.
