# The case joined (claude/br-case, 31 December 2026)
From claude/br-15 at 8e21573acd (13 C, 6c, 15). Three merges, no test run:
1. 254a043468: claude/br-1300 (edb4b3bf15). No conflict.
2. 9d16cf8c41: claude/br-provision-out (8af6850509, which holds origin/main). One conflict.
3. 73695fbcbd: origin/claude/sm-b20-drafts (2845741d48). tools/world-drafts' tsconfig alone.
Type-checked, each alone: slice/norm-answers, case-evidence, case-checks, case-preparation, success-records, renditions, docket; edge/words; ui/document, ui/case, ui/published, ui/matter; app/plane; tools/world-drafts. All clean. `pnpm install --frozen-lockfile`: the lockfile stands as git joined it.

## What met, and how
| Where | The case | The other | Now |
|---|---|---|---|
| slice/norm-answers src/for-above.ts | `wordsHeld` (6c), imports `textAt` | `isKeptFrom` | both imports; the only conflict. `wordsHeld` gives a document's words and names no norm, so nothing kept from a project passes by it |
| slice/case-evidence contract.ts, src/pins.ts | the archive's timestamp (`overArchive`, 15) | `evidenceAlike`: what two readings rest on, without when each was read | no overlap. The archive that travels is in the pin (`container`, `beside`), so `evidenceAlike` tells two archives apart. A timestamp is in no pin: a token that came between checking and preparing moves `over` by the facts of the case (`made` in case-preparation `overOf`), as one over the file did |
| slice/case-checks src/bound.ts, kept.ts | untouched by 13 C, 6c, 15 | a policy kept to another project counts for nothing | as provision-out has it. slice/success-records doesn't do the same yet (rests.ts): unit br-hidden-record, item 8 |
| slice/case-preparation src/checking.ts | untouched | `rests: evidenceAlike(...)` | as it is; `CaseComposed` has no new member that `rest` would have to name |
| slice/renditions, slice/docket-documents | 15: an archive travels, and its timestamp with it | 1300: `carry(..., "docket")`, a photo's copy for a docket | a docket carries no archive (`container: null` in going.ts), so no timestamp over one is ever shown on a docket. Right as it is |
| slice/case-checks contract.ts, edge/words outside/screens.ts | words and comments of 13 C to 15 | 1300's, provision-out's | different lines; read together |
| ui/case src/ceremony-photos.ts | untouched | shows two of the photo's words | takes the mended words below |

## The small mend with it
edge/words `screen.document.photo-anybody-say`, `photo-anybody-area`, `photo-public-said`, `photo-docket-says`, and a comment in ui/document src/keeping.ts: a photo that is a response goes on a docket as it was sent, with nothing covered (`goesAsCarried` of slice/docket-documents: neither a response nor a reaction goes as a copy). The words had said that every marked address is covered there.

## For the runs
The packages of br-15, br-1300 and provision-out, each once; ui/document and edge/words also for the mend. Nobody but the writer has read the resolution and the mend.
