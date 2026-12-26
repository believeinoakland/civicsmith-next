# `w10-orders-beneath`: court orders, the deletion of a whole edition and a home left visible go out of a case's format and the published record

By [`court-orders.md`](court-orders.md) (items 727, 731, 734) and by "A home left visible (756)" of [`bob-25-dec-late.md`](bob-25-dec-late.md), as one change of the same format before a first case is signed. It is a removal and no more: nothing stands in the place of what went. One document unlawful to possess can still be destroyed in a published case, as built (item 772). It lands with `claude/w10-orders-above`, `claude/w10-docket-pieces` and `claude/w10-docket-family`, as one pull request.

## Met

- `court-orders.md`, "What goes", its points on `slice/public-docket`, `slice/case-document` and `slice/case-facts`: every item it names. With them went what served orders alone though the page doesn't name it: `OrderPartAsked`, `EditionReached`, `EditionsReached` and `reached` of `EditionsAsked`; `withholdArchives`; `EditionDeleted`; the words of the entries, their table and their digest; `isLost`, which let an order name what a copy lacks.
- `bob-25-dec-late.md`, "A home left visible (756)": its points on `slice/case-facts`, `slice/case-document` and `slice/case-judging`.

## Owed by others

`slice/import`, line by line as it stands at 2b1a12205, for `claude/w10-docket-family` (the ground of removing, `court_order` of `src/expunge.ts:58`, `src/shapes.ts:67` and `test/workers/expunging.cases.ts:197`, stays):

- `contract.ts`: 72 (`OrderRef`), 448 to 450 (`WithheldThere`), 474 to 477, 782 and 790 (`deleted`), 864 to 867, 1534 to 1554 (`{ is: "withheld" }`), 1562 to 1594 (the move `deleted` and its ground), 2108.
- `src/bringing.ts`: 101 to 111, 134, 135, 281, 341; `src/bringings.ts`: 5, 27; `src/docket.ts`: 83, 88, 117, 119, 136, 156 to 157, 170, 215 to 217; `src/items.ts`: 348, 356, 381; `src/moves.ts`: 42 to 50, 86, 149, 218, 230, 246.
- `test/workers`: `bringing.cases.ts` 141 to 200; `case.ts` 177 (`leftVisible`); `docket.cases.ts` 192 to 212, 310 to 325, 496 to 505; `publisher.ts` 11, 27 to 30, 92 to 104, 119 to 167.
- `slice/import` reads `PreviousEdition` in `src/editions.ts:39` and `src/placing.ts:23`: it has one form now, so what it did of `deletedBy` or `withheldBy` there goes.

## Must act

- `slice/case-facts` `LeftVisible`, `Material` -> `ui/published`, `edge/words`, `tool/case-checker`: the field `leftVisible` is gone from both kinds of document: `src/evidence.ts` and `test/published.test.ts:202` of the first; `screen.published.left-visible` of the second; of the third `src/specification.ts:156`, `158`, `161`, `345` and `360`, and `test/support.ts:370`, `469`.
- `slice/case-facts` `OrderRef` -> none: `slice/public-docket` alone took it from there.
- `slice/case-facts` * -> none: `CitedEdition` and `HomeDetail` say less or more plainly what they say, and change no use.
- `slice/case-document` `PreviousEdition` -> `slice/import`, `tool/case-checker`, `edge/words`: it has one form, with its title, claims, roles and strengths as words: no `deletedBy`, no `withheldBy`. The second: `src/specification.ts:99`, the comment and citation at `contract.ts:661`, `test/check.test.ts:575` to `590`, `test/specification.test.ts:186` and `test/seals.test.ts:126` to `138`; the third: `src/words/codes/slice-case-document.ts:11`.
- `slice/case-document` `orderedWords`, `WithheldByOrder`, `FixedWordKey`, `FixedLabel` -> none: no package left uses the first two, and nobody names the words that went (`order.withheld`, `label.edition_deleted`, `deleted.court_order`, `copy.left_visible.home_address`).
- `slice/case-document` * -> none: comments alone.
- `slice/case-judging` `DocumentCheck`, `RecordCheck`, `HourToldBy` -> `edge/words`, `tool/case-checker`: the sentences on `cover_unexplained`, `home_details_unchecked`, `home_detail_told` and `draft_words` that speak of something left visible.
- `slice/case-judging` `recordsNamed` -> none: it names what it named, and the dockets of orders are none.
- `slice/public-docket` `DeletionGround` -> `slice/import`, `slice/public-read`, `edge/words`: one ground, `unlawful_to_hold`.
- `slice/public-docket` `EntryBody`, `DocketEntry` -> `slice/import`, `slice/public-read`, `slice/case-drafts`, `slice/review-copies`, `slice/network`, `ui/published`, `edge/words`: no kind `court_order`, no kind `deletion`; the tests' helpers that placed one (`test/workers/editions.ts` of three of them, `test/workers/support.ts` of `slice/public-read`) go with them.
- `slice/public-docket` `Stamp`, `EditionStanding` -> `slice/public-read`, `slice/case-drafts`, `ui/published`, `edge/words`: no stamp `ordered` or `deleted`, and a reason is always words; `deletedBy` and `withheld` are gone. `slice/case-drafts`: `contract.ts:758`, `src/reads.ts:72`.
- `slice/public-docket` `PublishedEntry` -> `slice/public-read`, `slice/import`, `ui/published`: `says` is always the text, the entry and its signature.
- `slice/public-docket` `EntryMove` -> `slice/question-keeping`, by `Move` of `slice/publication`: no `deleted`, no `ordered`.
- `slice/public-docket` `barsOver`, `ActBrings` -> `slice/review-copies`: no words are judged, so `orderedOf` of `src/cover.ts:48` goes with its reason `by_order`.
- `slice/public-docket` `OrderRef`, `OrderedPart`, `OrderEffect`, `Withholding`, `orderOverFiles`, `anyFindingWithheld` -> `slice/public-read`, `slice/import`, `slice/network`, `ui/published`, `edge/words`: gone, with all that read them.
- `slice/public-docket` `OrderUnmatched`, `MaterialUnderOrder`, `WordsUnderOrder`, `EditionDeleted`, `EditionReached`, `EntryFile`, `EntryRefusal`, `AlreadyDeleted`, `BytesUnknown`, `EntryFinal` -> `edge/words`: the refusals' words, and `test/unmet-types.ts`; `bytes_unknown` now says that it can't be told whether the document was deleted as unlawful to hold.
- `slice/public-docket` `RefusalDetail` -> `edge/words`: the entry that deleted a document as unlawful to hold is named by `by`, and `order`, `part` and `at` are gone.
- `slice/public-docket` `OtherForm`, `EntryForeseen`, `foreseeEntry` -> none: `slice/docket-signing` is written against this form, and today's `slice/docket` goes.
- `slice/public-docket` * -> none: what else changed is used by `slice/publication`, brought into step here, or is a comment.
