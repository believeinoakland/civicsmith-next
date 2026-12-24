# capture, reading 1, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/filing.ts:454-469 (the `same` test and `receipted`), 485-499; routes: src/uploads.ts:96-120 and 310-332, src/received.ts:136, 252, 300
- Source: contract.ts:1161-1165 (`from` is "kept as their statement") and 1175-1179 (`copy` "is kept as stated, on the arrival's receipt"); canon 170x29 (the statement is kept as the member's words), 5ybmez (a pulled knock's source is identified by the knock's receipt), y8kt8x (custody and attestation), 3gq50j (the file's fingerprint and the headings dropped are kept), d69vjg

SERIOUS: what a member states of a second bringing of the same bytes is lost for good. A second sighting gets no provenance receipt when an earlier receipt has the same route, source document, signed-in flag, protection, letter, member and address. The comparison ignores what was stated, and this package's `arrival` row has no column for any of it (tables.ts:97-147), so the statement is held nowhere once `spendUpload` removes the upload. Case 1: ann uploads a file `given` by "Alice, in hand" at letter B, then uploads the same bytes `given` by "Bob, in hand" at letter B. finishUpload answers `already_held`; "Bob" and his custody words are in no row and no receipt, and nothing tells ann. By the same rule these are lost too: for `in_person`, a second madeAt, device or setting, custody and attestation; for `own_browser`, a second began, means and CopyStated (as_sent or as_shown, takenAt, what was left out); for a pulled knock, the second knock's receipt id, where one member pulls two knocks of the same bytes; for a file in two teams' editions at one address, the second publisher and edition; for a register's part brought in again with the same rows, the new file's digest, its instant and the headings dropped. The arrival row then shows only that another arrival came. Found by reading; no probe was run. test/workers/filing.cases.ts:263 asserts that a like second bringing has `receipt: false`, and no case varies the giver.

## H1-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/filing.ts:485-499 (`oweAttestations` is called only where `receipted`) and 645-681 (`secondSighting` never calls it); src/steps.ts:311 and 404-415
- Source: contract.ts:803-807 (`captureAddress` takes "whether a public archive is asked to save the address too (`ArchiveSaveChoice`: the member's choice either way for this capture)"); canon 2vvmf0 ("the capturing member may choose either way for one capture"); `intake/fetch` `ArchiveSaveChoice` ("the capturing member's own choice for this one capture, either way")

SERIOUS: a member's explicit choice to have a public archive save the address is silently dropped when the capture turns out to be a second sighting. Example: ann captures an address with `archiveSave: "declined"`, or with `team_setting` while that is off. Later she captures it again with `archiveSave: "ask"`. If the page is unchanged there are two paths. Same bytes: `same` finds her earlier receipt, so `receipted` is false and `oweAttestations` is not called. Source says unchanged: `fileUnchanged` goes to `secondSighting`, which has no archiveSave parameter at all. Either way no save is owed or asked, `grade.owed` doesn't list `archive_save`, and she is answered `already_held` with no sign that her act did nothing. The same holds for `askForCapture`, and for a StandingOrder whose member chose "ask". A stable public page is the ordinary case, so the choice works only where the bytes changed or the capturer has no earlier receipt there.

## H1-3

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/advance.ts:150-156 (`giveUpOn`), 118-123 and 206-211 (`died`, `stumbled`); src/outcomes.ts:155-160
- Source: canon 9vj5qy (a fact about the team's copy is never one about the source), cx8aw6, e7qaa1; contract.ts:710-725 (`NotCaptured`: "why, as `intake/fetch` says it") and 699-703

SERIOUS, though rare: a failure of the team's own copy is recorded and told as the source's failure. When a request's calls were cut off, or threw, three times in a row, `giveUpOn` ends it with `notCaptured("source_failed")` (reason null) and records a look with the condition `source_unreachable`. The function's own comment says why it happens: "what it asks for may be what ends them". The source may have answered each time: `row.served` may already hold its whole body, with the calls dying while the file is judged, rendered or filed, or a defect here throwing. The member reads that the source failed, and the log of looks says for good that it was unreachable at that instant (`at` is then taken from `served.observed.at`, the instant it did answer). `BrowserStopped` exists so that the like fault of the browser "says nothing of the source"; here there is no such code, and the source is blamed. A sweep or watch that counts its own failures would count this as one.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/rebuild.ts:98-107 (`name: null` for a part) against src/plan.ts:310-320 (`writePart`) and `insertOther`
- Source: contract.ts:282-284 (`captureRebuild`: "Every file a document holds is told of again (`filesArrived`), as it was before"); contract.ts `FileArrived` ("the name and media type it came with")

In a team's copy put back, a page's parts are not told of as they were before. When a part is taken up, the feed gives it the name read from the end of its address (`nameFrom`), and only a `served_page` has none. The rebuild gives every part `name: null`, though the part's address is in its row and gives the name again. So `intake/file-safety` receives the same file without its name in the copy put back.
