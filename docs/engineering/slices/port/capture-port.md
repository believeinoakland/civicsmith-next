# `intake/capture`: the port

22 December 2026, branch `claude/s-capture`. Every item of the contract is bound. The package type-checks, Biome is clean and its tests pass; the eight packages whose contracts import it type-check. `origin/main` was merged in twice; the conflicts were in `BELOW.md`, `kernel/record`'s `CLAUDE.md` and `kernel/provenance`'s test support, and each keeps both sides.

**Not tried against the real thing:** the network, the browser and the bucket's failures are stand-ins; storage and R2 are Miniflare's. The first installed copy should try one page, one large file, one archive and one upload in parts.

## Tests
- **Now 101:** 94 cases in workerd over the real store, ops, authority, credentials, record, provenance, scheduler, fetch, looks and item catalog, and 7 in Node. Waits run on a clock of the cases' own.
- **Kept, by behaviour: about 210 of the old 849** (`capture` 369, `acquisition` 348, `capture-requests` 132), triaged by title, so an estimate, and written afresh against the contract: archives (unclear, nested, links, over a limit, taken up again), uploads in parts, second sightings, shells and rendering, parts and reuse, links and verdicts, the held list and hidden questions, set-aside, release, requests and their retries.
- **Dropped (about 640):** what `intake/fetch` now owns and tests (governor, Memento, Drive, attestations, credentials), what `intake/acquisition` and `found/profile` own (reading, titles, CSV by name, encodings), routes and field declarations, sentences, one instance per storage, step timings, the picker's caches.
- **New:** a limited document present and absent in every answer and count, bytes held in confidence and then fetched publicly, a hold on each expunging, a copy whose reader may not see its original, an address cut everywhere (every table is searched for it), a purge, two captures at once, and a capture stopped at every single use of the bucket and finished after a restart.
- **No case of its own:** the codes of starting that are ops' or the scheduler's, `linkFrontier` and `adjacentFrontier` by name (tested through the log's frontier), and a grade note's `owed` once a timestamp is in.
- **Faults the tests found:** a signed-in call took up parts with no end; a call the platform ended left no alarm set; a file dropped by a refused act waited for the next alarm; two requests that ended in one instant could be told in the wrong order.

## Contract changes
No code uses these items yet.

| Item | Change | Reason | Users to tell |
|---|---|---|---|
| `INFORMATION` | is a `BundleType` as well | the root could not bind it with the record | the composition root |
| `CAPTURE_READINGS` | new | `slice/export` needs one from each package whose rows travel | the composition root |
| `startCapture`'s detail | `code` is now `packageCode` | it overwrote the refusal's own code | the composition root |
| `CaptureStart.demandKnown`, `KnownDemand`, `demand_kind_unlisted` | new | a lawful demand's kind is checked against the profiles (`9vk4q9`; `integration-below7.md`) | the composition root; the edge needs words |
| `approveRedaction`, `Redaction.approved`, `documentsGone` | `OriginalKept`, `original_open`, `custody_unproven`, the hold's codes, `stillHeld` and `how` are gone: the original stays as it is | Bob's answer of today (`8rmqvz`, `xq84nv`; item 351 (c)) | `intake/sources` and `slice/operations`, whose comments still say "given up for its redacted copy"; the edge |

## What the composition root gives
`INFORMATION` to the record; `newerDocuments` to the record's reader; the forgetters of file safety, acquisition, sources and the slices (capture itself calls `intake/fetch`'s); `CAPTURE_READINGS` to the export; `CAPTURE_ITEMS` to the catalog; the kind `links_to`; the profiles' readers.

**Port #4's packages:** none must change. `slice/operations` and `slice/following` follow what they ordered by `requestsUnder` and `requestsEnded`. The archive worker's client goes in one place, `src/archives.ts`, at `over-inline-bound`: today such an archive is held whole and says `needs_memory`.

## Decisions, with their tradeoffs
1. **A document's bundle holds only neutral words;** names and addresses are in capture's own tables, so that an address can be cut out of them. *Tradeoff:* the record's own views show no name.
2. **Every address capture is one request row,** claimed for 15 minutes. *Tradeoff:* a call the platform ended is taken up a quarter of an hour later, against two calls doing the same work.
3. **An answer waits 8 seconds, a signed-in call up to 10 minutes.** *Tradeoff:* a slow page needs a second look.
4. **A failed source is asked again after an hour and a day** where a member asked for later, a run or an act; in a member's own call it is told at once.
5. **A source with no strong ETag is read whole in one run,** of up to 10 minutes. *Tradeoff:* a very slow large file from one can fail, against joining two versions.
6. **HTML over 26,214,400 bytes is held as a file,** not a page. *Tradeoff:* no links or parts, against running out of memory.
7. **A page asked for as seen that no browser can show is filed as served,** saying so; a shell never is.
8. **A link's target is `superseded` only where watching found a change;** furniture seen on one page alone stays undetermined. *Tradeoff:* more "cannot tell".
9. **Retiring a document removes the links to it first:** a page's link is no citation (`gse9ge`).
10. **Files a purge orphans are found by a daily sweep.** *Tradeoff:* the alarm wakes once a day while files are held.
11. **A call made for a member who is away is refused by a throw** where a function here would write or fetch, as the record does.
12. **`found/formats` is a new dependency,** to tell a file's kind by its bytes. A CSV is held to the text limit.

## Notices taken
`nwyneesnx`, `ntkkahrfx`, `n8nf2vd9x`, `ndzcj3xan`, `njfa74pmr`, `n0m565jz4`, `n9e4rfk46`, `njdrzrhq5`, `n6f3b4ynw`, `nf8801v3d`, `n40zesrgg`, `nkmfmp6ba`: met, to be closed with the pull request.

## Left open
- **`n8hbkyrtj` (`72kdx3`; item 351 (e)):** the member who brought material in may limit it *afterward*, while nothing outside the projects they name rests on it. `kernel/record` restricts a bundle only as it is created, so it comes first there: an item that restricts a held bundle, and answers what outside those projects cites it. Capture then adds one act beside `openToTeam`, over the document and the files cut from it, and `intake/fetch`, provenance and the log need nothing. *Tradeoff of waiting:* until then a document filed openly by mistake can only be expunged.
- **`n563rcrbp` (`3r3zkk`, `f79d4s`; item 348 (b)):** a site with only `http` is fetched, marked, and graded no higher than an archive's copy. `intake/fetch` still refuses it, so capture cannot. Once fetch says that a connection was unprotected, capture lowers the letter in `earnedBy` (`src/grade.ts`), and `GradeNote` must say why. Item 348 (a), a failed attempt shown to the whole team, is met by the look.

## Questions
- **Technical, on `gse9ge`:** does a `links_to` edge count as a citation that stops a retirement? *Recommended, and built:* no.
- **For Bob:** none new.
