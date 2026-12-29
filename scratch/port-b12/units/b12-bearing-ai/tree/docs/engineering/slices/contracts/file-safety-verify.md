# Blind check of the contract of `intake/file-safety`

22 December 2026, on commit `b780f03`, against the canon, the contracts it depends on, `RULES.md` and the task. The package has no `src/` and no tests, so none of its behavior could be run: every finding is from reading the contract against its sources, and refusal codes have no tests to judge. Two small probes were run: every citation's title matches the canon, and type probes showed that `captureReader` fits `substrate/analysis`' `CaptureReader` and that a `RenderFailedCause` does not fit `NotRenderableCause` (V13). The builder's type check and `biome check` were not repeated. No old id, `TODO`, foreign SQL or tool key in an answer was found. 25 findings: 11 defects, 11 gaps, 3 standards.

`defect`: breaks a source, or cannot be kept. `gap`: missing or unstated. `standard`: a departure from the standards. All lines are of `packages/intake/file-safety/contract.ts` unless another file is named.

## Defects

### V1 (defect): releasing a hold puts a file that no scanner cleared into use

**Where:** 283-288, 605-610

`useOf` releases a file "when a scanner looked at all of it and named nothing, **or when every hold on it was released**", and lists only a hold, encryption and a warning as standing against it. Take a file the built-in scanner answers `unscannable`, `too_large` or has not scanned yet, in which a sandbox finds a threat. Two members release that hold, and the file is in use, though no scanner ever looked at all of it. The same comment then says "No act of members clears one either". With no hold the file would have stayed out, so the finding made it easier to use. `f37tfh` says that the file *returns* to use. The release should lift the finding and leave any other cause standing, with the finding engine's own whole look counting as its verdict.

**Breaks:** `57ccjg` (provisional, which the contract says it follows), `h5ts2y`, `3mddxr`, and the comment's own promise.

### V2 (defect): a later "could not decide" ends a warning

**Where:** 284-285

A warning stands only while it is "the latest word of the engine that gave it". An engine that warned and next week answers `unknown`, `unscannable` or `not_scanned` has a later word, so the warning no longer stands, and a file with any earlier clear verdict is back in use. Only a `clean` of the same engine may end it. The notes (limit 2, "until that same engine says otherwise") are as loose.

**Breaks:** `1qw1cd`.

### V3 (defect): a release taken back can be undone at once by the second-engine rule

**Where:** 612-613 against 628-631

A hold of the built-in scanner's findings "is also released, with no member's act, once a different engine looks at the file **after the hold was placed** and finds it clean". Two members release it; an own-server scanner then finds the file clean on its weekly run; a member takes the release back. The condition is already met, so the hold is released again at once. Yet `takeBackRelease` promises that "the hold stands again, the file goes out of use, ... and two new words release it". Both cannot hold. Count only a clean look made after the hold last began to stand, and say whether a second engine may still release a hold that was taken back.

**Breaks:** the contract's own promise; `a7gg5j`.

### V4 (defect): a finding noted on every document of the same bytes tells one document's readers of the other

**Where:** 10-12, 463-465, 456; `CLAUDE.md` ("nothing tells a reader of one document that another holds the same bytes; a finding alone is noted on both"); `file-safety.md` choice 2

The header promises that "no answer about the one tells that the other is held". But a deeper check asked on a document limited to a project, by an outside sandbox, puts a `found` note and a hold on the open document of the same bytes. Its readers see a tool named that nobody there asked, at an instant when nothing was due, with a `deeperCheck` id that `fileSafetyOf` cannot show them. They can infer that the team holds the file elsewhere, out of their sight; and everyone who can see the open one is told of it (`dangersFound`). The notes admit this. It is also unsaid what happens to a document that arrives *after* the finding: noted at once, it tells on arrival; not noted, a known threat may be cleared for use. One way to keep both promises: a finding makes the other documents due for a scan of their own, or holds them with a note carrying neither the tool's check nor its id. Otherwise the exception goes to Bob, and the header must state it.

