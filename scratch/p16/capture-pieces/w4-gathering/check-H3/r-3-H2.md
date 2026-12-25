# capture, reading 3, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/grade.ts:227-236 (attestationsShown); told through src/grade.ts:221 (coAttested, owed) and src/release.ts reviewed/attestationsOf (reviewForRelease)
- Source: contract GradeNote ('whether the capture is co-attested, and which attestations are still owed'), HeldDocument.grade, reviewForRelease ('its attestations by kind and outcome'); canon yevgcz, e74h97, cx8aw6

SERIOUS (somebody is told something false). Whoever can see a second home of the same bytes whose readers differ is told that an open document has no attestations and that nothing is owed. attestationsShown returns null as soon as one other home the caller sees is not seen by every reader of this document, so gradeNote falls back to `coAttested: false, owed: []`, and reviewForRelease answers each attestation `held: false`.

Shown by probe: ann holds bytes limited to a project, and dee fetches the same bytes openly. On the open document dee and cy (who can't see the limited one) read `owed: ["timestamp"]` and attestation kinds `timestamp` and `archive_save`. ann reads `owed: []` and `timestamp` alone.

By the lines (not probed with a real token): once the open document's timestamp and archive copy are held, ann still reads `coAttested: false`, `held: false` and the caution `neither_co_attested_nor_corroborated`. She must rely on that review to release crucial material.

The suppression protects nobody: the caller already sees both homes, and fetch's attestationsOf already leaves out what the caller may not see.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/expunge.ts:247-265 (remainsOf), with src/redact.ts:364 (approval empties `copy`)
- Source: contract documentsGone ('the documents that held its bytes too as it was removed and hold them yet, counted as `holdersOf` counts them'), CAPTURE_ITEMS ('a To-do for each document that still holds the bytes'); canon 25dvvb, etn4a5, 3d7khy

SERIOUS by the definition (somebody is told something false), though the case is rare. remainsOf only asks whether a kept STILL_HOLDER or GONE_APART.holders document still exists, not whether it still holds the bytes. An original counts as a holder through a redacted copy that waits (holdersOfBytes, `waiting_copy`). Once that copy is approved, the original no longer has the bytes: the copy's own document does.

Shown by probe: bo uploads a file with the same bytes as the redacted copy waiting on ann's original. bo expunges his file as unlawful to hold, then ann approves the copy. The To-do still names the ORIGINAL as holding the removed bytes and offers `expungeDocument` on it. `documentsGone().stillHeld` still lists the original. `holdersOf(digest)` lists only the copy's new document, and nobody has an item about that one.

So the member is pointed at the wrong document to destroy, the bytes that may not be held stay without notice, and the item never leaves by itself while the original stands.

## H2-3

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/cut.ts:156-157 (cutBeside only `if (!wholeElsewhere)`)
- Source: contract cutPaidAddress ('destroyed ... in every place that kept that very address: ... the addresses beside it (`adjacentFrontier`)'; 'then fetch and the log ... keep it too'); canon pv4be6

SERIOUS by the definition (a promised destruction isn't done, and somebody sees what they may not), in a rare case. When another member's public copy keeps the address whole, cutBeside isn't run at all, so the member's own cut document stays in IN_FOLDER under the folder of the longer address. adjacentFrontier then still tells every caller that the document came from that folder.

Shown by probe: ann's and bo's captures are of https://paid.example.org/results/word-in-path/list.html, with different bytes, and the folder row was written by hand as `place()` writes it. ann cuts hers back to https://paid.example.org/results and gets `wholeElsewhere: true`. For dee, adjacentFrontier answers https://paid.example.org/results/word-in-path/other.html with `foundIn` = ann's document. The path words just cut out of that document are tied to it again.

Where only the query is cut, the folder is the same as the kept address's and nothing leaks. In the `wholeElsewhere` case the contract lets only fetch and the log of looks keep the address. The cut documents should leave their folder in either case, and only the removal of the BESIDE rows for the address should turn on `wholeElsewhere`.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/contract.ts:456-459 (WORDS_MAX, WordsMalformed); src/limited.ts open() and limitToProjectsRun, src/release.ts reasonOf/enter
- Source: contract WORDS_MAX and WordsMalformed; canon xh1y8s

The contract says a member may write up to 2000 characters 'with any act here', and that `words_malformed` means blank or longer than WORDS_MAX. openToTeam, limitToProjects, releaseDocuments and retireDocument take only one line of at most 500 characters, because the record holds the reason to one sentence.

Probe: a two-line reason is refused `words_malformed` by openToTeam, limitToProjects and releaseDocuments. A release reason of 500 characters is taken and one of 501 is refused. One of 600 is refused by openToTeam and limitToProjects. retireDocument shares the release's path (by reading).

A member who wrote two short lines is told that the text is empty or too long. Neither the limit nor the one-line rule is in the contract, so no screen can state it beforehand.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/acts.ts:207-208
- Source: contract NotPosted and corroborateCopy; canon xh1y8s

corroborateCopy refuses a posted copy that was retired with `not_posted`. The contract gives that code three meanings only: the copy was not fetched from its publisher or an archive, it is limited to projects, or it is the document itself. Shown by probe: a document fetched from its publisher, released and then retired answers `not_posted`. The reason given is untrue of that document, and the contract doesn't say that a retired copy can't be matched.

## H2-6

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/still.ts:77-85 (`cutOff`)
- Source: contract HolderTold, holdersOf, CAPTURE_ITEMS; canon etn4a5, xh1y8s

For bytes removed as unlawful to hold, the item is addressed to the owners of the projects as well when its holder has left every project the document is limited to but is still in the team. The contract says the item is 'addressed as `HolderTold` says', and HolderTold turns to the owners only once the member has left the team. holdersOf, which intake/sources uses for the same telling, answers the member alone, who can't see the document. The two answers differ, and the contract states neither the extra addressees nor that they are for one ground only.

## H2-7

- Marked serious by the checker: no (severity given: standard)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/tables.ts:86-87; written at src/filing.ts:538, 755 and src/limited.ts:509
- Source: canon 253mer (a comment says how and why), 8d8r8x (the coding standard), h6t7f0

The column `was_shut` of the exported table `document` is written in three places and read nowhere in the repository. Its comment ('It was limited at some time, so it was never published from its first day') is also untrue of a document that was open first and limited later, which limitToProjects marks so. It is dead state that would travel in every export and need a migration to remove once merged.
