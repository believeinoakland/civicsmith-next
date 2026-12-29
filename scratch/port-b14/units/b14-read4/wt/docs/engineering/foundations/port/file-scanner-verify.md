# fleet/file-scanner: blind verification

Verified against the canon entries the package implements (kwe75w, yb6yrq, 9wk9w4) and those cited in `contract.ts`,
`src/`, `container/` and `test/`, the contract, `found/runtime-limits`, and the standards groups 8d8r8x, t0er24, sb2bzx
and emxdxn. Branch `claude/fleet-scanner` at e7cfaa4. The builder's report was not read.

The package's own tests were not run. Every probe is new, in
/tmp/claude-0/s/207604073042/scratchpad/file-scanner (a.ts, b.ts, c.ts, run with `node --no-warnings`): the Worker's
handler in plain Node with the package's stand-ins and a store in memory, and the two images' servers in Node over the
stand-in programs. Not run: workerd, ClamAV, LibreOffice, Poppler, an image build, any real service.

Severities: **defect** means behavior breaks a canon entry or a contract promise. **gap** means something is untested,
weakly guarded or undecided by the contract. **standard** means a departure from the standards. There are
18 defects, 10 gaps and 3 standard findings. Paths are under `packages/fleet/file-scanner/`.

Looked for and not found: a stale or missing signature set read as anything but not scanned; a file sent whose stored
bytes do not match its digest; a redirect followed; a tool called that was not named, was refused or was held back; a
key in an address or a log (nothing logs); an unknown route or method answered with anything but a 404 code; mutable
state between requests in the Worker; old ids, `TODO`s, foreign SQL; a stale citation title (`canon stale` lists none).

## Findings

### V1 (defect): An ICAP answer that is cut off is read as clean
- Where: src/tools/icap.ts:44 (`receive`), :53, :61 (`answerOf`)
- What: When the socket ends before the ICAP header is whole, `receive` returns what had arrived and `answerOf` reads it as a whole answer. A 200 with no finding header seen yet, or with its inner response missing, is `clean`; so is a bare `ICAP/1.0 204`. A connection lost just before `X-Infection-Found` clears an infected file.
- Evidence: a.ts: `ICAP/1.0 200 OK\r\nX-Infecti` then end gives `clean`; so do `ICAP/1.0 200 OK\r\nISTag: x\r\nEncapsulated: res-hdr=0, res-bo` and `ICAP/1.0 204`, and a 200 that states `res-hdr=0` and carries no inner header.
- Breaks: canon 1qw1cd; contract `VerdictResult` (`clean`: the engine looked at the whole file and named nothing).

### V2 (defect): An ICAP server that replaces the file with a page of its own, status 200, is read as clean
- Where: src/tools/icap.ts:59-61; held by test/workers/tools.cases.ts:652
- What: The comment says a server that names nothing may have put its own page in the file's place, yet only an inner status other than 200 is treated so. A block page is often sent with an inner 200. The call offers `Allow: 204`, so a 200 may mean the content was changed; nothing compares the inner headers with those sent. A test fixes the present behaviour.
- Evidence: a.ts: a 200 whose inner response is `HTTP/1.1 200 OK`, `Content-Type: text/html`, body `<h1>File blocked: virus</h1>`, gives `clean`.
- Breaks: canon 1qw1cd.

### V3 (defect): A RAR inside a ZIP, or behind a self-extracting stub, is read as clean
- Where: container/scanner.mts:138-159 (`lookedAt`)
- What: The image says its ClamAV cannot unpack a RAR, but only looks at the file's first 8 bytes. A RAR held as a ZIP member (whose name and data the directory gives) or after a stub gets ClamAV's `OK`, so `clean`, though its content was never opened. The deeper nestings (7z, tar) are the same.
- Evidence: b.ts, over the image's server with the package's `clamscan` stand-in: a ZIP holding `inner.rar` gives `clean`; `MZ stub Rar!...` gives `clean`. The stand-in prints OK for these; the pinned ClamAV was not run, so its own word for a nested RAR should be confirmed on the built image.
- Breaks: canon 1qw1cd ("unscannable"); contract `clean` and `unopenable`.