**Breaks:** `m3nb22`, `72kdx3`, `RULES.md` 5, the contract's own header.

### V5 (defect): a safe view cannot say "not yet checked"

**Where:** 818-819, 827

The view carries `use: FileUse["use"]`, "so that one with no verdict is marked as not yet checked". That type is only `released` or `held`. A file held for a threat found, for encryption or as a warning reads the same as one still waiting. An edge that follows the comment marks a file with a known threat "not yet checked". Give the `HeldWhy`, or the whole `FileUse`.

**Breaks:** `1s31s9`.

### V6 (defect): `safeView` is a look that writes

**Where:** 850-864

It is declared `"look"`, which `kernel/ops` defines as "The op only reads; it changes nothing", while its comment says "One not made yet is begun by asking", which adds a row and wakes a consumer. No implementation keeps both. Split it: a look at the view, and an authored op or a function (as `openOriginal` is) that begins one.

**Breaks:** `kernel/ops` `LookNature`; `15d877`.

### V7 (defect): an address listed by one tool and another by a second counts as unlisted

**Where:** 511-513, 643-644, 710-712

`address_listed` is given when "**a** tool of web reputation lists **every** address it was fetched from". A file fetched from two addresses, the first listed by one tool and the second by another, has no receipt from an unlisted address, yet no single tool lists both, so the reason is not given and the file can be low. The same words decide whether the member is told. `fileSafetyOf`'s own comment has it right ("one fetch ... from an address nothing lists suffices"). Say: each of its addresses is listed by some tool.

**Breaks:** `ggtd9f`, `zwx918`.

### V8 (defect): a file whose stored bytes changed stays in use

**Where:** 287-288, 228-229, 344-346

`file_altered` says that "what the storage holds is no longer the bytes that were captured". But a released file stays released unless there is "a finding, a warning or encryption ... or a release taken back". A weekly scan that answers `digest-mismatch` leaves the file in use, and `readForUse` serves a range, whose digest nobody can check, of bytes no scanner cleared. The verdict was about other bytes. `file_altered` must withdraw.

**Breaks:** `81qzj2`, `3mddxr`.

### V9 (defect): what is sent to outside tools is not held to what the member was shown

**Where:** 910-913, 937-942, 981-983

The tools given back are compared when the op is called, but the check runs later, in `file-deeper`, and "runs ... every outside scanner and sandbox that **is on** and has budget left". A tool added and tested between the ask and the run is on by then and gets the file, though no member was shown it. An ask answered with a check already waiting has the same hole, since the tools given are not compared with that check's. `askSafeCopy` likewise. Promise that a file goes only to tools the asking member gave, still on when it is sent.

**Breaks:** the contract's `ToolsChanged` promise and choice 6 ("a file never goes to a company added a moment before"); `tn6g84`, `qqk2mf`.

### V10 (defect): the original of a file from a known bad site opens, against a settled entry

**Where:** 512-513, 667-676, 749; `file-safety.md` T1, limit 17

`zwx918` says such a document "opens **only** in the safe view". `OriginalOpens` opens it after two warnings or a clean deeper check, and the contract cites `zwx918` as if it were met. The reading by date (DEC-173 after DEC-168) may well be right, but the entry stands unfolded, and nothing in the contract marks the point as unsettled. Fold `zwx918` before the contract is approved, or answer `not_now` for `address_listed`. It loosens a protection a member would meet, so Bob should be told whichever is chosen.

**Breaks:** `zwx918`.

### V11 (defect): opening leaves a row

**Where:** 747-753, 850-851

"Nothing records who opened it, **that it was opened**, or what was confirmed: not a row, a count or a log line." But where no clean scan of the week stands, opening scans the file and notes it. Such a note, at an instant when no weekly scan was due and naming no deeper check, says that somebody opened the file then, to everyone who reads `verdictNotes`. A safe view begun by asking does the same through `made` and `since`. Who it was is not kept, so the entry's words hold and the contract's do not. Narrow the promise, or make such a note indistinguishable from a due one. The comment should also say that this scan is the built-in scanner's alone; as written it could be an outside tool nobody was shown (`yp7jeh`).

