After a team's copy is put back, each link to a draft that was live as the copy was made is shown as live, and it opens nothing. Seen in the code, not run.

Evidence: `SECRET` in `src/tables.ts` is declared `never`, so no digest of a link's secret leaves with the copy, while `GRANT` travels. `endOf` in `src/drafts.ts` judges a link by `ended`, its last day and the publishing alone, so `grants` answers `ended: null` for one whose digest isn't there, and the reader's door (`src/door.ts`), which joins `SECRET`, opens nothing. `liveGrants` counts it too, so `setDraftCase` asks for an owner to end links that are dead.

Mend, as the papers have it (`docs/engineering/slices/splits/contracts/slice-review-copies.ts`): `reviewCopiesRebuild` ends each such link with `copy_put_back`, and an owner makes a new one. It comes with the code of the family (`docs/engineering/slices/port/owed/w9-case-drafts-contracts.md`).
