# `w10-orders-beneath`: court orders, the deletion of a whole edition and a home left visible go out of a case's format and the published record

By [`court-orders.md`](court-orders.md) (items 727, 731, 734) and by "A home left visible (756)" of [`bob-25-dec-late.md`](bob-25-dec-late.md), as one change of the same format before a first case is signed. It is a removal and no more: nothing stands in the place of what went. One document unlawful to possess can still be destroyed in a published case, as built (item 772). It lands with `claude/w10-orders-above`, `claude/w10-docket-pieces` and `claude/w10-docket-family`, as one pull request.

## Met

- `court-orders.md`, "What goes", its points on `slice/public-docket`, `slice/case-document` and `slice/case-facts`: every item it names. With them went what served orders alone though the page doesn't name it: `OrderPartAsked`, `EditionReached`, `EditionsReached` and `reached` of `EditionsAsked`; `withholdArchives`; `EditionDeleted`; the words of the entries, their table and their digest; `isLost`, which let an order name what a copy lacks.
- `court-orders.md`, the same list, its point on `slice/publication`. `src/reach.ts` keeps, as `src/stated.ts`, what a destroyed document needs. With it went `src/words.ts` and its table (no word is looked for any more), `src/paths.ts`, `in_part` and `withheld` of what is shown, the consumer `late-archives`, and that a text here could be destroyed at all.
- `bob-25-dec-late.md`, "A home left visible (756)": its points on `slice/case-facts`, `slice/case-document`, `slice/case-judging` and `slice/publication`.

What must stay was walked at the end, and stands:

- `placesCarrying`, and `publishedPlaces`, which `intake/withholding` asks: `src/files.ts` of `slice/publication`.
- `sameDocuments`, `keepBytes`, `barsOver`, `unlawfulOver`, `letInAgain`: `src/documents.ts` of `slice/public-docket`; `keepBytes` is called in `publishEdition` (`src/publish.ts` of `slice/publication`).
- `dropCarried`: `src/dropping.ts` of `slice/publication`.
- The numbers in a copy put back: `NumbersStand`, `settleNumbers`, `startNumbers`, `putBackAt` in `src/numbers.ts` of `slice/public-docket`; `settleFinding`, `findingEdition` in `src/findings.ts` of `slice/publication`; `later_lost` as built.
- `withdrawal`, `response_withdrawn`, `document_deletion`, `copy_deletion`: `src/entry-format.ts`, `src/judge.ts` and `src/placing.ts` of `slice/public-docket`. What a document's deletion takes, destroys and tells: `src/taken.ts`, `src/deletion.ts` and `removedFrom` of `slice/publication`.
- `court_order` of `ExpungeGround`, and `ordered_still_published`: no package that has either was changed.
- Covering, that nobody looked (`home_details_unchecked`), and that something found is no person's (`not_personal`): `slice/case-facts` and `slice/case-judging`.

## Owed by others

`slice/import`, line by line as it stands at 2b1a12205, for `claude/w10-docket-family` (the ground of removing, `court_order` of `src/expunge.ts:58`, `src/shapes.ts:67` and `test/workers/expunging.cases.ts:197`, stays):

