# `kernel/provenance` (U6): blind verification

Judged from the canon, the contract, BELOW.md and the code at 9f06d01. The package's tests were not run. Behaviour marked as evidence comes from probes run in workerd against the unchanged code. `canon stale --local` could not run (TypeScript is not installed in `tools/canon`), so citation titles were not checked by machine.

## V1 (defect)

- **Where:** packages/kernel/provenance/src/chain.ts:267; contract.ts:159,168; test/workers/fetches.cases.ts:205-223
- **What:** A fetch directed by an act but presenting as no member (`onBehalfOf: null`) is accepted and recorded, and a test asserts it. The canon has every unattended fetch present as a member, including the watch of a held policy, and pauses it when that member has left; no fetch lacks one. The port report leaves this as an open question, but the canon now answers it. The `null` should go from `onBehalfOf` and such an observation be refused. Evidence: probe, scheduler, `{onBehalfOf: null, directedBy: follow}`: accepted.
- **Breaks:** canon zk9t2b (every unattended fetch presents as a member), 7fvqxm as edited 2026-12-22 05:04:56 (the watch presents as the member whose act brought the policy in; change cg3qmjyv6, harvest map item 310, one minute after the builder's commit), dn5xhj

## V2 (defect)

- **Where:** packages/kernel/provenance/src/direction.ts:41; src/receipts.ts:149; contract.ts:134-146
- **What:** A reader that throws is not treated as withholding: the exception passes through every read. One failing act makes the whole page of `receiptsAt` and `receiptsOf` unreadable to everyone, other public receipts in it included; it can carry the reader's own message (act id, project) to the caller; and in `recordReceipt` it is thrown after the rows are written, rolling the capture back. Evidence: probes: `recordReceipt` threw "sweep-9 of PRJ-hidden unreadable" and no receipt was held; `receiptsOf` and `receiptsAt` threw "boom" for a caller with no sight of the act. No test covers it.
- **Breaks:** contract, `registerActReader`: anything a reader answers but `true` withholds; BELOW.md: an unfilled or failing slot withholds; canon 5cnh6y (the bytes stay shared, only the attribution is withheld); 19f91f

## V3 (defect)

- **Where:** packages/kernel/provenance/src/receipts.ts:114-126 (`by`, `class`), src/receipts.ts:55-58; contract.ts:285-312
- **What:** A run's attribution leaks beside the withheld act. When the assistant's class records the receipt, `by` is the AI credential (one credential is for one run) and `class` is `assistant`, both shown to every caller, while `directedBy` reads `standing_intent`. A caller who may not see the run learns that it was a run, and which receipts came from the same one. Evidence: probe with the assistant's context and `directedBy` a run, no reader registered: answered `by: "ai-1"`, `directedBy: {directed: "standing_intent"}`. Either refuse a receipt recorded by the assistant's class (the assistant never performs a capture) or withhold `by` and the class with the act.
- **Breaks:** canon 5cnh6y, 9hp1m2; kernel/credentials contract.ts:111 (the AI credential is the caller) with BELOW.md U3.1 (an AI credential is for one run); BELOW.md U6.1

## V4 (defect)

- **Where:** packages/kernel/provenance/src/chain.ts:265-268
- **What:** A fetch signed in under the team's or a member's account is accepted when it was unattended. `signedInAs: "team"` with no member at all is accepted; so is `signedInAs: "member"` or `"team"` recorded by the scheduler for a sweep. Only a member sign-in naming no member is refused. Evidence: probe: scheduler, sweep, `{onBehalfOf: null, signedInAs: "team"}` accepted, authority determined; scheduler, sweep, `{signedInAs: "member"}` accepted. At the least a team sign-in must name its member; a sign-in directed by a sweep or a follow should be refused.
- **Breaks:** canon drdgpk (the member's own act under the member's or the team's credential, never unattended), 129dhy, dn5xhj

## V5 (defect)

- **Where:** packages/kernel/provenance/src/chain.ts:258-261,280-286; contract.ts:322-326
- **What:** Addresses carrying a user name and password still pass and are kept in the append-only receipt, shown to every reader. Accepted in probes as `retrievedFrom`: `ann:hunter2@clerk.example.gov/x`, `//ann:hunter2@clerk.example.gov/x`, `ftp:/ann:hunter2@clerk.example.gov/x`, `ht<TAB>tps://ann:hunter2@...` (a URL parser drops the tab), and a replay address holding `https://ann:hunter2@...` in its path. `servedBy` and `otherOrigins` are not checked at all: `https://ann:hunter2@cdn.example` was kept as the hop's `who` and in `authority.otherOrigins`. The test is titled "wherever it is given" but tries only the locator and `retrievedFrom`.
- **Breaks:** contract, `ObservationMalformed` (an address carries a user name or a password) and `Fetch` (neither the account nor its secret is stated); canon drdgpk; the task (a login is never stored)

## V6 (defect)

- **Where:** packages/kernel/provenance/src/chain.ts:41-44,259-261
- **What:** The host is read by a regular expression that disagrees with a URL parser on a backslash. `https://evil.example\@clerk.example.gov/x` passes `soundAddress` and `hostOf` answers `clerk.example.gov`, though a URL parser goes to `evil.example`. Evidence: probe with that address as locator and `retrievedFrom`, `servedBy: "clerk.example.gov"`: authority `determined`, issuer `clerk.example.gov`. It needs a capturing component that reports `servedBy` wrongly the same way, so the exposure is narrow; `retrievedFrom` was added as the independent evidence of the host and fails here.
- **Breaks:** canon 3z3f4w, svqks2 (never guessed); contract, `recordReceipt` (the host the document's address names)

## V7 (defect)

- **Where:** packages/kernel/provenance/src/chain.ts:272-273; src/chain.ts:174-186
- **What:** The capturing member can still be recorded as the source. (a) The check reads uploads only: a pulled knock whose receipt is the caller's handle is accepted, and the hop's `who` and the source are the member who pulled it. (b) It compares only `ctx.caller`, not `ctx.actsFor`: a call by Ann's assistant stating giver `ann` is accepted. (c) `@ann` passes as Ann's giver. Evidence: probes: `source: {unnamed_sender, receipt: "ann"}` by ann gave `who: "ann"`; the assistant acting for ann with giver `ann` gave `who: "ann"`; giver `@ann` accepted.
- **Breaks:** canon hpw9ba, 5ybmez; contract, `ReceivedSource` (the member is never its source); BELOW.md U6.3

## V8 (gap)

- **Where:** packages/kernel/provenance/src/chain.ts:189-211; src/receipts.ts:41-59
- **What:** A file cut from a container restricted to a project, and homed at a team-wide document, shows the container's giver, custody notes and hops to callers who may not see the container. Before this change the hop named the member; now it names the giver. Evidence: probe: zip restricted to Ann's project, giver "Confidential Source"; Bo's `receiptsOf` the zip is empty, but of the cut file it answers `source.giver: "Confidential Source"` and the same `who`. Neither the contract nor the report warns the caller to restrict the file's document. Refuse it, withhold the container's facts from a caller who may not see the container, or state the duty in the contract.
- **Breaks:** canon wtjztg (material limited to named projects is seen only by their members), jppjc8

## V9 (gap)

- **Where:** packages/kernel/provenance/src/chain.ts:265-268; contract.ts:127-128
- **What:** The member stated is not checked against the call. `directed: "none"` promises that the member asked there and then, yet Ann may record a fetch on Bo's behalf with it, the scheduler may record one with no act, and a name that is no member (`scheduler`, `@civicsmith/kernel-provenance`) is accepted as the member. Evidence: all three accepted in probes. Provenance holds `ctx.actsFor` and `ctx.class` and could refuse `none` unless the member is the one the call acts for.
- **Breaks:** canon dn5xhj (never a fabricated party), rrsk3k; contract, `DirectedByNone`

## V10 (gap)

- **Where:** packages/kernel/provenance/contract.ts:541-550; src/weight.ts:127-136
- **What:** Weight cannot tell a signed-in fetch from the public's view. `ChainIntegrity` and the hop carry nothing of `signedInAs`. Evidence: probe: the chain integrity of a team-signed direct fetch and of a public one were identical (`direct`, `served_response`, 0 stated). A reader of weight or hops alone shows a team login's view as the public's. The receipt itself does state it. Carry the fact in `ChainIntegrity`, or say in its doc comment that it must be read from the receipt.
- **Breaks:** canon drdgpk (marked as fetched with it and not reproducible by the public), 2mfdr7

## V11 (gap)

- **Where:** packages/kernel/provenance/test/workers/fetches.cases.ts:42-43,53,130-132
- **What:** No test shows that a reader is asked about the right act. Every reader in the tests ignores the act id it is given, so code passing the wrong id, or caching one answer for a whole kind, would pass. My probe with two sweeps, one shown and one withheld, on one page shows the present code is right; it should be a case.
- **Breaks:** contract, `ActReader` and `registerActReader`; canon 5cnh6y, gjgwft

## V12 (gap)

- **Where:** packages/kernel/provenance/src/chain.ts:154,234-237; test/workers/receipts.cases.ts:265-293,377-394
- **What:** Untested new behaviour: an archive's hop is `stated` when its replay was fetched over plain HTTP (it was always bound before; probe confirms `stated`); an archive receipt's `retrievedFrom` as answered; the `fetch` of an imported edition; `fetch` and `source` both `null` for a record made in person. Dropping `fetch` from the imported route would fail no test.
- **Breaks:** contract, `Fetch`, `Receipt`, `ImportedEdition`; canon vxq35y (each capture records both addresses)

## V13 (gap)

- **Where:** packages/kernel/provenance/contract.ts:183-225,333-343
- **What:** The contract does not say what a received capture's hop names. The code puts the giver's words, or the knock's receipt id, in `Hop.who`; a reader of hops alone (weight, publication) sees a bare id as the name, and only the evidence code `doorbell` hints that it is an unnamed sender’s receipt. Only the port report says so. State it on `Received` or `Hop`.
- **Breaks:** canon xh1y8s (the contract states its promises in full), 5ybmez (the source is an unnamed knocker, identified by the receipt)

## V14 (standard)

- **Where:** packages/kernel/provenance/contract.ts:292,336; src/tables.ts:70
- **What:** Three edited doc comments were not rewrapped: lines run far past the 120 columns used elsewhere, the first two leaving a broken short line after them. The `Receipt` comment is hard to read as a result.
- **Breaks:** the package's own layout at 120 columns; canon xh1y8s

## Checked and found sound

- With no reader for a kind, its acts are withheld from every caller, in all four items that answer a receipt; the kind is withheld with the id.
- `weightOf`, `undeterminedRaised`, the refusals and the page positions carry nothing of the directing act.
- A document is never hidden because its directing act is, save when a reader throws (V2).
- Extra properties on a fetch or a source are not kept.
- `actReaders` is held on the handle and filled at startup; no state is kept between requests.
- No old ids, TODOs or foreign SQL were brought in.
