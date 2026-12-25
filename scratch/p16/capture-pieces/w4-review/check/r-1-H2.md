# capture, reading 1, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/redact.ts:426-463; src/filing.ts:259-270 and 629-638; src/grade.ts:171-172
- Source: contract.ts:2947-2950 (approveRedaction: the copy "tells nothing else of an original its reader may not see"); contract.ts:531-532 (GradeNote.by is null for a letter the record computed); canon 72kdx3 (limit the material itself, "not only the identity of who gave it"), canon ebkgzt

SERIOUS. A redacted copy opened to the team tells everyone who received the confidential original. Three places carry it: (a) `grade.by`, because `grade_kept` keeps `letter_by` and noteOfArrival returns `{...grade_kept, rests: "original"}` whole; (b) `HeldCapture.askedFor`, because `askedFor: "as_its_source"` copies the original's PURPOSE rows with their asker onto the copy; (c) `weighing.by`, because the original's weigher is written on the copy. Probed: ann brings a file limited to TIPS for a team question and hands it to bo. bo redacts it and approves the copy with `copyTo: "team"`. dee, for whom the original answers `document_unknown`, is told of the copy `grade.by: "ann"`, `weighing.by: "ann"` and `askedFor: [{question, asker: "ann"}]`, though bo made and approved it. When the original itself is opened, "who brought it in" is announced first (`OpeningTells` "receiver"); approving a copy gives no such warning. The grade and the purposes are clear breaches. For the weighing, the contract does pass on the original's weighing, so only its `by` is in question, and test/workers/removing.cases.ts:444 asserts `by: "ann"`.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/expunge.ts:229-237 and 340-346; src/archives.ts:267-277 (used by src/held.ts:256-270, src/filing.ts:329, src/limited.ts:424-430)
- Source: contract.ts:2981-2985 (DocumentExpunged.stillHeld), 3115-3124 (holdersOf returns the documents that hold those bytes now, an archive included), 3398-3405 (CAPTURE_ITEMS), 1295-1299 (HeldOpenly); canon 3d7khy, 25dvvb, etn4a5

SERIOUS, though it takes an unusual sequence. An archive stops counting as a holder of a file's bytes once the document cut from it is expunged. `entriesHolding` finds archives only through documents that still have the digest, and the fallback in `notHomes` needs a surviving shared home or a waiting file. Probed: cy brings an open zip with x.txt, filed as F, and F is expunged as confidential. The zip still holds the bytes, yet `holdersOf(digest)` goes from [F, archive] to []. Then: (1) ann uploads the same bytes limited to TIPS and is answered `captured`, not `held_openly`, though the team can still read them in the open archive. (2) bo uploads the same bytes openly and expunges that document as `unlawful_to_hold`. His `stillHeld` is empty and the archive's holder gets no To-do on that ground; cy has only the earlier `confidential` item. So unlawful bytes stay in the archive, and both the member and `intake/sources` are told nothing holds them.

## H2-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/links.ts:294-327 and 346-377
- Source: contract.ts:2192-2200 (LinkVerdict, VerdictBasis); canon 216a0t, c3bj1m, nqys0w

Two promised answers about a link are never given. No code writes the verdict `superseded`: `pointedAt` returns `contemporaneous` or null, and `writeVerdicts` otherwise writes `undetermined`. A watch that answers `false` (a change was found between the page's retrieval and the only held copy) is treated the same as `null`, so a copy known to be a different version reads as `undetermined`. No code writes the basis `archive` either; the comment at links.ts:295-296 says that route is not asked. So the third of the canon's four routes is missing, and `nqys0w` (offer the held capture labeled as a different version) can never apply.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/rebuild.ts:90-103
- Source: contract.ts:223-225 (captureRebuild: every file a document holds is told of again "as it was before"), 3225-3229 (FileArrived: the name it came with, and when)

In a team's copy put back, a page's parts are not told of again as they were. `giveAgain` gives each part to the feed with `name: null`. When the part first landed it was given the name from its address (`writePart`, src/plan.ts:310-320, and `insertOther`, plan.ts:398-401, both by `nameFrom`). So `filesArrived` answers another `FileArrived.name` for every part after a restore, although the address is still in the row. The part's `at` (`fetched_at`) also differs from the instant first given (`state.instant()`).

## H2-5

- Marked serious by the checker: no (severity given: standard)
- File: packages/intake/capture/src/filing.ts:92
- Source: canon 253mer (a comment never carries process), canon t0er24

The comment on `Filing.observed` says "as each route has it (R1's table, section 3)". That points to a working paper of the build which is not in the repository. It is process text, and a reader cannot follow it.