**Breaks:** the contract's own promise; the purpose of `dzsrsj`.

## Gaps

### V12 (gap): an address that could not be looked up reads as unlisted

**Where:** 504-533, 140-142

The scanner answers `list-absent`, `list-stale`, `service-unreachable` or `monthly-limit-reached` for a lookup that was not made, and there is a time before the first one. `ThreatReason` has no value for any of them, so a file whose address no enabled tool could check can be low, and its original opens in one step with nothing said. The structure check has `structure_waiting` and `structure_unread`; the address needs the same where a reputation tool is on. The default budget of 900 calls makes this likely, with every address looked up again each week.

**Breaks:** `ggtd9f` ("only if every condition holds"), `zxxqde`.

### V13 (gap): a safe view that fails to be drawn has no answer

**Where:** 793-805, 847, 861-862

`fleet/file-scanner` also refuses with `render-failed` (some with `again: false`: `first-page-over-limit`, `view-over-limit`), `time-limit`, `worker-unreachable`, `file-unreadable` and `digest-mismatch`. `NoView` has only `not_drawable`, whose `cause` is a `NotRenderableCause`; the type probe shows that a `RenderFailedCause` does not fit. Such a view can only stay `waiting`, for good where the scanner says not to ask again, or give `cause: null` where the comment promises one.

**Breaks:** `2ssvay`, `19f91f`; what the edge above needs.

### V14 (gap): a tool stays on after its catalog entry changes

**Where:** 1077-1103, 1204-1206

The catalog comes from the scanner's build. A later one may refuse a tool, hold it back, or change its handling statement. `SecurityTool.state` has no value for this, and nothing says that a tool added before is stopped or shown again. So one now known to share samples is still sent files, and a member is shown a statement no administrator saw. Compare the statement at each use, and add a state (and a `toolTroubles` item) for one whose statement changed.

**Breaks:** `vzbf9v`, `4w69tv`, `qqk2mf`.

### V15 (gap): a safe copy is judged once and handed over for ever

**Where:** 957-973, 1004-1006

It opens "once the built-in scanner has found the copy itself clean". Originals are scanned again each week, and one opens only on a clean scan of the last week. A copy has neither rule, so one made before the signatures that would catch it stays open under a scan hold, with no warning. Scan copies weekly as well, or before opening, and withdraw one that is found.

**Breaks:** `2g5qmf`; the aim of `a6888d`.

### V16 (gap): some counts are not taken through the reader's sight

**Where:** 1094, 1309-1319, 903-909

`usedThisMonth` counts every call, those for documents the administrator may not see included; `safetyFigures` counts files, findings and holds by the hour over the whole team; and `budget_spent` tells any member that checks were made. An administrator outside a hidden project sees `files_found` rise when a threat is found in its material. `scannerState` in the same contract does apply sight. The notes state only the first (limit 27). `a13q0z` allows counts to a log tool and does not speak of a member's screen. Take them through sight, or state the exception and bring it to Bob.

**Breaks:** `m3nb22`, `RULES.md` 5.

### V17 (gap): nobody guards or completes the Security screen's level

**Where:** 1309-1319, 92-101

`safetyFigures` is "for the screen of the team's security, which administrators alone read", but takes no context, answers no refusal and is no op, so the contract does not keep it to administrators. It also leaves out the figures of `OtherFiguresReader`, which only the log tools get, though `pe24m0` shows "how hard the team's Civicsmith is being tried ... by kind and hour against its usual". The notes name no package that serves "Show the level for a period". Offer an administrators' op here, or name its owner.

**Breaks:** `pe24m0`; what `edge` needs.

