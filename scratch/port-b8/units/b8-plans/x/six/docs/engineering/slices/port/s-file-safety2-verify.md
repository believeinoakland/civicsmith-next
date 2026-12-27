# `intake/file-safety`, second round: verification

23 December 2026, on commit 9ac74f30 of `claude/s-file-safety2`. Read-only for code. The package's tests were not run again. Each probe called `structureOf` on made files in plain Node, and most were set beside the old `formats.mjs`; where a finding says low, it is for a file the team's Civicsmith fetched, with no other reason against it.

## V1 (defect)

- **Where:** packages/found/formats/src/openings.ts:80 (opensMail), read by packages/intake/file-safety/src/structure.ts:120
- **What is wrong:** A mail message that detection does not recognize is taken for plain text, so it is `checked` with nothing in it, and low, whatever it carries. opensMail asks for four usual headers within the first 16 lines, folded lines included; an ordinary delivered message (Received, ARC-Seal and DKIM lines folded over many) has fewer, and a message with three headers never does. It is recognized only if the server declares message/rfc822; served as application/octet-stream, text/plain or with no type it is low.
- **Evidence:** Probe: a message with Delivered-To, folded Received and ARC-Seal, then From, To, Subject, MIME-Version and an attached run.exe gives {state:checked, active:[]} for null, application/octet-stream and text/plain; declared message/rfc822 gives embedded_file. The old formatOf/readActive on the same bytes: eml, embedded-file run.exe. The old looksLikeEml takes three unfolded headers in the first 4,096 characters, `from` among them. An mbox file (first line `From a@b ...`) is low too.
- **Source:** ggtd9f; hwqetm; the task's (3): port what the old code read, and high until checked

## V2 (defect)

- **Where:** packages/found/formats/src/openings.ts:72 (opensRtf), read by packages/intake/file-safety/src/structure.ts:120
- **What is wrong:** A rich text file that starts with a UTF-8 byte order mark, or with more than 64 bytes of white space, is taken for plain text: `checked`, low, and the rich text reader never sees it, even when it is declared application/rtf. A file that begins `{\rt1` (which Word is known to open; the old code missed it as well) goes the same way.
- **Evidence:** Probe: BOM + `{\rtf1 {\object x}}`, 70 spaces + the same, and `{\rt1 {\object x}}` each give {state:checked, active:[]}. The old code gives rtf, ole-object for the first two, and text for the third.
- **Source:** ggtd9f; hwqetm; the task's (3)

## V3 (defect)

- **Where:** packages/intake/file-safety/src/mail.ts:72-90 (take)
- **What is wrong:** A file set among the words (`begin 644`) is missed wherever the reader believes it is in headers: after any line that begins with `--`, such as the usual signature mark `-- `, until the next blank line; and when the first line of the words looks like a header (`Note: the file is here`). UUENCODED is tested only once `place` is `words`.
- **Evidence:** Probe: words `Hello / -- / Ann / begin 644 run.exe ...` and words `Note: the file is here / begin 644 run.exe ...` both give active [] and `checked`, so low; the control `Hello / begin 644 run.exe` gives embedded_file. The one test of this puts a blank line before `begin`.
- **Source:** ggtd9f; contract ActivePart (embedded file)

## V4 (defect)

- **Where:** packages/intake/file-safety/src/mail.ts:39 (settle)
- **What is wrong:** Comments are cut out of a header without regard to quoted strings, so a `(` in one quoted parameter and a `)` in a later one remove the file name between them, and the attachment is not seen.
- **Evidence:** Probe: `Content-Type: text/plain; a="("; name="run.js"; b=")"` with `Content-Disposition: inline; a="("; filename="run.js"; b=")"` gives active [], `checked`. The old code, which looked for `filename=` in the raw headers, flags it.
- **Source:** ggtd9f; contract ActivePart (embedded file)

## V5 (defect)

- **Where:** packages/intake/file-safety/src/rtf.ts:49-62, 76-86
- **What is wrong:** A field's name is hidden by the words of a destination that a reader does not show: `{\comment PAGE }` or `{\footnote PAGE }` before `DDEAUTO` is read as the field PAGE. Only a destination marked `\*` counts as hiding the name, though the file's header says that a field that hides its name counts as reaching outside. A name in quotes (`"DDEAUTO" cmd`) also reads as no field, and the old code flagged that one.
- **Evidence:** Probe: `{\field{\*\fldinst {\comment PAGE }DDEAUTO cmd}{\fldrslt x}}` gives active [], `checked`; `DDEAUTO cmd` alone gives outside_reference. That Word starts such a field was not tried; it is reasoned from the format, where a destination's text is not part of the field's.
- **Source:** ggtd9f; rtf.ts's own statement (lines 1-2)

## V6 (defect)

- **Where:** packages/intake/file-safety/src/rtf.ts:15-24, 76-86
- **What is wrong:** Rich text that fetches from outside itself by means other than a field, a template or a subdocument is low, and nothing says so: a drawn shape whose picture is linked (`{\sn pibName}{\sv http://...}` with `pibFlags`), and a mail merge's data source (`\mmdatasource`, `\mmconnectstr`).
- **Evidence:** Probe: `{\shp{\*\shpinst{\sp{\sn pibName}{\sv http://bad.example/a.png}}{\sp{\sn pibFlags}{\sv 14}}}}` and a `\*\mailmerge` group with a data source both give active [], `checked`. The old code did not look for either.
- **Source:** ggtd9f; contract ActivePart (`outside_reference`: something it fetches from outside itself)

