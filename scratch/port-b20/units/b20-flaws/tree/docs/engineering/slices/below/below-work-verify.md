# U5 verified blind: `kernel/work` and the substrate's proposal receivers

Judged against the canon entries the packages cite, the contracts, the four standards groups and section U5 of `BELOW.md`. The builder's report was opened in passing while the diff was read, before the probes were run; the findings below rest on the code and on the probes. The packages' own tests were not run. Probes ran in workerd through `tools/workers-test`, and in Node for `kernel/work`.

Six defects, four gaps, two standards. V1 to V6 and V8 behave as they did before this change, keyed then by request; they break promises these contracts make.

## V1 (defect)

- Where: `packages/substrate/ties/src/themes.ts:221 (acceptRun), :118 (placeIn); contract.ts:621`
- What is wrong: Ties takes one proposal up any number of times, and takes up one a member rejected. The row is found by `proposal` alone: neither `ended` nor `standing` nor an earlier uptake is looked at. The other six refuse a decided proposal, so the one shared shape is not used the same way by all seven. Ties' contract also differs, saying only `No proposal of that id is held`.
- Evidence: Probes: a hunch rejected by Bo is then accepted by its id and becomes Ann's membership; one proposal accepted `edited` three times (Ann, Bo, Ann) makes three memberships and still stands as a hunch. The behaviour was there before this change, keyed by request.
- Breaks: canon 3c03sk (held apart until a member's act decides), b386fv; BELOW U5.1; kernel/work CLAUDE.md `Every receiving package uses these the same way`

## V2 (defect)

- Where: `packages/substrate/ties/src/themes.ts:132 and :223-233`
- What is wrong: Ties loses how a proposal was taken up. Where a membership already stands at the content's target, `placeIn` returns it before writing the uptake, so the acceptance answers success and keeps nothing. Where an edit names another target, a new row gets the uptake but `proposal` null, and the hunch row is unchanged.
- Evidence: Probe: Bo has placed page 9; Ann accepts the page 1 hunch edited to page 9. She is answered Bo's placement, and the table afterwards holds no uptake of hers (hunch row uptake NULL, Bo's row 'null').
- Breaks: canon b386fv (the record keeps which); ties contract `acceptThemeProposal`: `the uptake kept`

## V3 (defect)

- Where: `packages/substrate/time/src/proposals.ts:162-179; organisations/src/proposals.ts:105-151; obligations/src/proposals.ts:145-167; analysis/src/proposals.ts:130-182`
- What is wrong: Two acceptances of one proposal that overlap both succeed. `uptake` is read before an `await`, never read again in the transaction that marks it, and the UPDATE has no `uptake IS NULL` guard, so the second also overwrites the first's uptake, taker and `made`. Analysis awaits the capture's bytes, so separate requests can interleave there. For the other three the overlap was shown only within one Durable Object, by calls started together. Money and norms refuse the second.
- Evidence: Probe (`Promise.all` of two acceptances): time makes two events, organisations two persons (ENT-2026-0001 and -0002), obligations two obligations, analysis two calculations; money answers `proposal_unknown` and norms `proposal_adopted` for the second. No test covers it. The pattern was there before this change.
- Breaks: each contract's `proposal_unknown`: `or it is already taken up`; canon kr2j97, b386fv

## V4 (defect)

- Where: `packages/substrate/money/src/proposals.ts:131-151; time/src/proposals.ts:173-181; organisations/src/proposals.ts:139-154; analysis/src/proposals.ts:148-183`
- What is wrong: The act and the marking of the proposal commit in separate transactions. If the marking fails, the member's act stands, the proposal stays open and its uptake is lost; for a money fact, a person or an event a retry then makes a second one. Norms and obligations mark in the act's own transaction.
- Evidence: Probe (money, a trigger failing the UPDATE): the call throws, the trail already holds the inclusion, and accepting again is refused `act_standing`, so the uptake can never be recorded. Shown in money only; the other three have the same two steps, read in code. The pattern was there before this change.
- Breaks: canon b386fv; contracts' `the uptake kept`

## V5 (defect)

- Where: `packages/substrate/obligations/src/proposals.ts:145-168`
- What is wrong: Obligations' acceptance never judges whether the caller may see the passage the proposal was read from (`from`); line 156 checks only its shape. A member outside the hidden project who has the id adopts the hidden document's clause as their own, and reads the machine's or proposer's `why`. The `why` is taken from the held proposal even when the member writes their own words.
- Evidence: Probe: Ann proposes from a document restricted to project A. Bo accepts as proposed and reads clause `SECRET CLAUSE`, why `SECRET WHY`; accepting in his own words with a public `from`, his obligation still shows `SECRET WHY`. It needs the 128-bit id, which no read lists, so exposure is narrow. The behaviour was there before this change. No test covers it.
- Breaks: canon p80hn5; obligations contract lists `PassageUnknown` for this op

## V6 (defect)

