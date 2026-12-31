# br-1300: what is left (31 December 2026). Branch claude/br-1300, built whole (A to D), all pushed. No test ran; tsc, biome, parse.mjs only.

## Commits
- A, B, C: c46ff6d156, 9579cae465, 1f4922b045, 9c9eb9a9c3. Read by the builder of D where D rests on them (publicSaid, printedBar, goes, original, the docket's copy, carriageLapsed, pointsBack); the moved code of A, the worlds and the older test lines were not read line by line by anybody else.
- D, read by nobody else: "slice/docket-documents: its keys...", "A docket's readers are told...", "br-1300: who must act...".

## Left
1. A reader for all seven commits. Then the runs, lowest first, once the coordinator says so.
2. New test files, each once by `pnpm -w once`: slice/renditions test/docket-photo.test.ts; slice/public-docket test/original.test.ts; slice/docket-documents test/docket-documents.test.ts, test/on-word.test.ts; slice/docket test/on-word.test.ts; slice/docket-signing test/on-word.test.ts; ui/document test/photo-docket.test.ts; ui/published test/docket-original.test.ts; ui/case test/docket-word.test.ts.
3. Then `pnpm check`, once each: slice/renditions, slice/public-docket, slice/docket-documents, slice/docket, slice/docket-inbox, slice/docket-signing, slice/case-checks, slice/reevaluation, slice/project-stances, edge/words, ui/case, ui/document, ui/published, app/plane. (slice/case-signing, slice/case-preparation, slice/success-records changed in their test worlds: ci.)
4. After a fresh merge of origin/main: `canon package-keys --check --since origin/main`. Then the pull request from body.md; the ids in ids-final.txt are closed by its number.
5. After it lands, Arch: "(not built yet)" out of 6mfsp9, vkn739, k8jkfx, ks0v6g, 4wkpe7; the hold out of the handoff.

## Raised
A flaw notice on slice/renditions `ContainerCarried` (notice-archive-names.md): names of files, folders and comments in an archive that wasn't public go with a case unasked. Not mended here: the look at them needs slice/case-evidence and the pages of a case. On a docket the question on the whole document now names them.

## Doubtful, for a reader
1. Nearest to a wrong expectation: on-word cases with a redacted copy (that it goes with no `source_protected`, not `waiting` after w.settle()); docket-photo's equal digests for the same areas marked in another order, and `files.down`; docket-word's regular expression over the drawn field (`printedHome` then `"stands":""`).
2. `pointsToOriginal` is quiet wherever a member's word stands, as the paper has it, also where a member typed a private link into "where it came from" while an office gives the original.
3. An area marked for a docket counts as a mark: a case prepared before it has to be prepared anew, though its copy is the same.
4. `original`'s address is held to http(s) by the format; every address that `isWebAddress` lets through fits it.
5. A photo not public, with a face covered but no address, still counts as `covered` (as before).
6. The entry's `archived` link may lead to an uncovered original of a private-link page that the team had archived. As before.
7. The order of bars changed a little: all of the document's first, then the filing's own.