- `contract.ts`: 72 (`OrderRef`, and `DeletionGround` with the move), 448 to 450 (`WithheldThere`), 474 to 477, 780 to 782 and 790 (`deleted`), 864 to 867, 1326 (an edition deleted), 1534 to 1554 (`{ is: "withheld" }`), 1562 to 1594 (the move `deleted` and its ground), 2108 and 2109 (`entry_withheld`), 2118 and 2119 (`deleted_by_publisher`).
- `src/bringing.ts`: 101 to 114 (`withheldFrom`), 134, 135, 140, 265, 281, 303, 341, 352, 358; `src/bringings.ts`: 5, 27.
- `src/docket.ts`: 83, 88, 96, 117, 119, 129, 136, 154, 156 to 159, 163, 168, 170, 171, 215 to 221, 274, 276, 386: the state `withheld`, written and read, and an entry with no text.
- `src/items.ts`: 69, 83, 259, 348, 356, 357, 381; `src/moves.ts`: 8, 41 to 46, 50, 86, 89, 146 to 152, 218, 230, 246.
- `src/tables.ts`: 335, the column `withheld` of the docket's entries; 354, the column `ground` of the moves, which a deletion alone fills.
- `CLAUDE.md`: 50 ("refused or withheld").
- `test/workers`: `bringing.cases.ts` 141 to 200; `case.ts` 177 (`leftVisible`); `docket.cases.ts` 192 to 210, 235 (the test between them, of `copy_deletion`, stays), 310 to 331, 495 to 518; `publisher.ts` 11, 27 to 30, 86 to 104, 119 to 167.
- Its words in `edge/words`: `src/words/items.ts` 632 (`entry_deletion`), 637 (`entry_court_order`), 639 (`entry_withheld`), 648 and 649 (`deleted_by_publisher`); `src/words/codes/slice-import.ts` 88 and 194 (`withheld_there`), and there the words of a move `deleted` (94) and of a `withheld` entry (120), if nothing else uses them.
- `slice/import` reads `PreviousEdition` in `src/editions.ts:39` and `src/placing.ts:23`: it has one form now, so what it did of `deletedBy` or `withheldBy` there goes.

`tools/world-published` has no `sealing` any more. Its users: `test/workers/editions.ts` of `slice/case-drafts` (`:16`, `:55` to `:63`), of `slice/review-copies` (`:16`, `:55` to `:63`) and of `slice/network` (`:14`, `:45`); `test/workers/reads.cases.ts:140` to `157` of `slice/question-keeping`. `slice/import`'s tests place their own.

`ui/subjects`, which court-orders.md doesn't name, for `claude/w10-docket-family`: `src/timeline-lanes.ts:121` and `122` (`edition_deleted`, `entry_withheld`), with `screen.timeline.edition-deleted` and `screen.timeline.entry-withheld` in `src/words/screens.ts:6782` and `6784` of `edge/words`. The table is a `Record<string, WordKey>`, so no type error shows the rows.

`intake/withholding`, which it doesn't name either: the comment of `PublishedReader` (`contract.ts:850`) says "whatever a court order withholds".

## Must act