## V7 (defect)

- **Where:** packages/intake/file-safety/src/structure.ts:103; src/deeper.ts:426
- **What is wrong:** A GIF, WebP, TIFF, HEIC, AVIF, BMP, JPEG 2000 or icon is noted by the structure check as `not_flagged`, though nothing in it was looked at beyond its first bytes; before this change the note was `not_scanned`. The deeper check counts `not_flagged` as clean, so one on an uploaded TIFF can end clean with that part never done, and the original then opens in one step. Judging by source is a matter of the grade, and needs no such statement in the note. A JPEG and a PNG had the same fault already.
- **Evidence:** structure.ts:103 returns found("checked") with no limit; structureNoted gives `not_flagged`, why null; CLEAN in deeper.ts is [clean, not_flagged]. The old test r56-structure (R56 R6) states: the structure check of any image is not_examined, never clean.
- **Source:** 1qw1cd; 7e07pa; zxxqde

## V8 (gap)

- **Where:** packages/intake/file-safety/src/mail.ts:8, 45, 89; docs/engineering/slices/port/file-safety-port.md (§6 text (b))
- **What is wrong:** A mail's own HTML words with a script, an object or a picture from another host leave the mail low, and so do words that are encoded (base64, quoted-printable), which are never looked into; no reason, active part or limit says so. ggtd9f judges by source alone a web page, an image and plain text, not mail, whose active content is to be found by checking its format. The old code did not look either, and the report says so as its decision 5, but the §6 text says that mail is low `only where nothing in them could act and all of it was read`, which is not so. Either look into those parts (or have them high), or say it in the contract and in §6.
- **Evidence:** Probe: a text/html part holding `<script src=https://bad.example/a.js>`, `<img src=https://...>` and `<object>` gives active [], `checked`, limit null; so do a base64 text/html part and a base64 text/plain part whose words are a `begin 644` file.
- **Source:** ggtd9f; 1qw1cd (a limit is named, never silent); contract ThreatReason structure_unread

## V9 (gap)

- **Where:** packages/intake/file-safety/src/structure.ts:121-122; packages/found/formats/src/registry.ts:372
- **What is wrong:** Binary bytes that a server declares text/csv are `checked` and low: detection claims a table from its declared type even where the bytes are no text, and the look takes any table as holding nothing that acts. There before this change.
- **Evidence:** Probe: the first bytes of a Windows program (`MZ`...) with media type text/csv give {state:checked, active:[]}; with null, text/plain, text/html or application/json they give `unchecked`, no-evidence. The old formatOf says unknown, so high.
- **Source:** ggtd9f; hwqetm

## V10 (gap)

- **Where:** packages/intake/file-safety/src/rtf.ts:50-53, 76-86
- **What is wrong:** Controls after a rich text file's end are not noticed: only characters and a new group outside the first group make it `structure_unread`. The report says that rich text with something after its end is high.
- **Evidence:** Probe: `{\rtf1\ansi hi}\par\'41\'42` gives `checked`, unread null.
- **Source:** s-file-safety2-port.md, decision 4; contract ThreatReason structure_unread

## V11 (gap)

- **Where:** packages/intake/file-safety/test/workers/grade.cases.ts:174-260
- **What is wrong:** New behaviour that no test shows. Rich text: the fields LINK, INCLUDE, INCLUDETEXT, IMPORT, DATABASE and RD, `\nextfile` and `\subdocument`. Mail: headers past 1 MiB or a line past 64 KiB (`headers-too-long`), UTF-16 mail (the NULs dropped), `begin-base64`. Pages: a fetched page whose address waits or could not be checked, where the page's parts must still be no reason. Pictures: what the structure note and a deeper check of a GIF or a TIFF say. Each could be broken with every test passing.
- **Evidence:** the test folder names none of these fields, controls or limits (`address_waiting` is tested, line 337, but not on a page with parts); the only grades of a fetched page with parts are a page with no tools on and one from a listed address.
- **Source:** sb2bzx: gjgwft (a module's tests are kept current with its code)

## V12 (standard)

- **Where:** packages/intake/file-safety/contract.ts:587
- **What is wrong:** The doc comment of verdictNotes was edited without being wrapped again: line 587 is 170 characters, where the comments of the file keep to 120.
- **Evidence:** awk over the file's line lengths; no other prose comment that is not a citation is near it.
- **Source:** the file's own form (vg78jc: one formatter, on changed files)

## Looked at, with nothing found

- An upload, and any file with no fetch of the team's own, is never low; a page's exception holds only where its source is a fetch, and an address listed still makes it high.
- Reading in pieces: controls and line ends cut between pieces are joined; 64 MiB of rich text or mail made to be slow takes 1 to 3 seconds, in line with its size and close to a web page's time (1.9 seconds). No pattern was found whose time grows faster than the text.
- The two readers keep their state in the call alone, wait for every read, and use no clock or randomness. Nothing of the old code's ids, comments or SQL came across.
- Carrying a finding, holds and their release are not changed by this commit; the contract's words on when a finding is carried now agree with the code. They were read, not probed again.
- The fold on `n8zqgv`, the six points of the §6 text (but for V8) and nine fleet members are done. `canon notices jz11mv` shows none open.
