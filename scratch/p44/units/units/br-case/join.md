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

# The second join (1 January 2027): origin/claude/br-rest-joint (main, the walk's joint, three screen units) into claude/br-case. NO test run
| Where | The case | The other | Now |
|---|---|---|---|
| slice/case-checks src/cited.ts, a duty's due day | the project's own papers give it (`stated`, in the pin too) | none where no paper was found to give it (`isDueUnfound`, `isDayUnshown`) | both: the event is asked by the project's own sight, else the call's; the day is then `null`, in the pin as well |
| there, `eventSaid`, `derivedMark` | by the project's papers (`ofProject`) | a day not found isn't known, and marks | both; the mark of a duty's event has it too |
| slice/case-checks src/event-apart.ts, ended.ts; slice/case-evidence src/duties.ts (no conflict shown by git) | another day in a paper not shown: "a record not shown disagrees" | a day not found is no paper's | a day that no paper gives, on either side, is no conflict; `asOwn` takes the project's own `isDueUnfound`. For a reader |
| src/timeline.ts, ended.ts `endFound`, norm-answers act.ts, success-records | | | joined by git, read: right (`actToldApart` goes by `ends`, none of a day not found) |
| substrate/norm-binding | `adoptionsBy`, `MayEnd` | a standard binds no longer whoever issued it | joined by git; no new case of the branch has a standard issued by the body it asks of |
| app/plane package.json | found/rule-questions | found/recognisers too | both |
| ui/document CLAUDE.md | photo-docket test | keeping test | both |
nq8hwq8z2 is whole: `readExtent` gives a place's name by `readable` (found/passages src/ref.ts), and `asRead` keeps that; the case of material.cases marks "¶2", which its place bears out.
Type-checked each alone, clean: norm-binding, norm-answers, success-records, case-facts, case-judging, case-evidence, case-checks, case-preparation, case-signing, filings, docket-documents, renditions, question-reading, app/plane, edge/words, ui/case, document, matter, published, tool/case-checker.
For the runs besides: slice/case-checks day-unfound, slice/success-records day-unfound (both come with the joint), case-evidence duty-apart.