- `slice/case-facts` `LeftVisible`, `Material` -> `ui/published`, `edge/words`, `tool/case-checker`, `slice/public-read`: the field `leftVisible` is gone from both kinds of document: `src/evidence.ts` and `test/published.test.ts:202` of the first; `screen.published.left-visible` of the second; of the third `src/specification.ts:156`, `158`, `161`, `345` and `360`, and `test/support.ts:370`, `469`; of the fourth `test/workers/support.ts:220`.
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
- `slice/public-docket` `EntryMove` -> `slice/question-keeping`: by `Move` of `slice/publication`, no `deleted`, no `ordered`.
- `slice/public-docket` `barsOver`, `ActBrings` -> `slice/review-copies`: no words are judged, so `orderedOf` of `src/cover.ts:48` goes with its reason `by_order`.
- `slice/public-docket` `OrderRef`, `OrderedPart`, `OrderEffect`, `Withholding`, `orderOverFiles`, `anyFindingWithheld` -> `slice/public-read`, `slice/import`, `slice/network`, `ui/published`, `edge/words`: gone, with all that read them.
- `slice/public-docket` `OrderUnmatched`, `MaterialUnderOrder`, `WordsUnderOrder`, `EditionDeleted`, `EditionReached`, `EntryFile`, `EntryRefusal`, `AlreadyDeleted`, `BytesUnknown`, `EntryFinal` -> `edge/words`: the refusals' words, and `test/unmet-types.ts`; `bytes_unknown` now says that it can't be told whether the document was deleted as unlawful to hold.
- `slice/public-docket` `RefusalDetail` -> `edge/words`: the entry that deleted a document as unlawful to hold is named by `by`, and `order`, `part` and `at` are gone.
- `slice/public-docket` `deletionsOf` -> none: gone. `slice/publication` alone called it, for an edition deleted whole; the stamps of `editionStanding` say what was deleted from an edition, and by which entry.
- `slice/public-docket` `OtherForm`, `EntryForeseen`, `foreseeEntry` -> none: `slice/docket-signing` is written against this form, and today's `slice/docket` goes.
- `slice/public-docket` * -> none: what else changed is used by `slice/publication`, brought into step here, or is a comment.
- `slice/publication` `ShownDocument`, `PublishedEdition` -> `slice/public-read`, `slice/case-drafts`, `slice/review-copies`, `app/plane`, `ui/published`, `edge/words`: `document` is always the text, its facts and the signature, with no `shown`, and a link is always a `PublishedLink`. `slice/case-drafts`: `src/carrying.ts:28` to `35`; `slice/review-copies`: `isBeforeShown`, `src/cover.ts:79` to `85`; `app/plane`: `src/above.ts:106`; `edge/words`: `At<Publication.ShownDocument, "shown">` with `whole`, `in_part`, `withheld`, `deleted` of `src/words/codes/slice-publication.ts`.
- `slice/publication` `WithheldLink`, `LinkToDeleted` -> `slice/public-read`, `ui/published`: gone, with the forms of a link they gave rise to (`src/pulled.ts:353`).
- `slice/publication` `editionsNaming`, `Naming` -> `slice/network`, `slice/public-read`: no `withheld`: every naming given is one anybody can read. `names` in `src/open.ts:55` of the first; `src/seals.ts:99` of the second.
- `slice/publication` `whereIs`, `FilePlace` -> `slice/public-read`, `ui/published`, `edge/words`: it refuses `file_unknown` alone, and what is `deletedBy` in an edition is a document of it, never the edition. `src/pages.ts:191`, `561` and `568` of the first.
- `slice/publication` `readPublishedFile`, `publishedFileSize`, `FileWithheld`, `FileDeleted` -> `slice/public-read`, `app/plane`, `edge/words`: no `file_withheld`, and the detail of `file_deleted` is `by`, not `order`. `src/files.ts:132` to `158` of the first; `file_withheld: 451` in `src/door.ts:104` of the second.
- `slice/publication` `caseFileOf`, `signaturesOf`, `editionAsSigned` -> `slice/public-read`, `slice/question-keeping`: no `edition_deleted`, and no detail. The second: `src/consumer.ts:85` to `110`, with `became` of `HeldFlagEvent`.
- `slice/publication` `PublishedCase` -> `slice/public-read`, `ui/published`, `ui/entry`: a title is always given. `ui/entry`, which court-orders.md doesn't name: `listedAs` and `standingOf` in `src/front.ts:143` and `148` with `screen.front.case-deleted`, and `test/entry.test.ts:102`.
- `slice/publication` `removedFrom`, `RemovedFrom`, `RemovingStamp` -> `slice/public-read`, `slice/case-drafts`: a stamp there is always `document_deleted`. The first: `src/pulled.ts:507` to `511`; the second: `test/workers/states.cases.ts:253`.
- `slice/publication` `FindingPublished` -> `slice/public-read`: a claim is always given. `slice/question-reading` reads it as it is.
- `slice/publication` `EditionRefusal` -> `edge/words`: no `edition_deleted`, `material_under_order` or `words_under_order`; the sentence on `edition_stale` speaks of an order.
- `slice/publication` `Move`, `movesAfter` -> `slice/question-keeping`, `slice/network`: no `deleted`, no `ordered`: `src/consumer.ts:93` to `95` of the first; the comment of `openingsAfter` of the second.
- `slice/publication` `casesResting`, `publishedPlaces` -> none: their comments say that they are internal, as the file's head said by name before; nothing they answer changed.
- `slice/publication` `NextEdition`, `linkPublished`, `publishedRemovedUnderHold` -> none: nobody above reads what went of them; the papers of the docket and of signing name none of it.
- `slice/publication` * -> none: the other items' comments no longer speak of an order or of an edition deleted, and promise the same.
