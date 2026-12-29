# A norm's opaque id, and an order for its lists: blind verification

Judged against the canon, the contracts, the four standards and the task alone; the builder's report was not read. The package's tests were not run again. New probes ran in workerd, from a scratch folder.

**What holds, by probe:** a norm of the earlier form (`STD-2025-0412-code-of-ordinances`, replayed into the record with its row) is read, listed, searched, used as a position in the list and in the search, given a portion, related to, superseded, and answered at its passage. A norm declared between two pages is neither skipped nor repeated. A hidden norm's id is refused as a position by the search in the order of declaring. By reading, `normsIn` and `normsOfKinds` refuse it too (the package's own case shows it), and none of `law`, `judgments`, `policies`, `standards` and `obligations` orders norms by id.

V1 to V3 were there before this change; they are the same leak in the package's other lists.

| id | severity | where | what |
|---|---|---|---|
| V1 | defect | `packages/substrate/norms/src/relations.ts:656`, `:670` | The next position of `neighbours` is the relation table's `write_order`, which counts hidden relations |
| V2 | defect | `packages/substrate/norms/src/relations.ts:464` | `relationsOf` takes a hidden relation's id as a position, and refuses one never made |
| V3 | defect | `packages/substrate/norms/src/proposals.ts:505` | `proposals` takes a hidden proposal's id as a position, and refuses one never made |
| V4 | defect | `packages/substrate/norms/contract.ts:451`, `src/find.ts:67` | The contract says a hidden norm's position in a search is refused; in a field's order it is answered |
| V5 | gap | `packages/substrate/norms/test/workers/start.cases.ts:43` | No test reads, lists or searches a norm held under the earlier form; only `parseId` is asked |
| V6 | standard | `packages/substrate/norms/contract.ts:1714`, `:1723` | `normsOfKinds` and `normsIn` promise what `8vc2p7` rules, and do not cite it |
| V7 | standard | `packages/slice/basis/test/targets.test.ts:12`, `:42`, `:44`, `:46`; `test/document.test.ts:69`, `:70`; `packages/substrate/standards/test/detail.test.ts:123` | Fixtures name norms `STD-2026-0001` and `STD-2026-0002`, a form no norm's id has |
| V8 | standard | `packages/substrate/norms/src/find.ts:71` | The refusal code is cast anew, though `relations.ts:617` holds the same constant |

## Evidence

**V1.** Bo sees three relations at a norm; between his first and second, Ann writes three from a policy hidden from him. His pages of one answer the positions `"1"` and `"5"`: three hidden relations are told. Breaks `m3nb22`, `x1q2wf` ("neither answered nor counted"), `8vc2p7`, and `NormUnknown`'s promise that a row naming a hidden norm is counted by no read. Today `substrate/traverse` alone pages this read, and keeps the position to itself; any package given the reader gets it. A position could be the id of the last relation answered.

**V2.** As Bo, `relationsOf` after the hidden relation's id is answered; after `NRF-2026-aaaaaaaaaaaaaaaa` it is `position_malformed`. Breaks `8vc2p7`, and `NormUnknown`'s promise. The id is random, so only someone who once held it can ask. The place is read from the row without `relationSeen`.

**V3.** The same for a proposal made for Ann's project from a hidden document: `ok` for its id, `position_malformed` for one never made, while `readProposal` answers both `proposal_unknown`. Breaks `8vc2p7` and `s291f9`. The place is read without `proposalSeen`.

**V4.** With `order: { field: "citation", descending: false }`, Bo's position `["a", <the hidden policy's id>, "citation", false]` is answered. So is one naming `STD-2026-9999`, so nothing is told: the promise is wrong, not the sight. Either `openNorms`' doc comment limits the sentence to the order of declaring, as the test's name does (`find.cases.ts:526`), or the field orders refuse too. The first is enough. Source: `xh1y8s`.

**V5.** The contract promises that the old record's form "is still read". The case proves the declaration of the id kind and nothing the package does with such a norm. The probe above passes, so this is a missing case, not a fault. Replay the bundle, as `kernel/record`'s `promote.cases.ts:204` does, and append its row. Source: `2nzkzj` (a contract's promise is tested), `a7ncz0`.

**V6.** Each says a hidden norm's position is refused as one never issued; a change to `8vc2p7` would change both. Source: `xh1y8s`, `jjnbmj`.

**V7.** `NORM_ID` now reads sixteen letters or digits, or a sequence with a slug; `STD-2026-0001` is neither, and `start.cases.ts:47` asserts it is refused. These tests pass because `slice/basis` reads any id in the grammar's widest form and the other casts. Source: `gjgwft`.

**V8.** Two casts of one code in one package can drift. Export `POSITION_MALFORMED` from one place. Source: the coding standard's one home for a word used as a code (`19f91f`); minor.
