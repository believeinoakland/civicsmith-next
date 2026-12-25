# Blind verification: the norms core's follow-up for its layers (level 3)

Verified 21 December 2026 on `claude/sub-l3-layers` at `c160a19` (the change `c4db777`), against the canon entries the change cites (`jppjc8`, `p80hn5`, `hkb7fs`, `2eqym1`, `a78c7q`, `d0epzv`, `efsctg`, `5cajqx`), norms' `contract.ts`, the contracts of policies, standards and `kernel/record`, the four standards groups and the task (harvest map §6 item 298, (1)-(3)).

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms` passes (38 tasks; norms 117, policies 54, standards 40, law 52); `pnpm exec biome check packages/substrate/norms` is clean. I probed with workerd cases outside the tree, in `/tmp/claude-0/s/637556212764/scratchpad/norms-layers-followup/`.

What holds: the write checks (`passage_unknown`, `restriction_refused`) for `declareNorm` and `recordForce`, and so for their uptakes, which go through the same runs. Withholding in `normFrom` and `forceFrom`, and so in readNorm, normOf, normsOfKinds, normsIn and versionsOf, with list positions kept right after a member is withheld (probed). `citedBy` on `DeclarationJudged`. The provision is shown to the force validator. Policies' V6 is undone and tested on both sides. `discretionOf` no longer filters. Standards' reads now rely on the core.

## Findings

### V1 (defect): the norm bundle's `norm.json` answers the whole detail and its named passages to a viewer the core withholds them from

- Where: `packages/substrate/norms/src/declare-norm.ts:530-531` (body `detail`, `detailNames`), written as `norm.json` at `:543`.
- What: the core withholds a named part in its own reads. But the bundle the norm is written as holds the full detail and every `DetailPart`, and any package's record hold can read that bundle. `kernel/record`'s `readFile` answers `norm.json` to every caller who may see the bundle.
- Evidence: in a probe case, Ann declares a norm restricted to `PROJECT_A` whose detail is `{ lone: <whole of a document restricted to PROJECT_A> }`, then releases it (`released`). `normOf` as Bo answers `{ lone: null }`. `readFile(record, bo, norm, "norm.json")` succeeds, and its text holds `"detail":{"lone":{"document":"DOC-2026-0001",...}}` and `"detailNames":[...]`, the very passage withheld.
- Breaks: `jppjc8` (to others answered as absent), `p80hn5`, and item 298 (1) ("every read that answers a detail ... through one core function"). The bundle already held the text, copy and period this way. The change carries the same exposure over to the detail and adds the named passages beside it.

### V2 (gap): relation and adoption validators are shown a norm's detail unwithheld

- Where: `packages/substrate/norms/src/facts.ts:380` (`adopted: { detail: json(row.detail) }`) and `packages/substrate/norms/src/relations.ts:309-310` (`from`/`to` detail).
- What: these validators run with the caller's context, but the core passes them the raw stored detail, not the detail the caller may read (`normDetailSeen`). A layer handed a passage its caller may not see would have to withhold it itself, or would echo it.
- Evidence: the norms contract says "a layer ... never withholds one itself". Today's validators (standards' `judgeIncorporation` and `judgeAdoption`) compare only `edition`, which is not named, so nothing leaks yet.
- Breaks: the `NamedDetail` promise in norms `contract.ts` (core withholds, layer never does), and item 298 (1) (one core function, a layer never filters by itself).

### V3 (gap): the contract's throw on a malformed part is untested

- Where: `packages/substrate/norms/src/named.ts:38-47` (`partOf`). Promise at `contract.ts` `namedDetail` ("a part whose path is empty or leads to nothing ... the core throws").
- What: no case covers an empty path, a path that leads nowhere, a negative or non-integer index, or `rests` that are not passages.
- Breaks: `sb2bzx` (a contract promise proven by a test); `xh1y8s` (the promise is stated but not held to).

### V4 (gap): no layer read is tested for withholding by a project's sight

- Where: `packages/substrate/policies/test/workers/*.cases.ts` and `packages/substrate/standards/test/workers/reads.cases.ts`.
- What: item 298 (1) requires that "any layer read built on them" answer the detail withheld. No policies case shows `readPolicy`, `policyDetail`, `policiesInFamily` or `targetsOf` answering a released policy's `target` or `forceSource` as `null` (or `targetsOf` leaving it out) to a viewer who may not see the hidden project's document it rests on. The release case in `acts.cases.ts` (around line 266) asserts only `notPublic` and listing. Standards' reads are tested only for text kept inside the team (`5cajqx`), never for project sight.
- Breaks: `jppjc8`, `hkb7fs`, `sb2bzx`.

### V5 (gap): uptakes are not tested for the new write checks

- Where: `packages/substrate/norms/test/workers/named.cases.ts` (no `acceptNormsProposal` case); the path is `src/proposals.ts:310-340`.
- What: the port report says the checks hold "(and so their uptakes)", true by construction (`declareNormRun` and `recordForceRun`). No case accepts a norm or force proposal with a detail naming an unseen passage (`passage_unknown`) or a hidden project's passage on a team-wide norm (`restriction_refused`).
- Breaks: `sb2bzx`.

### V6 (standard): policies' `PolicyDetail` doc no longer states what a read answers

- Where: `packages/substrate/policies/contract.ts:159-163`.
- What: the doc still says that because every passage lies within the held text, "the core's rule on confidential material, which it applies to that text, covers the detail too". Since this change, the core withholds named parts: `forceSource` and `target` are answered `null` to a caller who may not see a passage they rest on, or to a non-member where the text is kept inside the team. The promise a reader of `PolicyDetail` (`readPolicy`, `targetsOf`, `policyDetail`) relies on is not stated. A `null` target may mean none held or one withheld.
- Breaks: `xh1y8s` (every contract item's doc comment carries its promise).

### V7 (gap): the versionsOf assertion in the read case is conditional

- Where: `packages/substrate/norms/test/workers/named.cases.ts:132` (`if ("key" in n.instrument)`).
- What: versionsOf's withholding is asserted only when the instrument key composed. A probe shows it does compose today for "HSO 4/21", but a change to the profiles would skip the assertion silently, and the case would still pass.
- Breaks: `sb2bzx` (`2nzkzj`, a test proves what it claims).
