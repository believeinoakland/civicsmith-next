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

`slice/import`, `slice/import-keeping` and `tools/world-imported`: on [`w10-orders-above.md`](w10-orders-above.md), line by line as pull request 811 left them. Its words in `edge/words` of an edition deleted there and of an entry withheld went with 811.

`tools/world-published` has no `sealing` any more, and nothing uses it.

`ui/subjects`, which court-orders.md doesn't name, for `claude/w10-docket-family`: `src/timeline-lanes.ts:121` and `122` (`edition_deleted`, `entry_withheld`), with `screen.timeline.edition-deleted` and `screen.timeline.entry-withheld` in `src/words/screens.ts:6782` and `6784` of `edge/words`. The table is a `Record<string, WordKey>`, so no type error shows the rows.

`intake/withholding`, which it doesn't name either: the comment of `PublishedReader` (`contract.ts:850`) says "whatever a court order withholds".

## Must act

`slice/public-read`, `slice/case-drafts`, `slice/review-copies`, `slice/question-keeping`, `slice/network` and `tool/case-checker` have acted, in `w10-orders-above`, and are named no more.

- `slice/case-facts` `LeftVisible`, `Material` -> `ui/published`, `edge/words`: the field `leftVisible` is gone from both kinds of document: `src/evidence.ts` and `test/published.test.ts:202` of the first; `screen.published.left-visible` of the second.
- `slice/case-facts` `OrderRef` -> none: `slice/public-docket` alone took it from there.
- `slice/case-facts` * -> none: `CitedEdition` and `HomeDetail` say less or more plainly what they say, and change no use.
- `slice/case-document` `PreviousEdition` -> `edge/words`: it has one form, with its title, claims, roles and strengths as words: no `deletedBy`, no `withheldBy`: `src/words/codes/slice-case-document.ts:11`. `slice/import-keeping` reads its number and its document alone.
- `slice/case-document` `orderedWords`, `WithheldByOrder`, `FixedWordKey`, `FixedLabel` -> none: no package left uses the first two, and nobody names the words that went (`order.withheld`, `label.edition_deleted`, `deleted.court_order`, `copy.left_visible.home_address`).
- `slice/case-document` * -> none: comments alone.
- `slice/case-judging` `DocumentCheck`, `RecordCheck`, `HourToldBy` -> `edge/words`: the sentences on `cover_unexplained`, `home_details_unchecked`, `home_detail_told` and `draft_words` that speak of something left visible.
- `slice/case-judging` `recordsNamed` -> none: it names what it named, and the dockets of orders are none.
- `slice/public-docket` `DeletionGround` -> `edge/words`: one ground, `unlawful_to_hold`. `slice/import-keeping` names the type and changes no line.
- `slice/public-docket` `EntryBody`, `DocketEntry` -> `slice/import`, `ui/published`, `edge/words`: no kind `court_order`, no kind `deletion`.
- `slice/public-docket` `Stamp`, `EditionStanding` -> `slice/import-keeping`, `ui/published`, `edge/words`: no stamp `ordered` or `deleted`, and a reason is always words; `deletedBy` and `withheld` are gone.
- `slice/public-docket` `PublishedEntry` -> `slice/import`, `ui/published`: `says` is always the text, the entry and its signature.
- `slice/public-docket` `EntryMove` -> none: by `Move` of `slice/publication`, no `deleted`, no `ordered`.
- `slice/public-docket` `barsOver`, `ActBrings` -> none: no words are judged.
- `slice/public-docket` `OrderRef`, `OrderedPart`, `OrderEffect`, `Withholding`, `orderOverFiles`, `anyFindingWithheld` -> `ui/published`, `edge/words`: gone, with all that read them.
- `slice/public-docket` `OrderUnmatched`, `MaterialUnderOrder`, `WordsUnderOrder`, `EditionDeleted`, `EditionReached`, `EntryFile`, `EntryRefusal`, `AlreadyDeleted`, `BytesUnknown`, `EntryFinal` -> `edge/words`: the refusals' words, and `test/unmet-types.ts`; `bytes_unknown` now says that it can't be told whether the document was deleted as unlawful to hold.
- `slice/public-docket` `RefusalDetail` -> `edge/words`: the entry that deleted a document as unlawful to hold is named by `by`, and `order`, `part` and `at` are gone.
- `slice/public-docket` `deletionsOf` -> none: gone. `slice/publication` alone called it, for an edition deleted whole; the stamps of `editionStanding` say what was deleted from an edition, and by which entry.
- `slice/public-docket` `OtherForm`, `EntryForeseen`, `foreseeEntry` -> none: `slice/docket-signing` is written against this form, and today's `slice/docket` goes.
- `slice/public-docket` * -> none: what else changed is used by `slice/publication`, brought into step here, or is a comment.
- `slice/publication` `ShownDocument`, `PublishedEdition` -> `app/plane`, `ui/published`, `edge/words`: `document` is always the text, its facts and the signature, with no `shown`, and a link is always a `PublishedLink`. `app/plane`: `src/above.ts:106`; `edge/words`: `At<Publication.ShownDocument, "shown">` with `whole`, `in_part`, `withheld`, `deleted` of `src/words/codes/slice-publication.ts`.
- `slice/publication` `WithheldLink`, `LinkToDeleted` -> `ui/published`: gone, with the forms of a link they gave rise to.
- `slice/publication` `editionsNaming`, `Naming` -> none: no `withheld`: every naming given is one anybody can read.
- `slice/publication` `whereIs`, `FilePlace` -> `ui/published`, `edge/words`: it refuses `file_unknown` alone, and what is `deletedBy` in an edition is a document of it, never the edition.
- `slice/publication` `readPublishedFile`, `publishedFileSize`, `FileWithheld`, `FileDeleted` -> `app/plane`, `edge/words`: no `file_withheld`, and the detail of `file_deleted` is `by`, not `order`. `file_withheld: 451` in `src/door.ts:104` of the first.
- `slice/publication` `caseFileOf`, `signaturesOf`, `editionAsSigned` -> none: no `edition_deleted`, and no detail.
- `slice/publication` `PublishedCase` -> `ui/published`, `ui/entry`: a title is always given. `ui/entry`, which court-orders.md doesn't name: `listedAs` and `standingOf` in `src/front.ts:143` and `148` with `screen.front.case-deleted`, and `test/entry.test.ts:102`.
- `slice/publication` `removedFrom`, `RemovedFrom`, `RemovingStamp` -> none: a stamp there is always `document_deleted`.
- `slice/publication` `FindingPublished` -> none: a claim is always given. `slice/question-reading` reads it as it is.
- `slice/publication` `EditionRefusal` -> `edge/words`: no `edition_deleted`, `material_under_order` or `words_under_order`; the sentence on `edition_stale` speaks of an order.
- `slice/publication` `Move`, `movesAfter` -> none: no `deleted`, no `ordered`.
- `slice/publication` `casesResting`, `publishedPlaces` -> none: their comments say that they are internal, as the file's head said by name before; nothing they answer changed.
- `slice/publication` `NextEdition`, `linkPublished`, `publishedRemovedUnderHold` -> none: nobody above reads what went of them; the papers of the docket and of signing name none of it.
- `slice/publication` * -> none: the other items' comments no longer speak of an order or of an edition deleted, and promise the same.