### V18 (gap): an archive's reason can tell of a file the caller may not see

**Where:** 531-533, 712-713

`archive_file_high` covers "one of whose files is high, **or is not one the call may see**". A caller who sees every listed file as low, and the archive as high for this reason, learns that one is hidden. The distinction is stated to nobody and nothing says when it can arise, since a file cut from an archive takes the archive's sight. Say that it cannot, or give a reason that covers both cases and that a caller cannot subtract from (as `archive_not_open` could).

**Breaks:** `m3nb22`, `RULES.md` 5.

### V19 (gap): "no verdict yet" is not defined

**Where:** 977-979, 981-993, 1004-1006

The canon says that a file which is encrypted, unscannable or too large has no verdict, for as long as that lasts (`h5ts2y`, `57ccjg`). Whether `askSafeCopy` refuses such a file as `no_verdict_yet` is unsaid. If it does, "yet" is untrue and the member can never have a copy of the very files that stay held; if it does not, the code's comment is wrong. The notes (limit 22) repeat the words. State which `HeldWhy` values it covers.

**Breaks:** `h5ts2y`; the code's own comment (`xh1y8s`).

### V20 (gap): a warning by a tool that is gone holds the file for good, untold

**Where:** 284-285, 1204-1206; `file-safety.md` limit 2

Only the engine that warned can end its warning. Once its tool is removed, switched off or out of budget it never speaks again, no hold exists to release, and `NextTry` has nothing that would help. An administrator removing a tool is told only that "what it found still holds". Provisional with `57ccjg`, but the notes should say it, since a member would meet it.

**Breaks:** `h5ts2y` ("what to try next"), `RULES.md` 4.

### V21 (gap): a tool that works on every file runs out silently

**Where:** 1077-1079, 1115-1116, 1216-1233

An own-server scanner set to `everyFile` has a budget of 900 calls a month unless changed, and with weekly scans a few hundred files spend it. From then on no file is scanned by it, `state` still reads `on`, and neither `toolTroubles` nor `scannerState` says so; an administrator must compare two numbers.

**Breaks:** `2g5qmf` (a scan that cannot run is said plainly).

### V22 (gap): the use reader's answer for no files is unstated

**Where:** 301-304

"Released when every file asked about is" is true of an empty list. The record asks nothing for a bundle with no large file, but the notes also ask for this reader to fill a slot in `intake/capture`, and nothing forbids an empty list there. Promise `held` for it, so that an error above fails closed.

**Breaks:** `b1pq6n`; the reader's purpose of failing closed.

## Standards

### V23 (standard): refusal codes listed in prose

**Where:** 385-386, 395

`captureReader`'s comment enumerates its five refusals, and its type gives only `ForeignCode`. The type is forced: `ForeignCode` is branded, so a union of the five would not fit `CaptureReader` (a type probe confirms it). The comment should say that the codes are `readForUse`'s and `OverRead`, and not list them a second time.

**Breaks:** `xh1y8s`.

### V24 (standard): a promise the file itself contradicts

**Where:** 344-346

`readForUse` is "the one way a captured file's bytes reach another package". `objectForUse`, `captureReader` and `openOriginal` in the same contract are three more, and a reader checking the gate would stop at the first. Say that captured bytes reach other packages only through this contract, and name the four.

**Breaks:** `xh1y8s` (the comment states the item's promise).

### V25 (standard): entries the contract carries out are not cited

**Where:** 140-142 (scans and address lookups), 436-440 (the structure check)

Looking addresses up "with each tool of web reputation" is governed by `nnpd3w` and `b9ywkf`, which the notes use to justify it (choice 10); the scan of a duplicate by `8rneb5`; and the package's own check before a verdict by `2kmeh7` ("file safety's own checks run before the verdict and give out no content"). None is cited in the contract or in `CLAUDE.md`, so `canon cites` would not find this package when one of them changes, and `2kmeh7` is provisional.

**Breaks:** `jjnbmj`.
