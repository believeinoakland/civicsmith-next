# app/plane, verified blind

23 December 2026, branch `claude/e-plane`, at 40e04675. Read against the canon, the contracts and the task; the builder's tests were not run again. 'Probe' is a script of the verifier's own, run in workerd unless it says Node, with the package's own test support. Line numbers are of that commit.

Eight defects, eight gaps, two departures from a standard. Nothing found: a caller's class or address taken from what the caller says, one team's data reached from another's, a secret in a log, an op name held twice (by the package's own test, which I read and did not run), or an unfilled slot that lets something through (V15 says how far that was looked at).

Not examined: the walk in `e2e/journeys` was read and not run; the builder's figures of size, time and memory were not measured again; the sign-in page's connection and a real fleet member were not tried.

## V1 · defect

- **Where:** `packages/app/plane/src/program.ts:75-85`
- **What:** Work an act leaves in the last moments before the second healing is never healed. The second healing is shared by every request that finds one pending (`#healing ??=`), but the scheduler heals at most once in 5 s. If another request healed inside those 5 s, the pending healing is refused by the throttle, and no later one is set for the requests that relied on it. The work then waits for the next visitor or the watchdog.
- **Evidence:** Probe in workerd. One request, alarm lost after it: set again after 5,513 ms. Three requests at 0, 5.15 and 5.3 s, alarm lost after the third: not set again in the 15 s watched, alarm null.
- **Breaks:** contract.ts:152 ('once more some seconds later, so that work an act left for another package is not left waiting for the next visitor'); canon 8v5qqb, 9pt351

## V2 · defect

- **Where:** `packages/app/plane/src/program.ts:43-64, 87-89, 109-111`
- **What:** A start that fails for a passing reason is kept for the object's whole life. The constructor swallows every error and leaves `#instance` null, so each later request is told `not_started`, and nothing starts it again or resets the object while traffic keeps it alive. `alarm()` in that state returns normally, so the platform takes the alarm as run and does not retry it: the wake is lost until some later start reconciles.
- **Evidence:** Probe: `storage.sync()` made to throw once. Every request afterwards answers 503 `not_started`, `alarm()` resolves, and `abort` is never called. Only a missing or malformed binding is permanent; a storage error or a cut migration is not.
- **Breaks:** canon 446hnh (a lost alarm 'is restored without waiting for new work to arrive'); contract.ts `NotStarted` (a binding missing or malformed, or a release put together wrongly)

## V3 · defect

- **Where:** `packages/app/plane/src/outside.ts:153-161, 188`
- **What:** An AI tester that does not answer is reported healthy. `aiTester().version()` answers `null` where it was not reached, and `said?.ok === false ? 'unhealthy' : 'healthy'` reads `null` as healthy.
- **Evidence:** Probe in Node with a binding that throws, one that answers 500 and one that answers something else: the other six members are `unhealthy`, `ai-tester` is `null:healthy` each time.
- **Breaks:** canon cwnwzn; fleet/ai-tester contract `TesterVersion` ('`null` in place of all where it did not answer'); kernel/instance `BindingUnhealthy`

## V4 · defect

- **Where:** `packages/app/plane/contract.ts:43-46, 76; src/compose.ts:366-374`
- **What:** `SEAL_KEY` is declared required ('needed to start, and without it the program answers `not_started`'), but the program starts and serves with it missing or five characters long. Credentials accepts that and refuses later by `seal_key_missing`, so an installer that drops the key learns of it only when a member first keeps a secret.
- **Evidence:** Probe: `SEAL_KEY: 'short'` and `SEAL_KEY: undefined` both start and answer calls (`class_refused` from the op, not `not_started`). A short `KNOCK_KEY`, and a missing `CAPTURES` or `PUBLISHED`, do stop the start.
- **Breaks:** contract.ts `Installed`; kernel/credentials contract:221, 1024

## V5 · defect

- **Where:** `packages/app/plane/src/compose.ts (no guard on what packages arm); contract.ts:145; src/program.ts:109-111`
- **What:** A copy nobody has claimed does set an alarm. The root withholds only its own `start` and `heal`; packages arm the alarm through their own holds, and a stranger's knock does so. The alarm then fires into an `alarm()` that does nothing.
- **Evidence:** Probe: an unclaimed copy, alarm null before, one `knock` with a file, alarm set for the next hour after it. The package's own test asserts null before its knock, knocks, and does not look again (test/workers/program.cases.ts:40).
- **Breaks:** contract.ts:145 ('A copy nobody has claimed sets no alarm'); canon 18xbfb

