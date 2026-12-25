# w3-attestations: account

Branch `claude/w3-attestations` (worktree /home/user/w3-attestations): committed, tree clean; not pushed and no pull request, as the task said nothing of either. It stands on `claude/w3-fetch-users-2` (commits ad716122, 4491fca7), which is not on main and must land first or with it. origin/main is merged in, since `intake/addresses` had landed meanwhile and met this in seven files.

## Done
- `intake/attestations` has its code: `attest.ts`, `asking.ts`, `saving.ts`, `signing.ts`, `model-uses.ts` moved up from `intake/fetch` (git shows all but `asking.ts` as renamed), `cut.ts` its part of the cut, and its own state, tables (the six, and a last number), readings, ops, consumer `attest-captures`. `contract.ts` is the paper word for word, 32,684 bytes; the paper is out of the folder. Those of `intake/fetch` and `intake/member-sign-ins` stand unchanged.
- New op `captureAttestations` (`capture_attestations`, a look, every session).
- `intake/fetch` promises `askAttestor` (`src/attestor.ts`), `keepIndexRows`, `forgetIndexRows`, `namesAddress`, `cutFetchedAddress`, and for this step `forgetPlacesOf`, `cutHandOvers`, `armMemberSignIns`, passed on by `intake/member-sign-ins`. All that moved is out of it. `startFetch` has no `signingKey` and no `provenance`; it keeps `scheduler` until `forget-sign-ins` moves. Its contract is 98,348 bytes now.
- `app/plane`: two lines out of `startFetch`, `ATTESTATIONS_READINGS` into `READINGS`. The same two lines out of `tools/world` and the 17 worlds that start fetch.
- `edge/words`: `codes/intake-attestations.ts`, wording unchanged. `fetch`'s vocabulary leads to the kinds and failures of an asking, since `ui/document` and `ui/intake` ask for them there; so neither changes.

## A fault found and mended
- A copy that an archive named after its address had been cut back was written down with the long address (`pv4be6`). It is now dropped (`stillWhole` in `attest.ts`); the member's asking is refused as `not_archivable`, or put off where another arrival's address may still be saved. One test proves the drop and the refusal; the case put off, another arrival's address left, has none. Looked for in its like: a token holds no address, and signing changes only a row still there.

## Tests
- Moved with what they prove. The cases that crossed the line are divided: each side proves its own part (`cut.cases.ts`, `attestor.cases.ts` new in fetch, for its promises alone), and `attest.cases.ts` proves the one door over all three packages. The half of `tables.cases.ts` on old rows of `wanted` and `attestation` went with those migrations.
- `pnpm check` of the 23 changed packages (those whose world alone changed too): all pass, `slice/restore` after its world was given `ATTESTATIONS_READINGS` as well. After main was merged in, the four that the merge touched again: all pass. The passes are in the shared cache; what else main's changes affect is `ci`'s. `biome check` clean on what changed.

## Contract changes
- `intake/attestations`: as its paper. `intake/fetch`: items gone or new as above; comments of `FetchStart`, `FETCH_PACKAGE`, `Fetching`, `ConsumerUnregistered`, `startFetch`, `forgetMemberSignIns` and `keepDocumentPlace` brought in line. `intake/member-sign-ins`: three items more. Must act: none, for all three (`docs/engineering/slices/port/owed/w3-attestations.md`).
- No promise of the paper proved wrong.

## Notices, to be closed with the pull request's number (`canon notices-done <ids> --by <number>`)
- `n6yfm99cx`, `nqravg87p` (`intake/attestations`), `njdm40nh2`, `nsswkhgnh` (`intake/member-sign-ins`): a fold's, asking nothing of the code; the key lists already are the canon's.
- `n5maxxv4s` (a flaw, `forgetMemberSignIns`) stays open: it is the next unit's, `intake/member-sign-ins`.

## Technical decisions, each with its tradeoff
- The tables begin at their final shape, one step each: nothing is installed, so no older row exists. Tradeoff: a development copy made before this keeps fetch's old tables unread.
- `fetch.attestation-failed.outcome` is now `attestations.attestation-failed.outcome`; nobody asked for it by name.
- New words for `NoArchiveSave` and what is owed, since an op now answers them to a member. Tradeoff: they are mine, as technical wording, and not read by Bob.
- `armAttestations` arms members' sign-ins first, then its own, and answers what the alarm is then set for.
- A capture that states a place naming no host now throws on every route (`keepDocumentPlace`'s promise); before, routes other than `direct` and `with_page` passed over it in silence. By the contract a place is as the `Order` named it, so none should; I did not read every caller for it.
- The tests' stand-ins of the browser, the internet and the clock are copied, as in the other packages of intake. Tradeoff: one more copy to keep to `fleet/browser`'s contract.
- fetch declares no dependency on `kernel/provenance` to the store any more, since it holds no handle of it; its types are still used.

## Questions for Bob
None.