### V4 (defect): One crafted ZIP makes every file of its batch not scanned, every time
- Where: container/common.mts:164 (`zipDirectory`), reached by container/scanner.mts:185; also :205 (`dataStart`)
- What: A ZIP64 locator stating a place past 2^53 makes `file.read` throw. `lookedAt` does not catch it (the old image's own `inspect` was written never to throw), so `scanFiles` rejects, the run answers 500 and up to 200 verdicts become `engine-unavailable`, findings ClamAV made among them. Sent again, the batch fails again. The renderer throws at the same place and answers `drawing-failed` with `again: true`, so a caller retries for ever.
- Evidence: b.ts: [crafted, an ordinary note, a file ClamAV names Win.One] gives `engine-unavailable` three times, the finding lost; the crafted file sent to `safeView` gives `{render-failed, drawing-failed, again: true}`.
- Breaks: contract `FileScanner.scan` ("a target that cannot be scanned is `not-scanned` and never fails the others"), `SafeViewRefused.again`.

### V5 (defect): A small package with overlapping members is rewritten to any size, past the render's time
- Where: container/renderer.mts:170-221 (`rewritePlain`), called at :313
- What: Each directory record's data is copied whole, with no cap on the total and no look at the deadline. Records may all point at the same bytes, so 10,000 records over a member of 100 MB would write about 1 TB. The container's disk fills, and the render's budget does not stop the copy.
- Evidence: b.ts: a 1,069,434-byte file with 400 records over one 1 MiB member was rewritten to 419,465,622 bytes, taking 471 ms of a 50 ms budget before the time was looked at.
- Breaks: contract `scannerLimits` (`renderMs`, `clamav.totalBytes`), refusal `time-limit`; the archive ceilings of found/runtime-limits.

### V6 (defect): A time budget does not hold when the program has a child of its own
- Where: container/common.mts:40-55 (`run`)
- What: At its budget only the direct child is killed, and `run` waits for `close`, which comes only when every process holding the output pipes has ended. LibreOffice's `soffice` starts `soffice.bin` as a child, so a hanging conversion would go on, and the request with it. The test's stand-in is one process (`exec`), so it cannot show this.
- Evidence: b.ts: `run` of a script that starts `sleep 6 &` and waits, budget 300 ms, returned after 6,004 ms with `timedOut: true`. LibreOffice itself was not run.
- Breaks: contract `SafeViewRefused` `time-limit`, `scannerLimits.renderMs`.

### V7 (defect): Two mirror runs at once can leave the set in use naming a file that was deleted
- Where: src/mirror.ts:217-223 (`runMirror`), :234-246 (`startMirror`)
- What: Nothing keeps a second run from starting while one is alive: `startMirror` always starts one, beside a scheduled run or an earlier request. Both start from the same set. The one that finds a new file deletes the file it replaces; the other, ending last, writes a set that still names it. Every scan is then `engine-unavailable` while `version` reports a good mirror and no error, until the next daily run.
- Evidence: c.ts: two `startMirror` calls, one finding a new daily.cvd, the unchanged one ending last: `clamav/current.json` names a daily.cvd that is gone, `lastError` is null, and a scan gives `not-scanned`, `engine-unavailable`.
- Breaks: canon bfzanq, yb6yrq; contract `MirrorState.versions` ("the set in use").

### V8 (defect): A stalled ICAP or syslog server holds the call for ever
- Where: src/tools/icap.ts:72-75; src/tools/logs.ts:122-135
- What: ICAP: the time limit is put on the reading alone and `allSettled` waits for the sending too, so a server that stops reading keeps the call open after its time has passed; the same happens when it has already answered and keeps the socket open, though the comment says that answer stands. The socket is closed only after that wait. Syslog has no time limit at all.
- Evidence: a.ts: a socket whose writes never finish is still pending 4 s after the call's time ran out; one that has already answered `X-Virus-ID: Bad` is still pending too; `forwardCounts` over a stalled `syslog-tls` socket is still pending.
- Breaks: contract `CallCode` `time-limit`, `scannerLimits.toolCallMs`.

### V9 (defect): A container that hangs is waited on without end
- Where: src/containers.ts:13 (`askContainer`); src/safe-view.ts:78; src/mirror.ts:94
- What: No request to a container has a time limit on the Worker's side. A scanning, updating or rendering container that takes a request and never answers leaves the caller's promise unsettled.
- Evidence: a.ts: with a `/scan` that never answers, `scan` is still pending after 4 s with nothing in the code to end it.
- Breaks: contract `engine-unavailable`, `renderer-unavailable`, `updater-unavailable`, `time-limit`.

### V10 (defect): Scanii: a finding the pattern does not know, or a reported error, is read as clean
- Where: src/tools/scanners.ts:37-40
- What: Findings that do not match `/malicious|malware|virus|trojan|eicar/i` are dropped and the file is `clean`. An `error` beside an empty list is ignored as well. The contract's `clean` means the engine named nothing.
- Evidence: c.ts: `findings: ["content.phishing.link", "content.partial.scan"]` (names made up for the probe) gives `clean`; `{error: "engine timeout", findings: []}` gives `clean`.
- Breaks: canon 1qw1cd; contract `clean`.

### V11 (defect): SophosLabs Intelix: a score of 30 to 69 is read as clean
- Where: src/tools/scanners.ts:118-125 (`intelixAnswer`)
- What: Every score of 30 or more is `clean`, one outside 0 to 100 included. A public analyzer for Intelix treats 30 to 69 as suspicious and only 70 to 100 as safe. The old code read it the same way as this one, so it is an old error carried over. Sophos's own page could not be read here: confirm the bands there before fixing.
- Evidence: c.ts: score 45 gives `clean`, and so does 1000. TheHive-Project/Cortex-Analyzers pull request 571, `intelix_analyzer.py`: 30-69 `suspicious`, 70-100 `safe` (for `reputationScore`).
- Breaks: canon 1qw1cd.

### V12 (defect): An outside tool's clean word is taken though the file was not read whole
- Where: src/tools/routes.ts:138-145 (`changed`), :208-211
- What: `changed` passes over a reading that is not finished. A tool, or a proxy before it, that answers 200 before taking the body gives a `clean` verdict on a file it did not look at whole. The built-in scan refuses exactly this (`endedBy`, `engine-unavailable`), and ICAP refuses it when the sending fails.
- Evidence: c.ts: a Scanii stand-in that answers `findings: []` without reading a 1.2 MB body gives `clean`.
- Breaks: canon 1qw1cd; contract `clean` ("looked at the whole file").

### V13 (defect): A Cloudflare answer that says nothing is read as an address with no risk
- Where: src/tools/reputation.ts:23-25
- What: `success` is not looked at and an absent or null `result` is taken as no risks, so a failed lookup answers `listed: false`.
- Evidence: a.ts: `{success: false, errors: [...]}`, `{}` and `{result: null}`, each with status 200, give `{ok: true, listed: false}`.
- Breaks: contract `CallCode` `service-refused` ("answered what its interface does not state"), `AddressChecked.listed`.

### V14 (defect): A Joe Sandbox edition nobody knows is taken for a private one
- Where: src/tools/sandboxes.ts:52-55
- What: Any account type that does not contain "basic" confirms the private mode, so an edition that is unknown is sent the file. adapter.ts says anything but a clear yes is no, and the contract names Light or above.
- Evidence: c.ts: `account/info` answering `type: "trial"` leads to the file being submitted.
- Breaks: canon n3yhs6; contract `PrivateMode` `joe-paid-edition`.

### V15 (defect): Deep CDR: "Not allowed" is taken as success
- Where: src/tools/metadefender.ts:96-97
- What: `/allowed|sanitized|success/i` also matches "Not allowed", "Not sanitized" and "Unsuccessful". The converted file is then fetched and answered as rebuilt, with nothing removed.
- Evidence: c.ts: `sanitized.result: "Not allowed"` gives `{ok: true, removed: [], removedCount: 0}`.
- Breaks: contract `Rebuilt` ("a file rebuilt without its active parts").

### V16 (defect): A credential the tool repeats goes into the answer
- Where: src/tools/routes.ts:164-183 (`verdictOf`); src/tools/metadefender.ts:67-80; src/tools/adapter.ts:69-72
- What: Findings, `said`, versions, references and removed names are passed on as the tool wrote them. A tool that repeats its key in one of them puts the key in the verdict, which the main program records. The credential test uses only tools that do not do this.
- Evidence: c.ts: a MetaDefender `threat_found` holding the key gives `findings: ["key SECRET-cloud-api_key"]`.
- Breaks: contract `CredentialName` ("no answer ever holds a value"), `ToolCall` ("never kept, logged or answered").

### V17 (defect): A renderer that could not be reached is said to have failed at drawing, and a busy one not to be tried again
- Where: src/safe-view.ts:43 and :84-85
- What: `@cloudflare/containers` does not throw when no container can be had: it answers plain text with status 503, 500 or 429 (container.js:874-882). Only a throw is read as `renderer-unavailable`, so the code never appears for these, and 429 gives `again: false` though the same call may succeed later.
- Evidence: a.ts: 503 and 500 give `drawing-failed`, `again: true`; 429 gives `drawing-failed`, `again: false`.
- Breaks: contract `RenderFailedCause` `renderer-unavailable`; `SafeViewRefused.again`.

### V18 (defect): An exception leaves the handler when the file store fails or a run's answer has no results
- Where: src/handler.ts:90-98; src/scan.ts:31, :85, :122; src/mirror.ts:267-270
- What: Reads of the scanner's own objects are not guarded, so one failed R2 read of a signature file throws out of `scan`, and `version`, `startMirror`, `checkAddress` and `refreshList` throw likewise. `{ok: true}` with no `results` throws at `done.results[...]`, and the job's copies are then not removed. The caller is told `scanner-unreachable`, which is untrue, and gets no verdicts.
- Evidence: a.ts: `GET /version` with a failing store rejects with `Error: R2 internal error...`; `scan` answers `scanner-unreachable`; the run with no results does too, and its last request is the scan, with no DELETE after it.
- Breaks: canon 19f91f; contract `scanner-unreachable` ("nothing answered"), `FileScanner.scan`.

### V19 (gap): Files of a batch share one file's scan time, and are said to have reached a limit
- Where: container/scanner.mts:175-184
- What: ClamAV is told 15 minutes for each file, but the whole run of up to 200 files is killed 30 s after 15 minutes. Files never begun, and files already printed `OK`, are then `unknown`, `limit-reached`, `ScanTime`, which the contract defines as that file's own scan reaching the limit. The same batch fails the same way again.
- Evidence: Read from the code: `run(..., limits.scanMs + killGraceMs())` over all the paths, and `stopped` overrides every result but `found`.
- Breaks: contract `UnknownCause` `limit-reached`; canon 1qw1cd (a limit reached is named, truly).

### V20 (gap): A tool's host may be a private, loopback or metadata address
- Where: src/tools/check.ts:52-65 (`addressOf`)
- What: For a tool of `reach: "public"` the host is checked for form alone. The webhook, Splunk, Elastic, ICAP and Halo are called at `127.0.0.1`, `localhost`, `169.254.169.254`, `10.0.0.5` or `metadata.google.internal`, with the credential. A server on the organization's network is meant to be reached only through the private connection. The platform may refuse some of these; the code relies on that and the contract has no code for it. Redirects are safe: none is followed.
- Evidence: a.ts: `forwardCounts` with each of those hosts sends the request to `https://<host>/intake`.
- Breaks: contract `ToolEntry.reach`.

### V21 (gap): Addresses that are not public pass the public-address check
- Where: src/tools/routes.ts:285-302 (`publicAddress`)
- What: 198.18.0.0/15, 192.0.0.0/24, 192.0.2.0/24, IPv6 multicast, `100::/64` and 6to4 of a private address pass, and so do names under `.lan`, `.corp`, `.home`, `.test` and `.onion`. The whole address of an internal page is then told to Cloudflare. Loopback, RFC 1918, link-local and decimal or mapped spellings are refused.
- Evidence: a.ts: `http://intranet.corp/`, `http://nas.lan/`, `http://198.18.0.1/`, `http://[ff02::1]/`, `http://[2002:0a00:0001::]/` are all looked up.
- Breaks: contract `AddressCode` `bad-address`.

### V22 (gap): The client takes answers this build does not know
- Where: src/client.ts:112-151, :226-234, :288, :311, :355, :379
- What: The file's header and the contract say an unknown code or form is `scanner-answer-unreadable`, but these pass: a test `outcome` no build of this contract states; any `reason` or `cause` text; an address answer with risks and `listed: false`, or an unknown `privacy`; a `version` with empty `signatures` and `limits` and no lists; a clean verdict of an unknown tool with no `signatures`, `latencyMs`, `definitionsAt` or `reference`.
- Evidence: a.ts, last three probes: each of these is returned as an `ok` answer or a known refusal.
- Breaks: contract `scanner-answer-unreadable`; canon z4kz1j (data from outside is checked where it enters).

### V23 (gap): A cause the container states in no known form fails the whole call
- Where: src/scan.ts:50 (`resultOf`)
- What: `cause` is passed on unchecked, so the Worker states a verdict its own client refuses, and every other verdict of the batch is lost with it.
- Evidence: a.ts: `cause: {code: "zzz"}` for one of two files gives `scanner-answer-unreadable` for the call.
- Breaks: contract `FileScanner.scan`; the test at test/workers/scan.cases.ts:197 covers an unknown `result` only.

### V24 (gap): A run cut short leaves its signature files in the team's store for good
- Where: src/mirror.ts:160-206, :249-265
- What: The files a run stored are listed only in that run's memory. When the platform ends it, which the file's header expects after `startMirror`, the next run begins under a new id and nothing removes the old folder.
- Evidence: a.ts: after a run stopped at `verify` and the schedule's finishing run, three files of `clamav/sets/<first run>/` remain.
- Breaks: contract `startMirror` (the schedule finishes a run cut short).

### V25 (gap): The names of what was removed can make a header of some 360 KB
- Where: src/tools/routes.ts:278; src/wire.ts:25; src/handler.ts:84-85
- What: 200 names of 200 characters go into one response header, percent-encoded, up to nine bytes a character. Header limits on the way to the main program may turn a good rebuild into no answer. What the platform allows over a service binding was not tested.
- Evidence: c.ts: 200 names of 200 CJK characters give a header of 361,929 bytes.
- Breaks: contract `Rebuilt.removed`.

### V26 (gap): A failed delete of the copy in the organization's Azure storage is silent
- Where: src/tools/scanners.ts:68-72
- What: The handling statement says the scanner deletes the copy it wrote. The delete's status and any error are dropped, so a copy left behind is known to no one, and a delete that fails is not tried again.
- Evidence: Read from the code: `.catch(() => {})`, and the response is not looked at.
- Breaks: contract `StatementCode` `defender-files`; canon qqk2mf.

### V27 (gap): A workbook sent to the office route is drawn, not refused
- Where: container/renderer.mts:239-263 (`officeOf`), :311
- What: Any ZIP is taken as a Word document and any OLE2 file as `.doc`, a workbook and a PowerPoint 97 file among them. The contract promises `not-an-office-document` for a file the route does not draw.
- Evidence: b.ts: a ZIP holding `xl/workbook.xml` gives a view with `ok: true`, over the stand-in converter; what the pinned LibreOffice makes of one was not run.
- Breaks: contract `NotRenderableCause` `not-an-office-document`, `SafeViewRoute`.

### V28 (gap): `run-failed` is a code no test meets
- Where: contract.ts (`MirrorErrorCode`); src/mirror.ts:225
- What: The code `run-failed` appears in no test: no case has the store fail during a run, which is also where `runMirror` can throw out of `later` (its first read, its last writes and its cleanup are outside the `try`).
- Evidence: A search of test/ for each code of the contract.
- Breaks: canon 2nzkzj, xh1y8s.

### V29 (standard): Time is read past the clock the code is given
- Where: src/tools/net.ts:63; src/tools/icap.ts:91-94; src/tools/scanners.ts:70
- What: `AbortSignal.timeout` and `setTimeout` run on the platform's clock while `left()` uses `deps.now`, so a test cannot move them; that is how the ICAP stall went unseen. `deps.wait` is there for this.
- Evidence: Search of src/ for timers.
- Breaks: canon kr2j97.

### V30 (standard): A promise is neither awaited nor handed on
- Where: src/store.ts:176 (`sized`)
- What: `body.pipeTo(writable)` is started with its error swallowed and nothing keeps it alive: neither awaited nor given to `deps.later`.
- Evidence: Read from the code.
- Breaks: canon kr2j97.

### V31 (standard): Tests that prove an entry do not cite it
- Where: test/workers/tools.cases.ts:642, :304, :710; test/workers/mirror.cases.ts:87, :50; test/workers/scan.cases.ts:108, :177; test/workers/safe-view.cases.ts:127; test/scanner-image.test.ts:101
- What: The ICAP reading and the container that scans nothing prove 1qw1cd; the failed run that keeps the last good set proves bfzanq; the daily update and the updater prove yb6yrq; the drawing refused on a digest proves w8k4kq. None of them carries its citation, so `canon cites` misses them when the entry changes.
- Evidence: A listing of the tests with no citation on the line above.
- Breaks: canon c5whws, jjnbmj.
