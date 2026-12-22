# U5: `kernel/work` and the substrate's proposal receivers

Section U5 of `docs/engineering/slices/BELOW.md`; survey rows F B5 to B8.

## Done

1. **Several proposals for one request.** `WorkProposalId` is opaque (`proposal-` and 128 random bits). The receiving package draws it with `newProposalId(hold)`; `Acceptance` names it. Money, time, analysis, organisations, obligations, norms and ties key what they hold by it. The request is a plain, nullable column, and nothing is replaced.
2. **A proposal with no request.** `Proposed.request` is a request's id or `null`. It must be stated: a missing one is refused.
3. **The hand-over at registration.** The member's `Route` has `registered(handOver)`, called once by `registerRoute`; `take` no longer carries it. A request kept before a restart is handed over with no new request made. With no assistant's route it still refuses `assistant_absent`.
4. **The draft mark.** `DraftMark` (`draft`, `edited`), `newDraftId`, `parseDraftMark`. `null` states that no machine drafted the text; a mark left out is refused, never read as `null`.

One shape for the seven: work's `parseProposed` and `parseAcceptance` replace seven copies of the same parser.

## Contract changes and their users

- `kernel/work`, added: `WorkProposalId`, `WorkProposalIdMalformed`, `parseWorkProposalId`, `newProposalId`, `ProposalHeld`, `ArgumentsMalformed`, `parseProposed`, `parseAcceptance`, `DraftId`, `DraftMark`, `DraftMarkMalformed`, `newDraftId`, `parseDraftMark`.
- `kernel/work`, changed: `Proposed`, `Acceptance`, `Route`, `HandOver` (doc comment), and `declareWorkKind`, whose receiver must now answer `ProposalHeld`. Users: the seven.
- Money, time, analysis, organisations, obligations: the receiving op answers `{ proposal }`, not `{ held: true }`.
- Money: `MoneySet.proposed` gives each proposal's id, which its acceptance needs.
- Time: `acceptTimeProposal` refuses an unknown or decided proposal `proposal_unknown`; it answered `arguments_malformed`.
- Analysis, obligations: the acceptance no longer lists `work_request_id_malformed`; a malformed id is `arguments_malformed`, as in the other five.
- Norms: `ProposalId` is work's id. `PROPOSAL_ID` (`STDP`) and `request_taken` are gone. Users: obligations (`norm_proposal` sources; no change needed in its code), policies (one test).
- Ties: `Placement.proposal`, the proposal it was held as a hunch under, or `null`.

No other package must change now. `slice/assistant` and the interface's member route will be the first users of `registered` and the draft mark.

## Tests

- `kernel/work`: 42 pass (31 before). None dropped; one reworded to cover both ids; eleven added (envelopes, draft mark, hand-over at registration and after a restart, proposal ids).
- Receivers: all earlier cases kept, now naming proposals. Six cases added or rewritten and one extended (obligations): several proposals of one request, and one of none, each held and taken up apart.
- Dropped assertions, all in norms, all of replacing a proposal by proposing again: the behavior U5 removes. The rewritten case still shows that a second proposer of a request learns nothing of a hidden project's proposal.
- Run: `kernel/work`'s tests twice, while working and when finished; the seven receivers' once. Two assertions failed, in ties and time (test expectations not yet updated); those two case files were corrected and rerun alone, and pass. The policies case file that changed was run alone and passes. Every dependent of `kernel/work` type-checks; biome is clean.
- Old code read after the work, for the proposal tables and the draft mark; no old test was ported, since these envelopes have no counterpart there.

## Notices taken

None open.

## Decisions

- **The receiver draws the id, not the sender.** A sender could otherwise name or probe another's proposal. Tradeoff: a call repeated after a lost answer holds a second, identical proposal; the assistant's route must record what it has sent.
- **Norms drops `STDP`.** A sequential id tells a viewer how many proposals he may not see, and U5 asks for an opaque one. Tradeoff: the old record's form is lost; no canon entry asks for it.
- **Ties holds one placement to a target.** A second proposal of the same target is answered with the one standing there, and its note is not kept. Tradeoff: one hunch is shown, not several of the same thing. This was its promise already.
- **First use closes the work kernel**, whether a request, a hand-over or a proposal's id, since after a restart either of the last two may come first.
- **A member may send a proposal with no request too.** The envelope does not depend on the caller's class; who may propose is the op's own.
- The tables changed in place, with no migration step: nothing is installed.

- **A draft mark is the sender's word.** The old case authoring looked the draft up and compared the two texts itself; `kernel/work` holds no draft, so it checks the shape only. `slice/publication` should have the draft's holder confirm it.

## Left open, for the coordinator

- **No read of what is held** in time, analysis, organisations or obligations: a member can accept a proposal only by an id the assistant's route kept. Norms has `readProposal` and `proposals`; money shows inclusions but not proposed facts. Technical. Recommendation: one read in each, in norms' form, before `slice/assistant`'s contract; it is outside U5.
- **Ties, as before this change:** taking a hunch up with another target leaves the hunch standing, and it can be taken up again; a hunch rejected or a membership withdrawn can also be taken up again by its proposal's id. The other six refuse a decided proposal. Technical. Recommendation: ties refuses it too, as `proposal_unknown`.
- `711200` is an open canon entry, cited for the sentence it states as settled: the record keeps the mark.
