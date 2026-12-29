# Level 4 follow-up, `substrate/norms`: blind verification

Branch `claude/l4fix-norms`, commit `13ab1bd` (named detail on relations, events in detail parts; commitments under unpublished instruments). This verification read the commit's diff, `contract.ts` and `src/` of `substrate/norms`, the changed parts of `substrate/judgments` and `substrate/obligations`, `substrate/contracts`' contract (`ContractInstrument`, `clauseAt`), the canon entries cited (xcrk91, 0yyrwd, p3t6zb, 5zrp9d, x1q2wf, p80hn5, jppjc8, 13aqb8, 2y8h8x, kxdy96, qzdqd7, b8a7g7, dmshf0) and the four standards groups (8d8r8x, t0er24, sb2bzx, emxdxn).

Checks: `pnpm turbo run typecheck test --filter=...@civicsmith/substrate-norms` passes (38 tasks; norms 126, judgments 47, obligations 67, law 52, policies 55, standards 40 cases, none failing). `pnpm exec biome check packages/substrate/norms` passes.

Probes (workerd, cases in the scratchpad, not committed):
- A relation proposed through `proposeToNorms` with a detail `{ when: <event hidden from Bo>, lone: <passage of a project-A document> }`, then `readProposal` and `proposals` as Bo: both answer the event id and the hidden passage (V1).
- A contract held on a project-A document under an unpublished instrument, with an obligation that commits its obligor to a standard under its clause: `commitmentsReader` answers the commitment to Ann (with `{ key: "unpublished_at_source", contract }`) and nothing to Bo. The behaviour is right, but no committed case shows it (V3).
- A stay that ends on an event hidden from Bo: `relationsOf`, `relationsAt`, `readJudgment` and `standing` answer `{ event: null }` to Bo, and the standing reads the stay as one whose end is not stated. The committed case in `judgments/test/workers/standing.cases.ts` shows this.

## Findings

### V1 (defect): proposals answer a relation's detail whole, events and hidden passages included

- Where: `packages/substrate/norms/src/proposals.ts:187-209` (`named`), `:215-224` (`proposalSeen`), `:227-237` (`proposalFrom`, `proposal: json(row.proposal)`); also `:130-144` (the detail is held raw, with no validation, when the proposal is made).
- What is wrong: a relation's detail can now name events and passages that are withheld on every read of relations. But a relation *proposal* stores `write.detail` as given and answers it unchanged through `readProposal` and `proposals` to any viewer who can see the two ends, the citation and the effective event. `named()` never counts the passages or events in the detail. So a stay proposed as `court_stayed` with `until: { event }`, or any layer's relation detail, shows an event id or a passage of a hidden project's document to a viewer who may not see it. Norm proposals have the same hole for passages their detail names; that part predates this change, but events are new with it.
- Evidence: the probe above. Bo's `readProposal` answered `"detail":{"lone":{"document":"DOC-2026-0001",…},"when":"EVT-2026-v83ybntz5v584z9n"}` (the project-A document and the hidden event), and `proposals` listed it to him the same way.
- Breaks: canon p80hn5 (a fact from a public document follows that document's visibility); the `NamedDetail` promise (`contract.ts:298-308`: the detail is withheld "on every read that answers it"); and `readProposal`'s promise (`contract.ts:1501-1503`: answered "only to a viewer who may see every passage and norm it names"). It also defeats the task's aim that no event id is shown to a caller who may not see the event.

### V2 (gap): no workerd case covers a stay's end by date being withheld

- Where: `packages/substrate/judgments/test/workers/detail.cases.ts:308-323` checks only the validator's `NamedDetail` output. `packages/substrate/judgments/test/workers/standing.cases.ts:273-296` covers only the ending event.
- What is wrong: `judgments/contract.ts:438-443` promises that a viewer who may not read the passage stating a stay's end gets `{ date: null, cites: null }`, and that such a stay's end is read as not stated. No workerd case reads that through the core. The case would be a later judgment whose held text spans a team-wide document (the treatment's citation) and a project-A document (the end date's passage), read by Bo through `relationsAt`/`readJudgment`/`standing`. The task asked for each change to come with workerd cases that fail without it, and the date part of `stayNames` has none.
- Breaks: sb2bzx 2nzkzj (a test proves a promise its package's contract makes); the task's "each with workerd cases that fail without it".

### V3 (gap): no case shows a commitment withheld from a viewer who may not see its clause

- Where: `packages/substrate/obligations/test/workers/slots.cases.ts:173-208`.
- What is wrong: the case now asserts that commitments under a keyed instrument and under an unpublished one are answered, but only to Ann. Nothing shows that a commitment (keyed or unpublished) whose clause passage the caller may not see is left out of `commitmentsReader` or `whomItBinds`. The behaviour is correct (see the probe; `clauseAt` refuses an unseen passage), but the widened type has no case asking it of a viewer who may not see the passage.
- Breaks: sb2bzx 2nzkzj (the `commitmentsReader` contract promises "as the call may see it"); canon p80hn5.

### V4 (standard): contract doc comments left broken and over the line width

- Where: `packages/substrate/norms/contract.ts:309-311` ("…answers a named / detail. A / part whose path…"), `:330-334` (a line of 139 characters, then "A validator not / given takes no detail"), `:404` (186 characters, the `Commitment` doc), `:822-823` ("…the proposal it / takes up…"), `:873-874` ("…and that the caller is a member. A / relation of a claimed role…"); `packages/substrate/obligations/src/handle.ts:120`.
- What is wrong: these edits inserted text into doc comments without reflowing them. Some lines now break mid-sentence and others run well past the 120-character `lineWidth` the formatter keeps for code. Biome does not reflow comments, so the check does not catch this.
- Breaks: t0er24 xh1y8s (each contract item's doc comment carries its promise, readably); 8d8r8x vg78jc (one format).

### V5 (standard): stale promises after the widening

- Where: `packages/substrate/norms/contract.ts:334` (`DetailValidators`: "never reads into it but to withhold the parts it was told name passages"); `packages/substrate/norms/src/tables.ts:144-145` (`DETAIL_NAMES`: "the parts of a norm's or a force's detail that name passages (`subject` the norm's or the force's id)").
- What is wrong: both comments still describe only passages, and the table's comment only norms and forces. Parts now name events too, and relations' ids are held as `subject` (`relations.ts:337`, `holdNames(tx, id, names)`).
- Breaks: t0er24 xh1y8s (a contract item's doc comment states its promise); 253mer (a comment says how and why, kept true).

### V6 (standard): a citation set apart from its declaration, citing an entry that does not govern events

- Where: `packages/substrate/judgments/src/detail.ts:175-178`.
- What is wrong: `// canon:qzdqd7 — …` sits above `stayNames`' doc comment, not directly above the declaration as everywhere else in these packages. qzdqd7 also governs a treatment whose *passage* the viewer may not read. The event part of `stayNames` is governed by p80hn5 (a fact follows the visibility of what it was read from), which is not cited there.
- Breaks: t0er24 n51h7f (one form, directly above what it is about); jjnbmj (cite the entry whose change would require a change here).
