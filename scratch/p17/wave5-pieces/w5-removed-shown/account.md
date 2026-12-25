# w5-removed-shown, the account

**State.** Written, checked and pushed on claude/w5-removed-shown, built on claude/w5-document-deletion at 4ed9f131f. No pull request. Only the landing waits, for claude/w5-publication and then claude/w5-document-deletion on main: left.md, beside this file. The unit's page: docs/engineering/slices/port/owed/w5-removed-shown.md. The commits named "wip" were pushed by something other than this worker, so they weren't squashed.

**Done.**
- slice/public-docket: `why` on an order's stamp (or the order that withholds that entry); the entry `response_withdrawn` with `WITHDRAWN_RESPONSE`. No order over the same words reaches the fixed words; an entry dated before the day it states is `entry_misdated`. Its comment says that nobody places one until slice/docket does.
- slice/publication: `removedFrom`, `RemovedFrom`, `RemovingStamp`. `CaseFile.deleted` was there.
- slice/public-read: `CasePage.removed`; `caseFile.filesDeleted`; `LaterMissing` as `laterMissing` on the page of a case, docket, entry, feed (and its text), seals, each case listed and each answer to a question; on files and fingerprints the cases it holds for; `putBackAt` on a fingerprint found nowhere. `readPulledPage` reads all of it and refuses a `removed` that disagrees with the page's own stamps or editions.
- ui/published and edge/words: all of it drawn, looked at in Chromium at 1200 and 390 pixels on given readings (case, docket, list), beside the design's drawings, which have no place for these notes; ui-drawings.md says where they stand. The row of OWED.md on an order's note is met.
- Both papers left splits/contracts.

**Tests.** `pnpm check` of the five packages passed but for one case of slice/publication (publish.cases.ts, "a case whose file would list more than a manifest holds"), which ran past the time the object is given while the machine was at a load of 19. That file passed alone, then the package whole. All packages type-check; biome clean; key lists right. New: `removedFrom` through order, destruction, end, withdrawal and deletion (publication); every page and file in a copy put back, and after it is settled (public-read); two cases in ui/published. The rest are lines added to cases that were there.

**Contract changes beyond the papers** (users in the page, "Must act"):
- `filesDeleted`, not `deleted`: every reader tells a deleted edition by `deleted` in `caseFile`. The papers of slice/import (wave 9) name `CaseFile.deleted` of a page.
- `laterMissing`, `putBackAt` and `removed` are new fields of format civicsmith-public/1, in place: nothing is installed (item 372 (6)).
- A file's tag is its digest still, but a digest of both while something later may be missing, so that whoever holds the file is told.
- The words of `edition_unknown` now say that no such edition is held here: a copy put back may lack one that was published.

**Must act:** slice/import (twice), app/plane (say `laterMissing` beside a served file, as a header), ui/entry (say it beside each case on the front page). Until app/plane does, the door knows it of a file and the reader isn't told; nothing is installed.

**Notices this meets,** to close with the pull request's number: n2vk7fsz0, n3vg8j359, npjqhxfv2, njxj772mg, n91sf3k3j. Also the notice that the merge of claude/w5-publication will raise on slice/public-read, `PublishedEntry`.

**Technical decisions, with their tradeoffs.**
- `removedFrom` is asked for the case's page alone; lists and a question's page give the stamps, which say what was taken and why. Tradeoff: there "conclusions unchanged" and the next edition are one step away.
- `next` passes over an edition from which anything at all is taken. Tradeoff: a later edition with one sentence withheld isn't recommended, though it may serve.
- A pulled page's `removed` is held to its own stamps and list, not worked out again. Tradeoff: a page that leaves out one of several stamps from `removed` is read; the stamps beside it still show it.
- In the evidence, the note stands where the order names the document by the fingerprint this edition states, or by its file's path. Tradeoff: named under its other fingerprint, the file's link stays, and the door answers with the order.
- "Something later may be missing" is said by one sentence for both states, with when the copy was put back, or the last edition and entry published. Tradeoff: strangers learn the day of a restore.

**Questions for Bob.** None new. `qpbfggyy6` is open: built as its recommendation has it (option 1). Option 2 would be one check in slice/public-read, where `src/later.ts` is asked.

**For the canon:** `wp95fe`: of its four, only slice/import's telling is left.
