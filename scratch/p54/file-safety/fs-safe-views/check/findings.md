# Findings of the blind check of claude/fs-safe-views (63c832b03)

Probes: check/p (probe.cases.ts, p2.cases.ts, p5.cases.ts), run in workerd over the package's own test world.

V1 defect. packages/intake/safe-views/src/view.ts:390-402 (drawPages), 424-436 (drawPicture); src/derived.ts:48-56 (putting); src/forget.ts:13-21.
 After the longest wait (the scanner's drawing, or redrawn) the bytes are put without asking again whether the file is still there. A document expunged, or an item forgotten, while its view is drawn has its picture put into storage AFTER the removal, and it stays an hour: putting sets loose_from to now + HOUR, forget lowers it only for digests a view row already names (none while being made), and end() deletes or finds no row and lowers nothing. Probe: held after settle, and still 50 minutes later. The branch's own case hides it by passing 2 hours.
 Breaks: contract head "forgotten" ("what was being made for it is kept no more. Its bytes go at the next run of view-clear"), "asked for again after every wait, before what the wait brought is told"; CLAUDE.md "told or kept"; 2tmbhk. The like in file safety: copy.ts rebuild puts and keepCopy returns at !isStill, leaving a copy of an expunged document an hour, though forgetDocument promises the next run.

V2 defect. packages/intake/safe-views/src/view.ts:162-163 (case "none").
 A document whose stored bytes now read as a kind with no view is answered `kind_not_shown` with no digest taken and judgeBytes never asked, on a look and on an ask. Probe: a PDF with a made view, its bytes replaced by zeros of the same size: { view: none, why: kind_not_shown, use: released }; the made view is hidden, the file stays in use. make() knows this ("The same bytes are always of one kind ... others were read"); the look doesn't.
 Breaks: contract head ("made: ..."; other bytes are said as file_altered and judged), NoView's own words for kind_not_shown, e7qaa1. Same on main before; moved unmended.

V3 gap. packages/intake/safe-views/src/kinds.ts:72-90 (textOf).
 A text over 4 x 262,144 bytes is not checked: bytes that aren't the file's are shown as "the file's own characters, as they are", and judgeBytes is never asked. Probe: 1.2 MB of "a" replaced by "b" answers view text "bbbbb", the file in use. The contract's head and ViewShown make no exception for a long text; only a comment in the code does. Breaks: head "A look at cells or characters that reads other bytes than the file's", e7qaa1.

V4 gap. packages/intake/safe-views/src/view.ts:441-453 (opened), src/derived.ts:146-151.
 The bytes are read piece by piece after the only ask; each read is a wait, and nothing asks again. Probe: after safeViewBytes answered, the document is expunged, and the first 8 MiB piece is still handed out. The same for one limited, and for waitingViewBytes. Breaks: contract head, "in every item that takes a context. Either is asked for again after every wait, before what the wait brought is told". (openOriginal and safeCopyBytes of file safety do the same, but promise less.)

V5 defect. packages/intake/safe-views/src/derived.ts:176-181 with src/view.ts:373-374 (end, !isPut).
 view-clear deletes the derived_file row of a digest another making has announced (putting) and not yet put. That making then puts the bytes with no row. If its own view is forgotten before it is made again, nothing knows of the bytes, and no run ever removes them. Probe: two documents of the same bytes, the first expunged and cleared while the second's view streams, then the second expunged: the picture is still held 3 days later. Breaks: 2tmbhk; tables.ts "Every derived file put and not yet removed"; startSafeViews "view-clear removes the views' bytes that no row names". file-safety's derived.ts/copy.ts has the same shape.

V6 defect. packages/intake/safe-views/src/derived.ts:72-130 (putStream).
 Where a stream breaks off, or a part or the completing fails, after beginFile, the upload is never abandoned (abandonFile is not used). Probe: a view cut off after 10 MiB makes one multipart upload and no abort, also after the document's expunging and two days of runs. Up to five tries each leave one. The parts of an expunged document's pages stay until the platform drops them. Breaks: kernel/store deleteFile ("the caller first abandons every open upload of the digest"), 2tmbhk. Moved from main unmended.

V7 standard. packages/intake/safe-views/test/workers/views.cases.ts:358, "the storage failing is said, and nothing is taken for an empty file".
 Its last lines prove, through verdictNotes, that file-safety notes no structure of a file it couldn't read: that is file safety's promise, moved out of its tests, where nothing shows it now. The citation above it, tn6g84 (only the bytes leave the team for an outside tool), is of neither half. Breaks: 2nzkzj, c5whws, jjnbmj, gjgwft.

## From the account

A1 gap. docs/engineering/slices/port/owed/fs-safe-views.md, "Owed by others".
 Two contracts this cut made false are neither listed there nor given a notice: packages/slice/content/contract.ts:8-9 (a document's files "and the safe view of them, are `intake/file-safety`'s") and packages/intake/captured-files/contract.ts:257-260 (`rawFiles`: every other package reads captured bytes through file safety, "which answers only for a file it has released", untrue now that `viewedFiles` gives them unreleased to intake/safe-views). Breaks: BUILDERS.md rules 6 and 7 as the task states them, xh1y8s.
 (The page's point 3, "found missing in either order", is not so where the view is forgotten first: V5.)
