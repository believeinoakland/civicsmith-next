# `slice/public-read`: the blind verification

22 December 2026, on `06dd9ff`. Paths are under `packages/slice/public-read/`. The package's own tests were not run. "Probed" means a case of my own, run in workerd through `test/workers/support.ts`; the rest was found by reading.

## Defects

**V1. A finding's key that an order withholds is told by the files' names and by the fingerprint page.** `src/files.ts:75, 77`; `src/pages.ts:454`
- *Wrong:* a finding's file and its signature are named `<case>-<edition>-<key>.json` and `.json.sig`, and a fingerprint's `places` give `findings/<key>/finding.json`, whatever is withheld. `Shown.signatureBy` and `opening` withhold the same key.
- *Probed:* with `findings[1].key` and `chain[1].key` sealed, the case page never says the key `secretkey`. The door still serves `CASE-...-1-secretkey.json` and `CASE-...-1-secretkey.json.sig`, and the fingerprint page of each gives the path with the key. The served finding also names the question, so the key and the question are joined again.
- *Also:* the served manifest lists the same paths. Its bytes are `slice/publication`'s (`readPublishedFile`), so that half needs a notice to that package.
- *Breaks:* `t5w5rx`; `0dzqr5`; `slice/publication` `signaturesOf` ("whoever shows them to the public leaves out each that would").

**V2. The case page gives a signature that the door refuses as withheld.** `src/shown.ts:182-191`; `src/pages.ts:187`
- *Wrong:* `signatureBy` asks only about the paths of keys, questions, digests and ids. It passes over an order on the document, on the finding's words, or on the signature's own file. `signature` is then never `null` for a part.
- *Probed:* with the minutes sealed as a `material`, the page gives the signature over them, while `material.sig` answers `file_withheld`. With `chain[1].claim` sealed, `finding.json` is withheld and its signature is given. With `findings/dredging/finding.json.sig` sealed as a file, the same signature is on the page.
- *For* `case.md.sig` sealed as a file, the case's own signature is given too; `publishedEdition` hands it over, so that one is partly `slice/publication`'s.
- *Breaks:* contract, `SignedStatement` ("or `null` where it is withheld with the text it is over"); `t5w5rx`.

**V3. An account within every stated bound makes `showAccount` throw.** `src/start.ts:45-55, 95`; `src/face.ts` `set`
- *Wrong:* `IDENTITY_LIMITS` allows 50 kinds and 50 focuses of 10,000 characters each, and 100,000 of why. They are kept in one row, which the store bounds. Text that takes three bytes a character goes past that, and `must` throws.
- *Probed:* 50 kinds and 50 focuses of 10,000 Chinese characters throw `public-read: a row of settings was refused (row_malformed)`. The same count in ASCII is accepted.
- *Breaks:* `19f91f` (a refusal is a code; an exception means a defect); contract, `IDENTITY_LIMITS` and `showAccount`.

**V4. The page of one project's cases gives the address of another page.** `src/pages.ts:136`
- *Wrong:* `listCases` takes a project, which no public address can name, and the head leaves it out.
- *Probed:* the first page for a project says its address is `/public/cases`, which is every project's list. The second says `/public/cases?after=<position>`, which the door refuses as `position_unknown`, because the position is of the project's list.
- *Breaks:* contract, `PageHead` ("the page's own address"); `15k68j`.

**V5. A PNG that cannot be opened is accepted as the logo.** `src/logo.ts:40-43`
- *Wrong:* the only test is `stripMetadata`, which walks the container and by its contract never decodes. So `logo_does_not_open` is given only for a broken container.
- *Probed:* a PNG whose image data is the text `<script>alert(1)</script> not zlib` is accepted, and so is one of 0 by 0 pixels. The door serves each `in_page` as `image/png`, on every page's head.
- *Breaks:* contract, `LogoDoesNotOpen` ("is of a kind a logo may be, and does not open").

