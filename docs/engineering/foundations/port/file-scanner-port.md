# `fleet/file-scanner`: port report

LIFT of the old `file-scanner` (the Worker, its two containers, the provider contract) into its scaffolded package (harvest map §4; §6 items 7, 271, 303). Package key `kwe75w`, implementing `yb6yrq` and `9wk9w4`. No contract existed: it was written and committed first, then the code. Dependency: `found/runtime-limits`; in tests `found/formats-container`.

## What was done

- **Contract**: `fileScanner(binding)`, a typed client of 13 methods (version, scan, startMirror, safeView, tools, scanWith, submitToSandbox, sandboxResult, rebuild, checkAddress, refreshList, forwardCounts, testTool); verdicts, the safe view, the mirror's state, the version, the catalog entry and every refusal code; `differentEngines`, `scannerLimits`, `countKinds`. Importing it loads neither the Worker nor a container (tested).
- **Worker** `src/worker.ts`; **images** `container/` (both Dockerfiles, their package statements, the two servers in TypeScript, run by Node as they are).
- **`tools/workers-test` extended**: cases are also given `BUCKET`, an R2 file store, with a case and a README line. The harness had no R2 and this Worker lives on it. The OCR and spreadsheet branches add the same, as `BUCKET` and as `FILES`: one name must win at the merge.
- **Not run**: no image was built, pulled or pushed, and neither Dockerfile was run; no real ClamAV, `sigtool` or `freshclam` (none here); no outside service. The base digest and package pins are carried unchanged. The images' Node must strip types (22.18 or later), which its date implies and nothing here proves.

## Tests

