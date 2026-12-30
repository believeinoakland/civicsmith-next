# Verification of the foundations' notices

22 December 2026, branch `claude/s-notices-found` at `4c6e935e`. Read-only; the packages' tests were not run. **Eight findings: five defects, two gaps, one standard.** Four defects are dates or names that a cleaned file keeps; the fifth is long work in a PDF range that never yields. V3 and V4 are older than this change.

| Id | Severity | Where |
|---|---|---|
| V1 | defect | `packages/found/images/src/clean/package.ts:111-120` |
| V2 | defect | `packages/found/images/src/clean/package.ts:86-106` |
| V3 | defect | `packages/found/images/src/clean/package.ts:108` |
| V4 | defect | `packages/found/images/src/clean/package.ts:144-148` |
| V5 | defect | `packages/found/formats-pdf/src/reading.ts:310-311,317` |
| V6 | gap | `packages/found/formats-pdf/src/reading.ts:315-317` |
| V7 | gap | `docs/engineering/slices/below/notices-found-port.md:3` |
| V8 | standard | `packages/found/formats-pdf/src/bounds.ts:39-40` |

## V1 (defect)

`packages/found/images/src/clean/package.ts:111-120`

A cleaned deck still tells when someone reacted to a comment: the `time` of a reaction (`powerpoint/2022/03/main`, `instance`) in `ppt/comments` is kept. So is the `time` of a task's history in the older namespace (`powerpoint/2019/12/main`, `event`, Office 2021); only the 2022/08 one is fixed. The deck test covers only the forms the code names, so it passes. Evidence: probe img.test.ts, both answers keep time="2019-03-04T09:41:27.123". Microsoft's MS-PPTX page for CT_ReactionInstance states `time` as required, in UTC; the Open XML SDK page states p1912:event with `time`. The attribute layout around them in the probe was written by hand, not saved by PowerPoint.

**Breaks:** canon tk2hrm, k8jkfx; contract.ts cleanDocument ("the dates its program recorded").

## V2 (defect)

`packages/found/images/src/clean/package.ts:86-106`

A cleaned Word file still tells who reacted to a comment and when: `dateUtc`, `userId` and `userName` of a reaction (namespace `office/comments/2020/reactions`) in `word/commentsExtensible.xml` are kept, since only w16cex:dateUtc and w16du:dateUtc are removed there. Evidence: probe img.test.ts keeps the time and both names. That MS-OREACTXML defines this namespace with CT_CommentReactionInfo and CT_User, used in commentsExtensible, was confirmed; the three attribute names are from the verifier's knowledge, because the specification's host is blocked here. Check them before fixing.

**Breaks:** canon tk2hrm, k8jkfx; contract.ts cleanDocument ("without its authors, the dates").

## V3 (defect)

`packages/found/images/src/clean/package.ts:108`

A cleaned deck with classic comments still names its commenters' accounts: `p15:presenceInfo` (`userId`, `providerId`, `powerpoint/2012/main`) under `p:cmAuthor` in `ppt/commentAuthors.xml` is kept; only `name` and `initials` are emptied. Word's own presence ids are emptied. The gap is older than this change, but the change's report and comment speak for who as well as when. Evidence: probe img.test.ts keeps userId; MS-PPTX 2.4.3.7 states both attributes and that an id may hold the author's name.

**Breaks:** canon k8jkfx; contract.ts cleanDocument ("without its authors").

## V4 (defect)

`packages/found/images/src/clean/package.ts:144-148`

A cleaned OpenDocument file keeps an annotation's `meta:date-string`, the written date and time of the comment; only dc:creator, dc:date and meta:creator-initials are emptied. Older than this change, but it breaks the rule the change now cites. Evidence: probe odf.ts keeps <meta:date-string>2019-03-04 09:41</meta:date-string> beside an emptied dc:date.

**Breaks:** canon tk2hrm; contract.ts cleanDocument.

## V5 (defect)

`packages/found/formats-pdf/src/reading.ts:310-311,317`

A range's new link work never gives the thread back while it runs. All of a page's links are gathered and each is matched against all of the page's glyphs, and only then is `sl.add` called, once, with the number of links; the files attached to the whole document are hashed with no call at all. Cost is links times glyphs. Evidence, probes pdf.test.ts and pdf2.ts: 20,000 links on a page of 5,000 glyphs took 6.1 s in one stretch; 2,000 links on 20,000 glyphs took 2.5 s with no yield; 30 annotations naming one 8 MB file hashed it 30 times, 3.8 s, no yield. The page without links took 23 ms. Before the change a range did none of this. No test asks for a yield within links or attached files (range-yield.test.ts is unchanged).

**Breaks:** contract.ts OpenOptions (`yieldNow` awaited between bounded slices of each range's work), on which found/reading `localReader` rests.

## V6 (gap)

`packages/found/formats-pdf/src/reading.ts:315-317`

The files attached to the whole document are added to the first page's range with no ceiling and are not counted against the 65,536: a name tree of any length is listed and every file hashed in that one answer. The entry asks that no more than a piece be held. The contract says the files come with the first page, but not that they may pass the figure it states for links. By reading; not run at that size.

**Breaks:** canon 8gthb9; contract.ts PageRange.

## V7 (gap)

`docs/engineering/slices/below/notices-found-port.md:3`

"None is left open" is no longer true. After the branch was cut, merge d66ae52f raised three notices on found/reading: nf7teayf3 (OpenedDocument), nfk5b9snv (UnreadCode), ng4jz4gc3 (openDocument). They have no row. The same merge added a second difference to njgfz5d83 on found/redaction, whose row was judged on the first alone. These name behavior: `structure()` is now refused where `structurePiece` still gives everything, and both packages call `structure()` (found/reading/src/local.ts:91, found/redaction/src/reading.ts:75). Merge main in, then judge the four; do not close njgfz5d83 on the present row.

**Breaks:** the task (every open notice, one row each); canon 8gthb9; `canon notices dgh7f2`, `canon notices n86pp6`.

## V8 (standard)

`packages/found/formats-pdf/src/bounds.ts:39-40`

The ceiling on links is an alias of the row for image placements. It has no row of its own, so a change to the image figure moves the link promise unseen, and the row's name does not say that it also governs links.

**Breaks:** bounds.ts:1-2 (every ceiling a found/runtime-limits row read by name).

## What was checked and holds

- `found/signatures`: both (a) rows. The package is unchanged; its entries were read, its code was not audited again.
- `found/jurisdictions`: the validator, `rereadDue` on a guide and on a view's `bases`, and the shipped guides' text. Only the consent decree guide states a dated event. `slice/guides` drops `confirm_by` today, as the report says.
- `fleet/ocr-worker`: the count now comes from the refusal, and a null count still answers `capture-too-large`.
- `found/formats-pdf`: a broken or oddly ended attached file gives the same links by range as whole, with its notes. `fleet/pdf-worker` opens by range but asks for no range, so the new `links` doesn't reach it.
- (a) rows opened in code: `njqbyymfk` (an archive ZIP with a tail is refused, by probe), `nk1cd5kr0`, `nvxjgt6hd`, `n3a9h4m0s`, `ntp7ej7wp`. The other (a) rows were judged from the notice's text and the row's reason, not from the code.
- The new citation titles match the canon.

The probes are in `/tmp/claude-0/s/640740216903/scratchpad/notices-found`, which does not outlive the session. No file saved by Office or LibreOffice was used.