**V6. Where all findings are withheld by several orders, the one named is not the one placed first.** `src/shown.ts:173-175`
- *Wrong:* it names the order that withholds the first finding in the case's order.
- *Probed:* entry 1 seals `findings[1]`, then entry 2 seals `findings[0]`. The page says `withheld` by entry 2, for `findings` and `signatures` alike.
- *Breaks:* contract, `Withheld` ("by the one placed first, where several withhold it").

**V7. The item on a lost domain changes when the loss began.** `src/items.ts:62-73`
- *Wrong:* `since` is the first check after the last verified one, though the verdict may have lapsed before it.
- *Probed:* verified on the 21st, with no check made. On the 25th the item is raised at the 24th, when the three days passed. After a check on the 26th finds no file, the same item (same id) says it was raised on the 26th.
- *Breaks:* contract, `PUBLIC_READ_ITEMS` ("open from when the claimed domain, once verified under this claim, is so no longer").

## Gaps

**V8. An entry that an order withholds keeps its old `updated` in the feed.** `src/feed.ts:67, 73`
- *Wrong:* only a taking back changes `updated`. A feed reader refreshes an entry when that changes, so one that already has the entry can go on showing the withheld words.
- *Probed:* after an order an hour later, the entry's content is the withheld phrase and its `updated` is still the first instant.
- *Source:* `t5w5rx`, `2xm2c4`. The contract does not say what `updated` is; the instant of the order's entry would do.

**V9. The test that cites `wbh9js` never checks when an edition was signed.** `test/workers/reads.cases.ts:82`
- *Wrong:* it checks `publishedAt` alone, and no test names `signedAt`. A page that lost or swapped it would pass.
- *Source:* `wbh9js`; `c5whws`; contract, `CasePage`.

**V10. Contract promises with no test.** `test/`
- `publicAddressOf` is called by no test, and no test reads a page while the copy's address is not known (`PageHead.address` and a feed entry's `address` being `null`). My probe found both right.
- A JPEG logo, the second of the two kinds: `src/logo.ts:22-29`.
- A feed of more than `PUBLIC_PAGE_MOST` entries: `src/pages.ts` `feedPage`.
- A finding's page cut by `PUBLIC_PAGE_BYTES`, with its `next`: `src/pages.ts` `findingPage`.
- What an order does to a signature whose text it withholds (V2), and to a file's name (V1).
- *Source:* `2nzkzj` (a test proves a promise the contract makes).

## Standard

**V11. The size of an opening is stored and read, and nothing uses it.** `src/seals.ts:55, 73, 80`; `src/tables.ts:77`
- *Wrong:* the column `bytes` of `openings` is filled and carried into `Opened`, and no code asks for it. Once installed, taking it away needs a migration.
- *Source:* `h6t7f0`, which makes a needless column costly. Best removed before the first merge.

**V12. A comment tells of work not yet done.** `src/outside.ts:8`
- *Wrong:* "a version of either that does not have it yet" describes the state of the port, and goes stale when `intake/fetch` and `slice/network` merge.
- *Source:* `253mer` (never process, never open work).

**V13. The stand-in for `intake/fetch` and `slice/network` is not held to their types.** `test/workers/support.ts:523`
- *Wrong:* `as unknown as Outside` lets a change in either contract pass unseen, and these answers are the only proof of the domain check and the copying of seals.
- *Source:* `gjgwft`.

## Looked for and not found

- No public read writes, or keeps anything of its reader. No module holds state between requests, and no promise is left unawaited.
- A case prepared, half signed or never made gives one answer. The keys of owners of unpublished projects are not listed. Positions in a finding's page are places in the whole record, so they do not count what was left out.
- Evidence and replies are only downloaded, whatever they hold.
- `readPulledPage` did not throw on half characters, infinite numbers, deep nesting inside an entry's text, a gap in numbering or a `__proto__` field.
- Every citation's title is the entry's title now. No old id, `TODO` or foreign SQL.
