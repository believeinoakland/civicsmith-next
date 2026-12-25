The contracts of the pieces that `intake/capture` is divided into, on paper, before any code is written (`docs/engineering/slices/splits/ORDER.md`, wave 4; harvest map §6 items 525, 528, 529, 530 and 532). Documents alone: nothing under `packages/` changes.

## What it does

- **Five pieces, not the four that were drawn.** With all it must promise, `intake/capture` measured 102,445 bytes, so the bytes of what is captured were cut out beneath it:
  - `intake/captured-files`: each captured file, whole or in parts, its kind and limit, which document names it, and when it is cleared;
  - `intake/capture`: the one act by which a file becomes a document, how each copy arrived, its grade and how its source stands;
  - `intake/gathering`: the routes by which documents are brought in, requests, pages and archives;
  - `intake/review`: reading a captured document over, setting it aside, and releasing it;
  - `intake/withholding`: limiting, redacting, cutting an address back and expunging.
- **New in the contracts:** by which route a document came and whether a redirect led there (`CopyServed`); a list of an archive's files for no caller (`filesInArchive`); when a document went out of use (`outOfUseSince`); who captured a document and what was done to its standing since (`documentStanding`); the origins declared of it (`originsDeclared`); our own stops told apart from a source's failure; forgetting the requests an act made (`forgetRequestsUnder`); and a hold on files that is each piece's own (`FileHold`).
- **What is owed**, by whom, and what the writer of each piece must know: `docs/engineering/slices/port/owed/w4-capture-contracts.md`.

Sizes in bytes, measured as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `intake-captured-files.ts` | 25,703 | 27,121 |
| `intake-capture.ts` | 84,689 | 88,300 |
| `intake-gathering.ts` | 78,328 | 81,123 |
| `intake-review.ts` | 61,280 | 64,088 |
| `intake-withholding.ts` | 59,269 | 61,244 |

## How it was checked

By script, each of the source's 293 items stands in exactly one paper, six of them divided among several; 220 are word for word but for the handle's name. A blind check found 18 things, all mended. After `main` was merged in, with no conflict, the five papers were type-checked against main's contracts, those of `intake/attestations` and `intake/fetch` as changed there among them: no error in any of the five. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once a piece lands is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`intake/capture` is divided in five, and the bytes of what is captured are `intake/captured-files`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) `captured-files` stands beneath the four and knows a document by its id alone. *Tradeoff:* one package, start and canon entry more, and capture is still only 1,700 bytes under the limit. (2) `intake/capture` alone writes documents to the record; review and withholding ask it to. (3) A file whose last name was let go is cleared at the next run; one kept and not yet named, a day later; to name one cleared meanwhile throws, so nothing is filed without its bytes. (4) Who asked for a document is kept with its arrival, so that it is still known in a copy put back. (5) A stop of our own is never told as the source's failure, and waits an hour, then a day, as a failure does. *Reading.* (6) A stranger's note, and an account's words with their signature, stay behind in a reduced copy, all of them, since nobody judges which name somebody. *Reading* of item 556 (f). *Tradeoff:* innocent words stay behind too. (7) A run's request asked for again signed in, after a refusal, is told again as it ends. *Reading.* (8) Where a limiting is refused after links were fitted, the whole act is undone.

## Questions for Bob

None.

## Left open

- Before the code lands, the users of capture and the tests' worlds take the new handles and starts, as wave 3 did it, or `main` doesn't compile. The order is in the page.
- `ORDER.md`, `splits/README.md` and `splits/capture.md` still say four pieces. What changes in each is in the page, and so are the canon's entries.
- `kernel/store` has no export class yet for a table that goes in a complete copy and not in a reduced one. Until it has, both tables of (6) are declared never exported. No complete copy can be made yet, so nothing is lost.
- `intake/gathering` and `intake/capture` take two checkers each.

## Known faults

None in the papers. Three of `main` are mended in the papers' words, and each stays until the code of its piece lands:

- `nee07ts06`: a capture that Civicsmith's own calls broke off is told as the source's failure.
- `n9n5sk9q0`: `digestsOf` answers "not worked out yet" for good of a source that was never captured.
- `njh20b4hs`: that a source went back to an earlier text may go untold where only an archive shows it.

## Notices

None is closed by this pull request. The 15 open on `intake/capture`, `gathering`, `review` and `withholding` are closed by the pull requests that bring the code.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
