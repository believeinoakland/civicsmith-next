# `kernel/record`: a row kind's resolver under the call's context, and reads across team-wide scopes (REDESIGN)

Bob's approved plan (harvest map §6 items 200-202, 270-292); the follow-ups level 1 left (item 292). Branch `claude/kernel-row-sight`.

## What was done
- **(1) Row sight.** `RowResolver` is now `(id, ctx: CallContext) => boolean` (was `(id, sight: Sight)`): the record gives the resolver the call's context at the gate, in `judge`, in `cascade` (the source check) and in `heldAndVisible`, and the auditor's context in `auditPage`. A resolver can so judge the documents a row is seen through with `heldAndVisible` on its owner's hold, a restriction included. `src/row-kinds.ts`, `ownContext` (`src/write.ts`), `src/audit.ts`, `src/cascade.ts`, `src/held.ts`.
- **substrate/time.** The event resolver is `eventSeen`: held (standing or absorbed) and seen through one of its attestations under the call's context (`seenStanding`); the participant resolver is `participantSeen`: its event seen and the attestation stating it seen. Replaces `eventHeld`/`participantHeld`, which answered held for any sight (time-port V5).
- **substrate/ties.** The theme resolver is unchanged in effect: a theme is held team-wide and read by every caller, so no context narrows it; the reason is now stated where it is registered.
- **(2) Reads across team-wide scopes.** `readBundle`, `readFile`, `annotationsOf`, `bundleHistory` and `dependentsOf` look for the bundle where the hold is and then in each team-wide scope (`readReaches`, shared with `heldAndVisible`), the sight applied as before. `dependentsOf` reads edges from where the hold is (so a hold opened on a project also finds that project's dependents) and from every team-wide scope. A project-scoped hold not opened on a project still reaches nothing, as `onProject` promises; another project's scope is never read.
- **ties.** Its test documents now live in the corpus scope (as captured documents do), so every ties case reads links, files and dependents across scopes; `linksTo`'s doc no longer states the limit.

## Tests
- Old code: none needed (REDESIGN of ported code; the task gives no old module). No old tests kept or dropped.
- Changed (not weakened): in `held.cases.ts` the events resolver reads `ctx.sight`; the audit assertion now checks the resolver is given the auditor's context itself (was its sight, a stronger identity check now). A comment in `reads.cases.ts` restated.
- Added, record (116 pass, was 114): `held.cases.ts` "a row seen through a restricted document is seen only by a call that sees the document..." (gate, `judge`, `cascade` refused `bundle_unknown` / answered with `unreached`, `heldAndVisible` `id_unknown`, audit context); `reads.cases.ts` "a hold reads a bundle and its dependents in every team-wide scope, and in its own project..." (all five reads, restriction refused `bundle_unknown`, unopened hold, a deleted bundle's history from another scope).
- Added, time (77 pass, was 76): `sight.cases.ts` "an event or participant seen only through a document the call may not see is not held to it, nor citable". Mutation: the old any-sight resolver fails it.
- ties: 54 pass with documents in the corpus; with the old own-scope reads, 9 fail.
- Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/kernel-record` (44 tasks) pass; `biome check` on record, time and ties clean. `tools/workers-test` not extended.

## Contract changes (raise to users)
| Item | Change | Users (contracts and src) |
|---|---|---|
| `RowResolver` | second parameter `ctx: CallContext` (was `sight: Sight`); doc | substrate/time, substrate/ties (both via `registerRowKind`; updated here; neither read the sight) |
| `readBundle` | promise: reaches where the hold is, then each team-wide scope; a project-scoped hold not opened reaches none (was "not promised") | kernel/provenance, substrate/contracts, substrate/ties, substrate/time |
| `dependentsOf` | doc: edges held where the hold is and in each team-wide scope | substrate/ties |
| `readFile`, `annotationsOf`, `bundleHistory` | reach as `readBundle` (stated on `readBundle`; their own docs already refuse "as `readBundle` does") | readFile: substrate/contracts, substrate/ties; others none |
| substrate/ties `linksTo` | doc only: the limit removed | none outside ties |
No signature of a read changed; the reads now answer bundles they refused before, always under the call's sight.

## Notices taken
None open on `3va2xz` (kernel/record). Time's open notice `ngnry1awp` is not this change's.

## Decisions (technical)
1. The resolver gets the `CallContext`, not a sight-based check offered by the record: `Sight` is a plain, unbranded value any package can build, so a record item judging visibility from a bare sight would let any package probe restricted documents with a forged sight; a context is made only by `admitCaller`. Tradeoff: not strictly additive (the parameter's type changed), against a redundant third parameter; both existing resolvers ignored the second parameter, so they compile unchanged.
2. Reentrancy: a resolver may call `heldAndVisible`, which may call a resolver again for a row id; an owner whose resolver asks about its own rows must bound that itself. The record does not guard it.
3. The reads search the hold's own reach first, then the team-wide scopes in the record's fixed order (`head`, `corpus`, `meaning`, `published`), as `heldAndVisible` does; ids are unique, so the first match is the one.
4. `dependentsOf` reads from the hold's own reach, not the bundle's: from a project hold that also yields the project's own dependents. Its order is: where the hold is, then team-wide scopes in that order.
5. An unopened project-scoped hold keeps reaching nothing in these reads (`onProject`'s promise), although `heldAndVisible` answers team-wide bundles through it; left as each item states.

## Questions (none raised; recommendation followed meanwhile)
1. Technical, `ckmj2n`/`p80hn5`: should a theme (`2swc10`) ever be narrowed by sight? Recommend no (themes are team-wide and read by all); the resolver answers held for every context.
2. Technical, `s12nnt`: `heldAndVisible` reaches team-wide bundles through an unopened project hold while the reads do not. Recommend aligning `heldAndVisible` with `onProject` (reach nothing) in a later change, as a contract notice to analysis and the substrate packages that call it.
