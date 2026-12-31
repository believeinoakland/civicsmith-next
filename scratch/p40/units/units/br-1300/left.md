# br-1300: what is left (31 December 2026). Branch claude/br-1300, all pushed; nothing was run but tsc, biome, parse.mjs.

## Built (4 commits, nobody but the writer has read them)
- c46ff6d156 A, the split. - next two: B, slice/renditions and slice/public-docket. - 9c9eb9a9c3 C: docket-documents, docket, docket-signing, the second question in ui/case, its words.
Contracts: docket about 84.5 KB, docket-documents about 27 KB, renditions 75, public-docket 71, docket-signing 91.

## Left to build: piece D, small, design.md section 4 ("edge/words", "ui/...") and 8
1. ui/published/src/docket.ts, `capturedAs`: say `original` where the entry has it: "Anybody can get the original here, as the team says:" (an address as a link, an office as words) and "If it shows a person's home address or phone number, that is covered in this copy." UNTIL THIS IS BUILT THE PAGE DOESN'T TELL READERS WHERE THE ORIGINAL IS (reading 3), though the signed text does. Test test/docket-original.test.ts.
2. ui/document/src/keeping.ts (about 1051): on the page of a photo that a member's mark calls public, one fold to mark home details for a docket: markPhoto with areas [home_details], lists null, publicAt null. UNTIL THEN AN ADDRESS ON SUCH A PHOTO CAN'T BE MARKED ON ANY PAGE; it waits, and never goes. Test test/photo-docket.test.ts.
3. edge/words screens.ts: screen.document.photo-anybody-say, photo-anybody-area, photo-public-said (a case shows it as it is; a docket covers an address marked here); the fold's label; the two public sentences.
4. ui/case/test/docket-word.test.ts (new): "public" asks place and homes, neither preselected, nothing is taken without either; what the signer reads.
5. Papers: docs/engineering/slices/port/owed/br-1300.md (or material-trait.md) with "Must act"; docs/engineering/slices/splits/docket.md; CLAUDE.md of slice/docket-signing, slice/public-docket, ui/case if they name what moved.
6. The keys block of packages/slice/docket-documents/CLAUDE.md is empty until Arch has folded canon.md; then `canon package-keys` for docket-documents, docket, docket-signing, renditions, public-docket.
7. slice/renditions' contract head has a paragraph on what a copy goes through (states.cases.ts names it a table): the docket's copy is told at `carry` alone.

## Runs, lowest first, none before the first walk and the coordinator's word
New test files, each once by `pnpm -w once`: slice/renditions test/docket-photo.test.ts; slice/public-docket test/original.test.ts; slice/docket-documents test/docket-documents.test.ts, test/on-word.test.ts; slice/docket test/on-word.test.ts; slice/docket-signing test/on-word.test.ts; and D's.
Then `pnpm check`, once each: slice/renditions, slice/public-docket, slice/docket-documents, slice/docket, slice/docket-inbox, slice/docket-signing, slice/case-checks, slice/reevaluation, slice/project-stances, edge/words, ui/case, ui/document, ui/published, app/plane.
Changed in their test worlds too, which the paper missed: slice/case-signing, slice/case-preparation, slice/success-records (`docketDocuments: docketDocumentsOf(w)`): ci may take them.

## Doubtful, for a reader
1. No test ran. Nearest to a wrong expectation: on-word cases with a redacted copy (that it goes with no `source_protected` and is no longer `waiting` after w.settle()); docket-photo's equal digests for the same areas marked in another order, and `files.down`.
2. The order in which bars are listed changed a little: all of the document's first, then the filing's own.
3. `publicSaid` reads the stated words without the call's sight, giving only who: else one who can't see the original would be told that whoever put the redacted copy in place had said it.
4. `original`'s address is held to http(s) by the format, since a page links it.
5. A photo not public, with a face covered but no address, still counts as `covered` (as before; the paper's doubt 4).
6. The entry's `archived` link may lead to an uncovered original of a private-link page that the team had archived. As before: the owner is told by `pointsToOriginal`; where a member's word stands it is now `false`, since leading there is meant.
7. app/plane/package.json: one line moved by the sorting.
8. The archived-copy, case and review-copy paths were not touched, as the paper has it; the checker reads no docket.
