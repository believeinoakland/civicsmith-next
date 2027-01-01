# p16-fetch-folder: nsw2rrypj mended in intake/fetch

Branch claude/p16-fetch-folder, commit 53208be4a, on top of claude/p16-fetch-archived. Not pushed; no pull request. `pnpm check packages/intake/fetch` passes, Biome too, and the key list is up to date.

## What was done
- The flaw is as the notice says: `judge` (src/order.ts) refused every call but a member's own under `{ directed: "none" }`, and an existing case showed `fetch_not_callers` for the scheduler.
- `archiveFolder` (src/archive.ts, `presentingForFolder`) now takes the scheduler's unsigned order under no act, but only where fetch's own table `held_address` has the address, which `keepIndexRows` fills as a capture is recorded. Any other address is refused as before. So what the record holds directs the asking, not the caller (rsmtt6).
- Its like in the package: `archiveRows`, `fetchAddress`, `fetchPart`, `renderPage`, `openVisit` and `judgeOrder` still refuse such a call, as the task asks.
- One case added in test/workers/archive.cases.ts. No assertion was changed.

## Contract changes (comments alone; no signature)
- `archiveFolder`: which order it takes, why it may, that it names nobody, and that a pause stops it.
- `Order`, `FetchNotCallers`: each said flatly that no such order is taken; each now points to `archiveFolder`.
- Must act: none. `canon merged --dry-run` raises only the notice to intake/gathering that p16-fetch-archived already states.

## Notices
- nsw2rrypj: met here. Whoever lands this closes it with `canon notices-done nsw2rrypj --by <number>`.
- nbcbp264x, n72edy8ab: mended by p16-fetch-archived beneath this branch; they close with that one.
- Raised: ndmg2ygz7 (flaw, on `keepIndexRows`). `held_address` is never exported, so in a team's copy put back no earlier document's address is known: a folder still unread then is refused, and later index rows aren't kept with their document. Seen by reading, not run. Not mended here, because it widens what an export carries, a case in test/declared.test.ts states the opposite, and the units of the two kinds of copy are changing these classes.

## Not verified
- intake/review was not run against this. It must give the address that `oweAttestations` was told the document came at. The contracts say so in the same words, but where a redirect led elsewhere, which of the two addresses intake/attestations passes to `keepIndexRows` was not checked, since its code was not to be opened. If they differ, such a document's folder is still refused. Whoever lands w4-review should check that one line.

## Technical decisions
- Held is judged from fetch's own rows, not taken from the caller's word. Tradeoff: an address that `keepIndexRows` was never told of is refused (see the two points above).
- The asking presents no browser and no member, as `askAttestor` does to the same archive. Tradeoff: the archive sees a request that doesn't say what sent it. The other way, the capturing member's browser, isn't known to fetch, and taking it from the caller would let a parameter say whose act it is.
- A pause of unattended fetching stops it (`unattended_paused`), though it only follows up a member's own capture. Tradeoff: the folder is read later, once resumed; under a request's act that finishes what a member asked for, it is read during a pause.

## Possible question for Bob (none needed to land)
- dn5xhj says every search and capture presents as the act of the member behind it. This index reading is taken as neither, since no member asked for it. Options: (a) name nobody, as built, at no cost; (b) keep with each held address the member who captured it and present as them: a new column, a change to `keepIndexRows` and its caller, and a member's browser shown for something they didn't ask for. Recommended and built: (a). I judge it technical; if the lander thinks it Bob's, raise it on dn5xhj, ending "Do you agree, Bob?".
