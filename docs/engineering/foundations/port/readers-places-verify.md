# Verification: units P and F (places in web pages and photos; the text layer's maker in a ranged PDF)

Read against the canon, the two contracts and the four standards groups; the builder's tests were not rerun. Probes were run in plain Node, outside the repository.

## Findings

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `packages/found/formats-pdf/src/producer.ts:42-49,57`; carried by `src/reading.ts:340,361` |
| V2 | defect | `packages/found/formats-pdf/src/producer.ts:65-66` |
| V3 | gap | `packages/found/passages/src/bounds.ts:86-92` |
| V4 | gap | `packages/found/passages/test/bounds.test.ts:324-333` |
| V5 | gap | `packages/found/passages/contract.ts:89-95`; `src/bounds.ts:148-152` |
| V6 | gap | canon `1p1nf9`, `ctbwte`; `src/bounds.ts:22`, `contract.ts:372`, `test/bounds.test.ts:308` |
| V7 | standard | `packages/found/passages/src/bounds.ts:86`, `:18-20`; `src/extent.ts:190` |

**V1. The producer's text has no bound, and every range now repeats it.** `producer`, `creator` and `ocr.engine` are the file's strings at full length, up to the 4 MiB direct-object ceiling, with `engine` a second copy of whichever matched. *Evidence:* a 20-page file with `/Producer (Tesseract xxx...)` of 4 million characters, read a page at a time, answers 160,002,860 characters of producer as JSON over its 20 ranges, 8 million a range. *Breaks:* the task's rule that hostile input is bounded everywhere by a `found/runtime-limits` row. The unbounded string was there before in the whole reading; the change multiplies it by the ranges. A cut must be the same in both paths, since the contract promises the range states what the whole reading does. It needs a row (runtime-limits is another unit's file). `/Title` has no bound either and is also on every range.

**V2. An information dictionary that is there and cannot be read is reported as naming no producer.** `infoDict()` returns `null` both for no `/Info` and for one that does not parse or is over its ceiling, and `readProducer` answers `no-producer-metadata` for both. *Evidence:* `/Info 91 0 R` with `/Producer (Tesseract)` and a 5 MB `/Junk` string gives `why: "no-producer-metadata"`, with the note `over-bound limit.pdf.direct_object` beside it. *Breaks:* the contract's `ProducerWhy`, where `info-unreadable` is "The information dictionary could not be read". The logic predates the change, which now states it on every range. No test reaches `info-unreadable` through a document; `test/contract.test.ts:128` hands it to `classifyProducer` directly.

**V3. A photo admits parts and envelope items.** In an `image` document a `doc-part`, and an `envelope` item with no anchor (a comment, a core property), are answered `ok`, undetermined at `part_list`. *Evidence:* `checkExtentBounds({kind:"doc-part",ref:"r",part:"p",element:"e"}, {container:"image", ...})` gives `{ok:true, within:"undetermined", level:"part_list"}`; an `image` by `part` there is refused `extent_not_a_container`. *Breaks:* `vf3zdg` (an address outside the container's own extent is refused by name), and the contract's "a standalone image is one page, page 0". The part list is not unheld: the kind holds none. It predates the change, as does the same answer for `plain-text`; a PDF also gives it. The contract does not say which is meant, so it should.

**V4. The refusals in a photo are tested for two kinds only.** The contract names "a paragraph, cell or shape of a standalone image"; the test tries `doc-para` and `image` by page. Adding `sheet-cell`, `sheet-range`, `slide-shape` or `doc-table` to `HOLDS.image` would pass every test. The web page's list beside it covers every kind. *Breaks:* the contract promise of `ExtentWrongContainer`; `2nzkzj`. The behaviour is right today (probed).

**V5. A region of a photo's page has no meaning and is admitted.** `pdf-page` 0 with a `rect` in an `image` is admitted as undetermined, `page_box` `not_held`. `Rect` and `RectSpace` are PDF default user space, which a photo does not have, so no fact could ever settle it. The port report says readers should state none; the contract, which is all a reader's author sees, does not. *Breaks:* `xh1y8s` (the contract carries the promise in full); `g89895` is for a bound the record cannot check, not one that cannot exist. At the least, say it in `PdfPageExtent`'s doc comment.

**V6. The canon still says the opposite, and the code cites it.** `1p1nf9` (settled) refuses "an extent inside a web page" while no reader produces one; on this branch `openDocument` is only declared, so none does yet. `ctbwte` (open) says "no extent inside a web page can be cited". The new acceptance test cites `1p1nf9`, a rule of refusal, for a paragraph that is admitted. *Breaks:* `1p1nf9` and `ctbwte` as written, `c5whws`. For the coordinator: fold the wording proposed in `readers-contracts.md` with the merge, then retitle the citations (`2807jn`). Nothing in the code is wrong once that is folded. No entry places a photo's text either.

**V7. Comments the change made false.** `bounds.ts:86` says "no other document read here has pages", while line 101 and `HOLDS.image` give a photo a page. `bounds.ts:18` says the kinds "address a place in one kind of document", while `doc-para` is now in three and `pdf-page` in two. `extent.ts:190` calls the unproduced kind "a region of a web page", which the contract now narrows to its markup. *Breaks:* `253mer`.

## Checked and sound

- A web page: `doc-para` inside, at the count, past it, with a run, with no count held and with a held zero; every other kind refused by name, an anchored comment included; `dom` still `extent_unproduced`.
- A photo: page 0 inside; page 7 refused with the figure 1 whatever count is held; a member image refused.
- Canonical forms: `src/extent.ts` is unchanged, so no address moves.
- The producer of a range equals the whole reading's, opened (four ranges asked for at once) and unopened, for 15 files: no `/Info`, one dangling, an array, a direct one; UTF-16, odd-length, numeric, indirect, cyclic, control-character, unclosed and multi-megabyte producers; an OCR creator behind another producer; an undecodable title. Notes agree where compared; nothing threw.
- Workers: no module state, no promise lost, no clock or randomness. No old ids, TODOs, SQL or English in place of a code.
