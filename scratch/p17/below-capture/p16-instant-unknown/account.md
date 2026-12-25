# p16-instant-unknown: account

State: done and committed on claude/p16-instant-unknown in /home/user/p16-instant-unknown, with origin/main merged in at 6292a6ffb (619, so 608 and p16-fetch-folder are in). NOT pushed, no pull request opened. An earlier worker wrote most of the code; this one reviewed it, merged main, finished the users and ran the checks.

## Done
- (a) kernel/provenance, n64q7711z: `ServedWithPage.archivedAt` is `Instant | "not_told" | null`. For `not_told`, the part's hop to its publisher has `asserts.at` null and evidence `{kind: archive_claim, archive, archived_at: "not_told"}`. `null` beside an arrival from an archive is still refused (`observation_malformed`), which answers the notice's open point. A plain capture through an archive (`FetchedViaArchive`) still must have an instant.
- (b) fleet/browser, nckq250j3: `Load.mementoDatetime: string | null`, from the answer the load ended in; each redirect is a load of its own, with its own value. In a place (a signed-in visit) a value that holds an address is given as `null`, as the other headers there are.
- intake/fetch: `RenderLoad.archivedAt` is read from that header; `Overseer.handedOver`, `#loads` and `#loading`, and the guess, are gone. CLAUDE.md follows.
- edge/words: `not_told` of provenance is under `UNMET` as `between_programs`: no act answers it to a person.

## Contract changes, with users
- kernel/provenance `ServedWithPage` (type, comment), `ObservationMalformed` (comment). Must act: intake/gathering.
- fleet/browser `Load` (new required field). Must act: none; intake/fetch is brought into step here.
- intake/fetch `RenderLoad` (comment alone). Must act: intake/gathering.
- `canon merged --dry-run`: two contract notices, both to intake/gathering, taken up with claude/w4-capture-family.

## Beyond the packages the task named
- The required field broke the type check of five more packages' stand-in browsers. One line each in test/workers/browser.ts of intake/attestations, capture, file-safety, member-sign-ins and sources; nothing else there. Units rewriting intake/capture may meet it as a small conflict.

## Checks
- `pnpm check` of kernel/provenance, fleet/browser, intake/fetch, edge/words: 150 tasks passed. The first run had stopped on the type check of member-sign-ins, mended as above.
- Type check of the five and of ui/document: clean. The five's own tests were not run; `ci` runs them. Biome: clean. `package-keys --check` of the four: up to date.
- Cases: one new in fleet/browser (visit.test.ts); in intake/fetch and kernel/provenance the case on hq1y65 that was there is extended. fetch's lost its part on side-by-side redirects giving `null`, which is no longer the behaviour; its loads are now made side by side and each has its own instant.

## Notices
- To close once the pull request has a number: `canon notices-done n64q7711z,nckq250j3 --by <number>`. Not closed yet.
- Left open, as the task says: n317q9hgw, nc81j0dzq, nzc2vycb5 on kernel/provenance (export classes of item 556, with claude/p16-copies-declared).

## Technical decisions
- A load with a status other than success now has its instant where the archive gave the header, since that tells a copy of a source's refusal from the archive's own. Tradeoff: it rests on the archive sending the header with its copies alone.
- `Load` gives the header's raw text, and intake/fetch parses it (`httpDate`); text that is no date counts as not told. Tradeoff: the browser knows one archive header by name, but not what it means.
- The field is required, not optional. Tradeoff: the five one-line edits, against a browser that could leave it out unnoticed.
- fleet/browser's client refuses a load told without the value, so its image must be built with the Worker at the next release (OWED.md says so already).

## For whoever lands it
- docs/engineering/slices/port/owed/p16-instant-unknown.md has Met, Owed by others and Must act. faults-now.md and docs/harvest/HANDOFF.md still say the two notices have no job: the records worker's to change.

## Questions for Bob
None.
