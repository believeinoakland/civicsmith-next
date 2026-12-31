# w4-norms: account

Branch claude/w4-norms at 829e64412, in /home/user/w4-norms. Committed, NOT pushed, no pull request. Main is merged in as of 378560f38 (568 and 569 are in it). The unit's page: docs/engineering/slices/port/owed/w4-norms.md. The earlier writers' work (the cut, 396's part, the three flaws, what joins them) stood at 8bfa51ce5 and is settled.

**Done now: the last section of left.md, `njvk2213z`.** To read: `git show 829e64412` (the diff from 8bfa51ce5 also holds main).
- Each refusal the notice names tells what is wrong in `facts` of `kernel/ops`.
  - `TextMalformed`: `field`, and `size` and `bound` where it is too long. It has its promise back.
  - `DetailRefused`: `reason`, the layer's own code with that layer as `owner`.
  - `PortionNotInText`: for a portion, `field` and a requirement's `number`, from 1; for a force or an imposition, `bound`, what the passage had to lie in.
  - `RelationEndsRefused`: `field`, from or to.
- `takeUpInNorms` keeps the facts (`named` in beside.ts).
- The like in norm-binding: its texts and an imposition tell the same; `recordAdoption` and `relationToPropose` no longer drop the layer's code.
- New files: `src/refusals.ts` in each package. Words are in edge/words (norms, norm-binding, and `refusal.fact.number`).

**Contract changes.**
- `substrate/norms`: new type `RefusedPart`; the comments of `TextMalformed`, `DetailRefused`, `PortionNotInText`, `RelationEndsRefused`; `OffendingItems` as the detail of `releaseNorm`, `relationToPropose` and `judgeAdoptionDetail`.
- `substrate/norm-binding`: new type `ProposalText` (`why`); one clause of `acceptNormsProposal`'s comment.
- Bytes: norms 90,871, past 90,000 as was allowed, under 100,000; norm-binding 36,308.

**Must act.** `canon merged --dry-run` raises five notices, as the page says:
- judgments, law, policies, standards: `whyOf` in each one's src/outcome.ts drops `facts`. Until each passes them on, a member reads the bare code there, as before.
- policies also: `releasePolicy`.

**Notices to close with the pull request's number** (`canon notices-done <ids> --by <number>`): nq7rqpe67, nh928y9xq, nz7s7ft7h, njvk2213z (mended); nea4jgh47, nrk73m5m0, nqx561bc3 (ask nothing of the code). No others are open on the two packages.

**Decisions.**
1. The parts are codes of norms', always told with their owner. *Tradeoff:* the owner is told even where it is the op's own; in return norm-binding and the layers can pass a refusal on whole and its words are still found.
2. `writeRelation` keeps `end` and `layerCode` beside `facts`. *Tradeoff:* told twice to a layer; no user's type changes.
3. A proposal's own `why` is a code of norm-binding's. *Tradeoff:* one more type; an edited proposal's `why` isn't mistaken for the member's reason.
4. Blank or on several lines isn't told apart. *Tradeoff:* the member reads which text and the sentence that names both, and sees the text.
5. A proposed issuer's name that is blank or too long is refused `text_malformed`, as `declareNorm` does; it was `arguments_malformed`.
6. `releaseNorm` no longer maps the record's `reason_missing`: a blank reason is refused before, so it can't come, and would throw as a defect.

**Checks.** `pnpm check` on norms, norm-binding, app/plane, edge/words and slice/following (what both sides of the merge changed): passed, 0 failed. Before the merge ui/subjects, substrate/standards and slice/basis passed; not run again here, though the merge brought changes to ui/subjects. judgments, law, policies and standards type-check against the changed contract; the other users were not type-checked after the merge (`ci` does). Biome is clean on the two packages and edge/words. `canon package-keys --check --since origin/main`: every list is what the canon says.

**Tests.** Existing cases now assert the facts; new rows for a place searched, a request for records, a too long issuer's name in a proposal, and an adoption's detail refused by its layer (the test layer refuses `{ bad: true }`).

**Questions for Bob:** none.
