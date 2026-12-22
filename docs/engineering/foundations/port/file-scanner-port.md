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

## Questions (not raised here)

1. `vzbf9v`, for Bob: MetaDefender Cloud, Joe Sandbox, Cloudflare and Web Risk do not state where they process, or for how long they keep results; the old catalog held a tool back only for unstated sharing. Recommend keeping that, each unstated part shown as not stated. Followed.
2. `mnm1vy`, technical: whether this catalog and the AI providers' share one contract. Recommend deciding when `fleet/agent` is written; nothing here assumes it.
3. `77eh8j`, technical: this package keeps state in the file store and reads a clock, so it is not pure as `6dcx6m` has the tier. Recommend saying the fleet is in the tier for its dependencies, not its purity.
