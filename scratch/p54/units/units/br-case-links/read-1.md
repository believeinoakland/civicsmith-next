# br-case-links: first reading (b429c7dc6c whole; head now d6b58eb7ad)
Read line by line: bddece0865, 615914ef98, a9a433290b (b429c7dc6c brought documents alone). Nothing of weight 1 or 2 found.

## The questions
1. **Links: right.** Own list, by searching: every `publicCase`, `entryAt`, `publicDocketOf`, `docketOf`, `filingAt`, `importedAt` of ui/case; ui/question relies.ts:51; ui/projects project-seen.ts:400, project-cases.ts:56; ui/home home-areas.ts:146; ui/entry parts.ts:39-40; slice/public-read feed.ts and slice/import + import-arrivals addresses.ts (both by `publicPath`). Held against `publicPath`/`readPublicPath`, `AT` of ui/published and of ui/case. ui/settings makes none.
   **Layers:** `canon tiers ui/case ui/published`: none on a higher tier; ui/published imports nothing of a member's screens. **Load:** everything under /app takes `SCREENS`, which had the public screens already, so nothing more is sent; a stranger's page (published.ts, entry.ts) never reaches ui/case.
2. **Who learns what: no leak.** An outcome left out and its why come from the owners' check alone; `outcomes_carried` tells no cure that the reader may not see, so words that are null there are expunged ones. A paper's address and day come from the reader's own copy or held_document; an unnamed source's paper has no address in a case and stays without a day.
3. **True in each state.** `isBack` agrees with `rowOf` for placed, received, withdrawal_listed; a declined or taken-back filing gets no acts. The prepared entry's text is canonical JSON, so reading it back is exact. The shell's sentence holds for every attested op (docket, case, a word for a document, export).
4. Older cases: no case expects a changed sentence; docket.test.ts's prepared text is rightly an entry. None of the three lists of BUILDERS.md is touched, by my commits neither.

## Found
- Weight 4, mended (4d4479aaa5): "Anybody will read it so" above an entry to sign left out that its public page leads to its file too.
- Weight 4, mended (d6b58eb7ad): the review copy's file and "left out" on a draft still said "a document" for a paper with no title; they take the public page's name now.
- Weight 5, left: on Docket, a filing whose entry was taken back keeps the mark "signed" in the list (docket-filed.ts:120); the words beside it say that it was taken back.

## Built: 2-11 (nafw5bzyr), d6b58eb7ad
`materialTitle` (ui/published src/cites.ts, in its contract): the title; else "<address>, as the team took it in on <day> (UTC)", both from the signed facts (`origin`, last hop of `custody`); else "A document with no title". Used by `documentCalled`, evidence.ts and rules.ts, so everywhere on the page and in a review copy by its link. No signed form changes. New case test/by-address.test.ts, passed by `once` at its first run.
Not the other parts of nafw5bzyr (1-15, 1-16, 2-13): not looked at, so the notice can't close by this.

**Read by nobody but me:** 4d4479aaa5, d6b58eb7ad.