- 80, all passing, none skipped here (the harness's own 6 also pass): workerd scan 11, mirror 10, safe view 6, worker 4, tools 18, catalog 7; Node client 5, scanning image 9, renderer image 10. The old tests were not run on the old code. In `ci`, the one test that draws with the machine's LibreOffice and Poppler skips where they are absent.
- **Kept**: 81 of the old 110, merged by behaviour: scan, mirror (seeding, cut runs, the tick), render and its bounds, every adapter against its stand-in, private mode, spec refusals, counts, probes, ICAP, egress, credential leaks, ZIP64 packages, limits told to ClamAV, pins.
- **Dropped**: 29. Words and labels (11); the marker, registry and `wrangler.jsonc` (4, the bundler's); source scans for writes and egress (2, replaced by watching them), namespaces, stated limits and place names (3); descriptor shapes the compiler now proves (3); the `derived` area (3, no longer a thing here); the synchronous mirror (1); and two that need a real ClamAV, on archives scanned inside and one verdict per bytes and set. No test here shows that ClamAV itself finds anything.
- **Added**: the client's refusals and what it will not take; answers that never read as clean; a set taken only whole; an unread copy; statement left incomplete; redirects; address spellings.

## Old behaviour corrected

1. **Outside answers that did not say "clean" were read as clean** (`1qw1cd`): a MetaDefender engine that failed or did not scan, a sandbox with no verdict, an Intelix report with no score, an ICAP 200 carrying a block page. Each is now `unknown`, and MetaDefender's code 2 is `suspicious`.
2. **Two calls handing the signature set over at once could leave a set short of a file in use**, so a scan could pass what the missing file finds. Each hand-over now has its own folder, and a set takes its place only whole.
3. **A generic tool's statement that left out sample sharing was taken as "none"** (`vzbf9v`). A missing part is now refused, by name.
4. Redirects are not followed (they could carry the file to an unnamed host); uploads state their length through `FixedLengthStream`, as Azure needs; a request taken over by the schedule is not started twice; an empty file is clean; reading a sandbox's result is not stopped by a spent budget.

## Contract changes

None after the first commit that any package uses: nothing uses it yet. While coding, `file-unreadable` was added (a store failure is not "not found") and lone codes were given named types.

## Notices

None open for `kwe75w`.

## Decisions (technical, under Bob's delegation)

1. **A target names its objects by key, size and digest**, not a store name and an area. *Tradeoff:* the store's layout stays intake's alone; the scanner reads whatever key it is given, guarded by the digests.
2. **Codes for every sentence** (`19f91f`): handling statements, licenses, settings and test outcomes are typed codes whose meanings are doc comments. *Tradeoff:* the words package must bind about 110 codes; the old English is in those comments.
3. **The published 500 MB standard is the scan's limit**, not the old 256 MiB inline figure, which `runtime-limits` says never refuses. *Tradeoff:* longer scans, unmeasured in the image.
4. **A verdict carries its engine family**, so `differentEngines` needs no catalog and survives builds that differ.
5. **The client refuses what it does not know** as `scanner-answer-unreadable`. *Tradeoff:* a new code needs the main program's build to know it.
6. **A rebuilt file is streamed without a digest**; the caller hashes it as it stores it. *Tradeoff:* no 1 GB file in Worker memory.
7. **Only `startMirror` is offered**, not the old synchronous run, which nothing but a release check used.
8. **`@cloudflare/containers` 0.3.7**, pinned, in the Worker alone: Cloudflare's class for running a container from a Durable Object. *Tradeoff:* about 1,700 lines nobody here reviewed, against copying them.

## What the bundler will need

Entry `src/worker.ts` (external `cloudflare:*`, `node:*`; JSON imports); classes `FileScanner` and `SafeViewRenderer` (SQLite Durable Objects, port 8080, `standard-1`, at most 3 instances) bound as `SCANNER` and `RENDERER`, and the exported `ContainerProxy`; `CAPTURES`, `VERSION`, optional `SECURITY_VPC`; `nodejs_compat`; CPU limit 300,000 ms; cron `*/10 * * * *`; no public address; both images built from `container/` for linux/amd64 and named by digest. The old published digests do not match these sources.

## Sample sharing (22 December 2026)

This section holds over those above. Bob's K1949 (Q8) holds back a tool whose maker does not state its sample sharing; K1929 (3) has the rest of its handling stated before it is enabled.

- **The fault**: the catalog's `files()` helper gave `sharing: "none"` to every entry that did not say otherwise, so a maker's silence read as "shares with no one"; the generic tools' entries and the log and address tools had it too.
- **The form**: `Handling.sharing` is a `SharingStatement`: a value with its maker's page, the day read and its words, or `not-stated`. Leaving it out, giving a value without its words, or giving an entry a value that shares does not compile. `catalogOf` offers or holds each entry by it, and a held tool is refused as `tool-held` before anything else is looked at. The forced private modes are unchanged.
- **Held back, all 17 makers' tools**: Scanii, MetaDefender Cloud, MetaDefender Core, Defender for Storage, Sophos Intelix, Deep CDR, Glasswall Halo, Joe Sandbox, VMRay, Falcon Sandbox, WildFire, Cloudflare's address lookup, Google Web Risk, Splunk, Sentinel, Google SecOps and Elastic. The reason is the same for each: on 22 December 2026 no maker's page could be read from the session (the environment's network settings refuse their hosts), so no words could be recorded. This does not say that a maker is silent. Trend Vision One, Votiro and Check Point stay held, and have no adapter.
- **Offered**: generic ICAP, syslog over TLS and HTTPS webhook, which have no maker; each is called only under its administrator's own statement, which must say whether samples are shared.
- **Where to read first**, from a web search's digests and the old study, which are leads and not sources: MetaDefender's private scanning, product licensing and privacy policy pages (private mode "not stored or shared"); `joesecurity.org/security` (no sharing but in Cloud Basic); Scanii's security overview, which also names Amazon Rekognition for pictures, a sub-processor the entry does not list. For Cloudflare's lookup no statement about the addresses asked was found. For Web Risk, Google is said to describe what it learns (hash prefixes, not addresses) but nothing was found on whether it shares them. Sophos and Palo Alto keep malicious files, so their value would be `maker-research`, confirmed by the administrator (DEC-168 S10).
- **To settle**: the four log tools are sent counts and never a sample, yet are held by the same rule read to the letter. Whether the rule should reach them is Bob's.

## Makers' pages read (22 December 2026, later the same day)

Bob allowed the makers' hosts, and their pages were read. This section holds over "Held back" and "Where to read first" above. The four log tools are not covered here: another change has them.

**Offered now, four.** Each entry has the page, the day and the words.

| Tool | Value | Where and how long, by its maker |
|---|---|---|
| Sophos Intelix | `maker-research`: called only once the administrator confirms the keeping | The region chosen, but the network traffic of a running sample "might be routed to another region"; files up to 30 days, malicious ones "retained indefinitely" in the United Kingdom. As the entry has it |
| Glasswall Halo | `none` | On the organization's own deployment; removed by its own retention setting, at once through the synchronous interface. As the entry has it. Read in the current version, 2.25.2; the entry cited 2.18.1, "no longer actively maintained" |
| Joe Sandbox | `none`, but for the free Cloud Basic, which the private mode refuses on every call | "All Data Centers are ISO 27001 certified and located in Europe"; "Configurable Data Retention (1 - 30 days max)"; "Secure deletion at any time". **The entry differs**, see below |
| VMRay | `none` | United States or Germany, as the customer chooses; deleted "immediately after processing" or kept "as long as needed", as the customer sets. **The entry differs**, see below |

**Still held, nine makers' tools.**

| Tool | Why |
|---|---|
| MetaDefender Cloud, MetaDefender Core, Deep CDR | `www.opswat.com` refuses automated reading of every page tried (403, "Request blocked"). Not worked around. A person must read them in a browser |
| Scanii | No sentence says whether files sent for scanning are shared. The pages come near: files "are deleted when analysis completes", are never used "to train detection models", and Amazon Web Services is the only sub-processor named for them; but what is said not to be shared with third parties is the checksums. A sample someone emails to Scanii "may be shared with third-party security researchers", which is another route. Reading `none` from this is an inference |
| Defender for Storage | "The service doesn't store scanned files. In limited cases, the service might share file metadata such as the SHA-256 hash with Defender for Endpoint". The file is not kept, but something of it goes to another Microsoft service, and nothing is said of others. Whether that is `none` is a judgement |
| Falcon Sandbox | With `is_confidential` true, which the adapter always sends, the "File is only shown to users within your customer account". The page says this of "visibility of this file in Falcon MalQuery" alone, and not whether CrowdStrike keeps or uses the file itself |
| WildFire | Its [privacy datasheet](https://www.paloaltonetworks.com/content/dam/pan/en_US/assets/pdf/datasheets/wildfire/wildfire-privacy-datasheet.pdf) (12 October 2026) was read once its host was allowed. No sentence says whether samples are shared, or that they are kept for research. It says that signatures made from a sample go "to all other WildFire customers", and that its "Threat research analytics teams" are among those with access to the personal data in files. `maker-research` could be put together from that and the 10 years, but that is an inference. The entry's comment took it for granted; it no longer does. *Where:* the cloud region chosen, on Google's servers, though support and affiliates may process it elsewhere. *How long:* benign 14 days, malicious 10 years, less if the customer deletes the file in the portal. `wildfire-results` says reports are kept indefinitely; the datasheet says 10 years for the personal data in them |
| Cloudflare's address lookup | Its page says nothing of what becomes of the address asked |
| Google Web Risk | The page says the server "never knows" the addresses asked, since hashes are sent, but not whether what it receives is shared; nor does Google Cloud's service terms page name the product |

**What the entries now say wrongly.** The codes and their meanings are in the contract, which another change is editing, so they were left:

- `joe-files` and `joe-results` mean "kept until the customer deletes it"; its maker says at most 30 days. Joe Sandbox's region is `not-stated`; its maker says Europe.
- `vmray-files` means "not stated beyond the account"; its maker says the customer sets it, down to immediate deletion.

**Corrected** the same day, while `claude/below5` was integrated: a code `joe-region`, and the words of `joe-files`, `joe-results` and `vmray-files`. They had to be right before either tool can be enabled in a team's copy: K1929 (3) has the rest of a tool's handling stated first, and an administrator would read a wrong period.

**Checked**: the package's types, Biome on the catalog, and the catalog's tests alone, all passing. No test was added or changed: the one over the real catalog already asks each offered tool for its page, day and words.

## Questions (not raised here)

1. `vzbf9v`, for Bob: MetaDefender Cloud, Joe Sandbox, Cloudflare and Web Risk do not state where they process, or for how long they keep results; the old catalog held a tool back only for unstated sharing. Recommend keeping that, each unstated part shown as not stated. Followed.
2. `mnm1vy`, technical: whether this catalog and the AI providers' share one contract. Recommend deciding when `fleet/agent` is written; nothing here assumes it.
3. `77eh8j`, technical: this package keeps state in the file store and reads a clock, so it is not pure as `6dcx6m` has the tier. Recommend saying the fleet is in the tier for its dependencies, not its purity.

## Fixes

From the blind verification (`file-scanner-verify.md`): 31 findings, all fixed but for one of the tests V31 names. Each behavior fixed has a test, except where a line says otherwise.

- **V1** fixed: an ICAP answer without its whole header, or without the inner response it announces, is `service-unreachable`; a finding already named stands.
- **V2** fixed: any response sent in the file's place is undecided, whatever its status; the test that held the old reading now holds this one. *Tradeoff:* a server that never uses the 204 the call allows gives no clean word.
- **V3** fixed as far as the image can see: a RAR anywhere in the file's bytes, in what a ZIP's members expand to, or in what a gzip file expands to is `unopenable`. One deeper, or in a 7z, xz or bzip2 archive, still has only ClamAV's word, which was not run.
- **V4** fixed: a directory or member placed outside the file is no directory or member, and a look that fails is that one file's `engine-error`.
- **V5** fixed: a package whose members come to more than the file they are in is converted as it came, and the copy stops at the render's deadline (the deadline itself has no test of its own).
- **V6** fixed: a program runs in a process group of its own, killed whole at its time, and its pipes are not waited on.
- **V7** fixed: the set in use is replaced only when it is still the one the run began from, and a mirror asked for while a run is at work is answered by that run.
- **V8** fixed: every wait on a tool ends at the call's time, and closing the socket is not waited on.
- **V9** fixed: every request to a container has a limit (its work's own figure and 5 minutes, or 15 minutes for hand-overs).
- **V10** fixed: a Scanii error is undecided, and a finding that is neither malware nor about what a picture shows or a text says is `suspicious` under its own name.
- **V11** fixed on the safe side: 30 to 69, and anything outside 0 to 100, is undecided. Sophos's page could not be reached from here (host not allowed), so the bands are still unconfirmed at their source.
- **V12** fixed: a clean word, a sandbox's reference or a rebuilt file given before the file was read whole is `service-refused`.
- **V13** fixed: only Cloudflare's stated success with a result is an answer; a risk without a name is given by its number.
- **V14** fixed: only the editions `light`, `pro` and `enterprise` confirm the private mode. The exact words of the account's answer are an assumption.
- **V15** fixed: the result must be the whole word.
- **V16** fixed: a credential the tool repeats, plain, percent-encoded or in base64, is replaced by `[withheld]`; a sandbox reference that holds one is refused.
- **V17** fixed: an answer that is not JSON is the platform's, `renderer-unavailable`, `again: true`.
- **V18** fixed: a failure of the file store on the scanner's own objects is `store-unavailable`; a run without results is no run, and its copies are removed.
- **V19** fixed: in a run stopped at its time, files it had ended keep their results, files it did not come to are `batch-budget`, and only the run's first file can be `ScanTime`, so sending the rest again always gets further.
- **V20** fixed: a private, local or reserved address is `host-not-public` for a tool reached over the public network. A public name that resolves to a private address cannot be told by its form.
- **V21** fixed: the reserved IPv4 and IPv6 ranges and private name endings are refused, by the same check as V20.
- **V22** fixed: the client checks every reason, cause, outcome, privacy, tool, signature set, limit and list. A version may still name a tool of a later build, since it must always say which build answers.
- **V23** fixed: a cause in no known form is that file's `engine-error`.
- **V24** fixed: a run that puts its set in use removes every signature file the set does not name.
- **V25** fixed: a file's particulars go at the start of the body, their length in a header.
- **V26** fixed: the delete is tried three times, then the copy's name is in the verdict (`copyLeft`), and a tool's test fails with `copy-not-deleted`.
- **V27** fixed: a ZIP that is neither Word, PowerPoint nor OpenDocument text or presentation, and an OLE2 file with neither a Word nor a PowerPoint stream, is `not-an-office-document`; a PowerPoint 97 file goes to the presentation program. The test's bare OLE2 document now has a Word stream. A workbook with a Word document inside it is still taken for Word.
- **V28** fixed: `run-failed` is tested, and a file store failing at any step no longer throws out of the run.
- **V29** fixed: `Deps.limit` is the one source of time limits; `wait` could not serve, since it is a pause that a test's clock takes at once.
- **V30** fixed: the copy through `FixedLengthStream` is handed to `later`.
- **V31** fixed for every test named but `tools.cases.ts:710` (a tool on the organization's own network): it proves the contract's `ToolEntry.reach`, no canon entry, so it cites none (`jjnbmj`).

**Contract changes** (no package uses this contract yet): `StoreCode` gains `store-unavailable`, and `version` may answer it (V18); `ToolCode` gains `host-not-public` (V20); `Verdict` gains the optional `copyLeft` and `TestFailed` gains `copy-not-deleted` (V26); the comments on `batch-budget` (V19) and `defender-files` (V26) say what is now true.

**Tests now**: 96, all passing: workerd scan 13, mirror 14, safe view 6, worker 4, tools 22, catalog 7; Node client 7, scanning image 11, renderer image 12.

## At the integration of the four workers

Where this section and those above differ, this one holds. The workers' harness gives one bucket, `FILES`. The four workers share one form for: the version (`worker`, `build`, then what is the worker's own), an unknown route (`route-unknown` with the build, status 404), and no answer (`worker-unreachable` with the platform's status, or null; `answer-unreadable`). `scanner-unreachable` and `scanner-answer-unreadable` are now `worker-unreachable` and `answer-unreadable`; what the platform answers in the scanner's place is `worker-unreachable`, not an unreadable answer. `scanner-absent` stays, since this client alone takes an absent binding. The contract and the client compile without the Workers types. Question 1's recommendation is followed; question 3 is answered by harvest map §6 item 311 (f).
