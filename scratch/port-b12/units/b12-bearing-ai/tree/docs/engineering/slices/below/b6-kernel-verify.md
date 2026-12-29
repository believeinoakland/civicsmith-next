# Verification: the kernel's rows of what the packages must change

Read against the canon, the contracts and the four standards. The packages' own tests were not run again. Three probes ran in workerd, under the scratch folder `b6-kernel` (`n/a.cases.ts`, `p/a.cases.ts`). Their callers' sights are those authority gives: a member of project A alone, and a run over A while B keeps its material from AI.

## Defects

**V1. A hold on a project misses a policy captured from its confidential material, where the member who declared it sees only another of the document's projects.**
`packages/substrate/norms/src/start.ts:77`; cause at `packages/substrate/norms/src/declare-norm.ts:332` (`hiddenProjects`).
The focus reader answers the projects the norm was restricted to. Those come from `readBundle(ctx).restrictedTo`, which the record cuts to what the caller sees (`packages/kernel/record/src/rows.ts:196`). For a document limited to A and B, a member of A alone can declare a policy restricted to A only: it is accepted, and naming B as well is refused (`restriction_refused`).
Evidence: probe 1, `focusOf` answers `["PRJ-2026-0001"]`; B is missing. A purge under a hold on B alone would clear the policy, and that can't be undone.
Breaks: `zvg7vw`; `6v3f9w`; norms' own `RestrictionRefused`, which promises a refusal where the restriction leaves out one of the document's projects; `jppjc8`, since B's members don't see the policy.
No test has a document of two projects. A fix must not tell the member that B exists.

**V2. An assistant reads a policy whose text comes from a document kept from it.**
Same cause as V1; it shows at `packages/kernel/record/src/rows.ts:361` (`visible`) and `:251` (`inSight`).
The policy of V1 is recorded as limited to A alone, so a run over A reads it although B says "no AI".
Evidence: probe 1, for one run: the document is not readable, the policy quoted from it is.
Breaks: `c93069`, `hjk254`.

**V3. A receipt tells an assistant the facts of a container kept from it.**
`packages/kernel/provenance/src/receipts.ts:76` (`within`) and `packages/kernel/provenance/src/kernel.ts:128` (`seenBy`).
A container limited to A and B may have a file cut from it into a document limited to A: `within` asks only that the file's projects be among the container's. The file's receipt carries the container's hops, custody note and giver. Until this change whoever saw the file saw the container. `keptAway` ends that, and the receipt is still answered whole.
Evidence: probe 2. To the run, the container's bytes are `unregistered`; `receiptsOf` for the file gives the giver ("the source of B"), the container's digest and "handed over at the council meeting".
Breaks: `c93069`, `hjk254`; provenance's contract (`contract.ts:289-293`), which rests on a file being seen by no more callers than its container. The same `within` serves a page and what was served with it (not probed).

## Gaps

**V4. `materialForAi` does not warn that the record's answer is cut to the caller's sight.**
`packages/kernel/authority/contract.ts:349`.
It asks for "every one its sight is limited to", but `BundleView.restrictedTo` read in a member's call leaves out the projects that member does not see. A package that passes it on is told `true` for a document limited to a project that says "no AI". Only the port report says the projects must be read in the scheduler's call; whoever builds on the contract won't see it.
Breaks: `c93069`; `xh1y8s` (the promise stands in the contract).

**V5. A policy that others may be refused sight of still has a counted id.**
`packages/substrate/norms/src/declare.ts:50`; stated as a limit at `packages/substrate/norms/contract.ts:122`.
`STD` is sequential, so a gap tells a caller that a hidden policy was made. The change made this easy to end (`legacySlugged`, an earlier form still read), and the port report raises it as a question.
Breaks: `dcw5xt`. For the coordinator; it was there before.

**V6. Two outcomes of the claim's count are untested.**
`packages/kernel/authority/src/members.ts:407-409`.
No case shows that a claim spent by another while this one's password was being kept stays counted, nor that one refused because its handle was being taken gives its count back. The cases that run such races use `UNCOUNTED`, so inverting either branch would pass.
Breaks: `f1tz9m`, tested weakly.

**V7. Open notices the report does not list.**
`docs/engineering/slices/below/b6-kernel-port.md`, "Notices taken".
Provenance has `n8kqcg0z6` (`jar177`), `nqj8tx34z` (`tm1shf`) and `nwxqe2nfw` (`aax7vk`), on the very entries the task names; credentials `ngkqkmx29` (`a2kr29`) and `nmdpfb9xe` (`a48ekq`); ops `njbez0keh` (`a48ekq`). Contract notices are open on record, provenance, authority and credentials too. The requirement ones come from item 331, folded the same day and perhaps after the report. So its first question is out of date: `tm1shf` and `aax7vk` now say "circle of readers". What `jar177` newly allows, telling another home's readers the ground and date of a removal (`3d7khy`), is not in provenance. The coordinator says whether that is this unit's.

## Standards

**V8. A test lost its citation.**
`packages/kernel/ops/test/admission.test.ts:134`. The new test was put between `// canon:ckmj2n` and the test it stood above ("a sight whose skeleton..."), which now has none.
Breaks: `c5whws`, `n51h7f`.

**V9. Comment lines were lengthened and not wrapped.**
Nearly every comment in these files is wrapped at 120, Biome's `lineWidth`, which Biome does not apply to comments. Now over it: `authority/contract.ts` (176), `credentials/contract.ts` (167, 145), `credentials/src/window.ts` (143, 132), `grammar/contract.ts` (178), `ops/contract.ts` (123), `provenance/src/kernel.ts` (149), `record/contract.ts` (207, 131), `record/src/rows.ts` (163), `norms/contract.ts` (187).
A matter of form; `vg78jc` in spirit.

**V10. The header of `readers.ts` leaves out its new reader.**
`packages/kernel/authority/src/readers.ts:1-3` lists what the file gives, without whether material may go to an AI.

## Looked at and found sound
- Ids: both forms read with their own slug, sixteen digits included; store and record compare the new part.
- The sweep: exported for administrators only, and a receipt's own row says "standing intent".
- Homes: one for each member and each set of projects. `home_held` names the holder only to who may see it.
- A direct read of a document limited to a kept-away project: absent in the record and provenance, by both `visible` and `inSight`.
- The claim: counted before it is judged, no dry run to try passwords through, no derivation while paused.
- Every citation in the eight packages carries its present title (`canon stale --local`), `g3cdbq` included.
- No state between requests, clock or randomness taken from outside the handle, old ids, TODOs or foreign SQL was brought in.