- Where: `packages/substrate/time/src/proposals.ts:162-171; money/src/proposals.ts:101-108; organisations/src/proposals.ts:105-112; obligations/src/proposals.ts:145-150; ties/src/themes.ts:221-229`
- What is wrong: A member who may not see a held proposal can still decide it, and learns that it exists. With `edited` or `own_words` only the member's new content is judged for sight, so a proposal from a hidden project's document is closed by someone outside it; with `as_proposed` the answer is `passage_unknown`, where an unheld id is `proposal_unknown`. Norms judges the held row's sight first and answers `proposal_unknown`.
- Evidence: Probe (time): Ann proposes from a hidden document; Bo as proposed: `passage_unknown`; Bo edited with unrelated public content: accepted; Ann then: `proposal_unknown`. Money, organisations, obligations and ties read the same in code (obligations also probed, V5). It needs the id.
- Breaks: canon p80hn5, ab57jr; norms' own pattern (s291f9)

## V7 (gap)

- Where: `packages/substrate/time/contract.ts:1488, organisations/contract.ts:1519, obligations/contract.ts:1140, analysis/contract.ts:1540, money/contract.ts:1220 (facts)`
- What is wrong: No member can find the proposals they are to decide. The id is answered only to the proposer, and time, organisations, obligations and analysis have no read of what is held; money shows inclusions but not proposed facts. Before this change a proposal was named by its request's id, which the asker holds; now neither the asker nor a member can get from a request to its proposals, and norms' `HeldProposal` leaves the request out too. The column `request` is written by all seven and read by none.
- Evidence: Search of the seven contracts for reads of proposals: only norms (`readProposal`, `proposals`), money (`MoneySet.proposed`) and ties (`Placement`). Nothing in the contracts says who must pass the id on.
- Breaks: canon p4f8rw (a member's act decides), 0xnnfv (labeled wherever shown)

## V8 (gap)

- Where: `packages/substrate/analysis/src/proposals.ts:100-109 and :132; contract.ts:1540`
- What is wrong: The contract promises analysis receives a proposal `only for a member who switched suggestions on`. A proposal from the assistant's class is held with no member and no check, and any member whose own suggestions are on may take it up, whoever the run was for. The comment on acceptRun (`only one made for them`) does not hold for these. With runs a member starts directly, nothing even names a request.
- Evidence: Probe: Ann's suggestions off, Bo's on; the assistant's proposal is held and Bo takes it up. The assistant's context names no member (`CallContext` has no `actsFor`), so the contract should say so, or the member be carried. The behaviour was there before this change.
- Breaks: canon vq7txc; analysis contract `proposeToAnalysis`, `SuggestionsOff`

## V9 (gap)

- Where: `packages/kernel/work/contract.ts:63-72; the receiving ops' contracts`
- What is wrong: No contract says what a retry does. A route that sends the same proposal again after a lost answer gets a second identical proposal in six of the seven, and both can be taken up; ties alone answers the one standing. A route's author learns this only from the code.
- Evidence: `newProposalId` is drawn on every call and the INSERT has no match on content or request. The contracts say `replaces no other` but not that a repeat is held twice, nor that the sender must keep what it has sent. No test shows a repeat outside ties.
- Breaks: canon xh1y8s (the contract carries the promise)

## V10 (gap)

- Where: `packages/kernel/work/src/kernel.ts:90-94`
- What is wrong: Registering the member's route accepts broken ones. `registered` is called and its result dropped, so an async one that fails is an unhandled rejection while registration answers ok; if it throws, the refused route keeps a working hand-over and another route can then be registered; and a route with no `take` is registered, though one with no `registered` is a defect.
- Evidence: Probe: async `registered` throwing: `{ ok: true }` and an unhandled rejection; sync throw: a second member's route registers while the first holds the hand-over; `{ route, registered }` without `take`: `{ ok: true }`. Only a missing `registered` is tested.
- Breaks: canon kr2j97 (no lost promises); contract `registerRoute` / `Route`

## V11 (standard)

- Where: `packages/kernel/work/contract.ts:286 and :295; src/draft.ts:12; test/draft.test.ts:7 and :17`
- What is wrong: The citation of 711200 carries an old title, `Whether a published case must say that AI was used`. The entry is now settled and titled `A published case says, from the record, which of its parts the assistant drafted`.
- Evidence: `canon show 711200` (changed 22 December 2026, item 310). `canon stale packages/kernel/work` reports none, so the tool does not catch it on this branch.
- Breaks: canon 2807jn, n51h7f

## V12 (standard)

- Where: `packages/kernel/work/contract.ts:113 and :213`
- What is wrong: Two doc comments were edited without rewrapping and run past 120 characters, unlike the rest of the file.
- Evidence: `awk 'length>120'` over the contract, citations left out (line 50 is one character over by the same count). Biome does not wrap comments, so the check passes.
- Breaks: the contract's own style (BELOW U5 task)

## Checked and sound

- Items 1 to 4 of U5 are made: several proposals of one request, and one of none, are each held and taken up under their own id in the six that hold every proposal; ties holds one to a target, as its contract says.
- A request's id is refused as a proposal's, and the reverse; a request left out is refused, never read as `null`.
- A route given its hand-over at registration hands over a request kept before a restart; the assistant's class, the scheduler, a stranger and the operator are refused; with no assistant's route it is refused.
- A draft mark left out or misshapen is refused. That a claimed draft exists, or that the text was edited, is not checked, and the contract says so.
- Randomness and the clock are passed in; no state is kept between requests beyond what startup sets.
- No old ids, TODOs or foreign SQL were brought in.