## V6 · defect

- **Where:** `packages/app/plane/src/door.ts:393-404`
- **What:** `isAsked` accepts any of `document` or `item` for any kind, so a file asked for without the field its kind needs reaches the package with `undefined`. `waiting_view` with a document and no item throws and answers 500 `failed`. The comment says `null` is allowed for `file` alone, but `file` is not looked at.
- **Evidence:** Probe: GET /api/files/waiting_view?asked={"document":"DOC-1"} answers [500, failed] and logs a TypeError from sources' row read. `picture` and `copy` with only an item answer `document_unknown`.
- **Breaks:** contract.ts `RequestMalformed`, `FileAskedOf`, `Failed` ('that no package foresaw'); canon 19f91f (an exception means a defect)

## V7 · defect

- **Where:** `packages/app/plane/src/program.ts:97-104`
- **What:** A request that ends in `failed` heals nothing, since the healing stands inside the `try` after `answer`. The contract says what was asked may have been done, so its work may be waiting with no alarm.
- **Evidence:** Probe: alarm absent, a request that answers 500, no alarm set in the 8 s after; the next request that succeeds sets it.
- **Breaks:** canon 8v5qqb ('A request that reaches the instance also heals a missing or spent alarm'); contract.ts:152

## V8 · defect

- **Where:** `packages/app/plane/src/profiles.ts:38, 64`
- **What:** A profile this release no longer holds is dropped for the view but not for the zone. `read` filters the ids; `zone()` passes them all to `governingZone`, whose combination then fails and answers null. After an update that retires one of several chosen profiles, packages given `zone` have no local day while the view still names one.
- **Evidence:** Probe in Node: `governingZone(['oakland-alameda'], null)` is America/Los_Angeles; `governingZone(['gone-profile', 'oakland-alameda'], null)` is null; the filtered view's zone is America/Los_Angeles. Reachable only once a profile is retired; two profiles are held today.
- **Breaks:** canon zn6py3 ('an update never changes the choice'), a7dtpp; src/profiles.ts:27's own comment

## V9 · gap

- **Where:** `packages/app/plane/src/compose.ts:380-395`
- **What:** The consumer that settles refused attempts within the hour is registered, but its hold is thrown away and `arm` is never called after a refused sign-in. Healing does not stand in for it: it pulls an alarm earlier only for a wake already come, and this one is an hour ahead.
- **Evidence:** Probe: alarm set 24 h ahead, one refused sign-in, 7.5 s later the alarm still stands at 24 h and was not set. In a claimed copy another consumer was seen to want the alarm hourly, which hides this today.
- **Breaks:** kernel/credentials contract:516-520 ('is armed after a call at the door left one waiting'); canon 9pt351, a48ekq

## V10 · gap

- **Where:** `packages/app/plane/src/outside.ts:168-174, 196`
- **What:** The build of the interface and of the front page is stated and not read: whatever files answer, the report says they are this release's build. Both parts ask the same address.
- **Evidence:** Probe: ASSETS answering 'some other release's page' is reported `interface:R9:healthy front_page:R9:healthy`. `build: null` is what the contract gives a part that cannot say.
- **Breaks:** canon cwnwzn, and 6hh8mt which it links ('every verification establishes which build answered'); kernel/instance `PartReport`

## V11 · gap

- **Where:** `packages/app/plane/src/program.ts:28-32`
- **What:** The log's filter of an error's message reads lines, so a line of a message that begins with spaces and 'at ' is logged as if it were a frame. Messages can quote content, as JSON.parse's do.
- **Evidence:** Probe: an error whose message quotes 'Dear Ann,\n   at home I keep the lease' logs '   at home I keep the lease'. Rare; cutting the message off the front of the stack closes it.
- **Breaks:** canon p762cz; contract.ts ('never ... an error's own message')

## V12 · gap

- **Where:** `packages/app/plane/src/door.ts:322-331`
- **What:** `after` with no `producer` is ignored and answers every producer's first page, so a caller that loses the producer's name reads the first page for ever. Also the 8 s timer is started before the request is judged and is never cleared, so each call, refused ones too, leaves one running.
- **Evidence:** Probe: {after:'x', limit:5} is accepted. The timer: by reading, line 323 comes before the checks at 324-328.
- **Breaks:** contract.ts `ItemsAsked` ('one producer's page after a position, or, with neither, every producer's first'), `RequestMalformed`; canon kr2j97

## V13 · gap

- **Where:** `packages/app/plane/contract.ts:248; src/door.ts:86-98, 418, 445`
- **What:** The contract's statement of statuses is not what the door does. It says 200 once a package was asked, else 400, 403, 404, 413, 500 or 503. A public refusal is answered 404, 410, 451 or 503 after `slice/public-read` was asked, and 410 and 451 are named nowhere.
- **Evidence:** By reading: `STATUS` holds `file_deleted: 410` and `file_withheld: 451`, and `published` answers `STATUS[said.code] ?? 404`.
- **Breaks:** canon xh1y8s (the contract states the promise); contract.ts `Told`

## V14 · gap

- **Where:** `packages/app/plane/test/names.test.ts:14-16, 67`
- **What:** The check that every package with code is started cannot fail for the thirteen packages most likely to need it: one on `AWAITED` that gets its code is skipped, not flagged. Its comment also says the package 'leaves this list as it is', while CLAUDE.md says to take it out. An entry whose code exists should fail the test.
- **Evidence:** By reading: the filter drops `[...LIBRARIES, ...AWAITED]` whether or not `isBuilt`. The check also passes on an import alone, started or not.
- **Breaks:** the task ('the root is made so that each is added in one place'); canon gjgwft, 2nzkzj

## V15 · gap

- **Where:** `packages/app/plane/test/workers/program.cases.ts:28-34`
- **What:** The case named 'every slot is taken' proves only that readings and rebuilds are registered. No test sees any of the other slots (dozens of registrations in compose.ts), and CLAUDE.md says that nothing else tells of an empty one. Most dropped `register...` lines (a timeline source, a text for the search, the overlap kinds) would pass every test of this package.
- **Evidence:** By reading: the case asserts `readingsUnready` and `restoreUnready` alone. I compared the contracts' `register...` items with the source by hand: those left unfilled are for what packages without code will offer, and by their contracts what needs them refuses or goes without; `kernel/store`'s `registerHoldCheck` says nothing of it, and I did not try a purge.
- **Breaks:** canon c5whws (the name says what it shows), z0v3vz (the end-to-end package proves the wiring)

## V16 · gap

- **Where:** `packages/app/plane/src/outside.ts:39-140, 149-205; src/door.ts:352-389`
- **What:** Code that decides something is untested here and in the walks: the spreadsheet engine's mapping of errors and doubts, the network's three outcomes, the redactor, the team's own hosts (null without `ADDRESS`), the parts' report, and five of the six kinds of file over HTTP. V3, V6 and V10 were in it.
- **Evidence:** The builder's report lists most of these under 'Not tested'. No test names `sheetEngine`, `ownNetwork`, `ownHosts` or `partsProbe`.
- **Breaks:** canon sb2bzx group: 2nzkzj, gjgwft; contract.ts `FILE_KINDS`, `Installed.ADDRESS`

## V17 · standard

- **Where:** `packages/app/plane/src/ (2,479 lines); docs/engineering/slices/port/e-plane-port.md`
- **What:** The canon asks for a root of a few hundred lines with a test kit per package. The source is 2,479 lines. The report gives the reason for the size, but no test kit was made and neither document says so or why. `outside.ts` and `door.ts` hold logic and not tables.
- **Evidence:** `wc -l src/*.ts`; a search for 'test kit' in packages/app and docs/engineering/slices finds nothing.
- **Breaks:** canon sdhvdk; the task ('with a test kit per package; if what must be wired doesn't fit that, say why')

## V18 · standard

- **Where:** `packages/app/plane/src/compose.ts:5-7, 461, 719-721; src/own.ts:185, 238; test/names.test.ts:14`
- **What:** Comments carry open work and process: the list of packages 'with none yet', 'until `fleet/agent` has code', 'that offer no reader yet', 'when this was written'. They go stale as each package lands, and the list is held a second time in the test.
- **Evidence:** By reading.
- **Breaks:** canon 253mer (never process or open work; owed work goes into a notice)
