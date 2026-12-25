# `w7-content`: `slice/content` and `slice/renditions` with their own contracts and code

The papers are the packages' contracts now, and left `splits/contracts/`. Bound to their code they measure 88,980 bytes (`content`) and 51,666 (`renditions`); `slice/content` stands 1,000 under the 90,000 past which a contract is cut again. No rows go from one to the other: each table has one migration, to its shape of today.

## Met

- `slice/content` and `slice/renditions`, all that stands for them under "Met" and "Owes" of [`w7-content-contracts.md`](w7-content-contracts.md), but for what is named under "Changed from the papers".
- `slice/content`, "In wave 7: `CopiesGivenInPart`": gone, with the three fields it stood for.
- `slice/content`, then `slice/standing`, "A registration that tells of an observation expunged": `registerObservationForgetter`. `slice/standing` removes what each question knows and told of it, and its id from what a question was asked to look in; a case holds it. Its `dependsOn` names `slice/watches`, which it uses, and no more `slice/following`.
- `slice/content`, "A feed of what was recorded, withdrawn or stopped being held": `observationsChangedAfter`. `slice/content`, "When a document was read again", content's part: `Content.earlierSince`.
- The flaw `nnvqx8dy3` (`slice/renditions`): before each write that follows a wait, and before each answer that follows one, it is asked anew whether the document is still held, seen and in use; one case holds it.
- `q5n1hj04j`, answered by Bob "As recommended." (item 747; notice `nnc71w5xb`): a member may confirm a passage read only in part, for the words given. It was so in the paper and is so here: `attestText` says it, and `readInPart` is told wherever a piece is.
- The tests' clock (`nfbztdag1`): `test/workers/time.ts` of `slice/content` is gone, and `slice/renditions` has none.
- `app/plane`: `startRenditions` right after `startContent`; the door's `picture` and `copy` ask `slice/renditions`; its package and readings in the lists of `src/own.ts`, and among those that must forget a document; `forgetters` of content names `slice/standing`.
- `edge/words`: `codes/slice-renditions.ts`, with the vocabularies `renditions`, `renditions.carried.is` and `renditions.photo-copy-stands.is` in place of content's; and `read_in_part`, which a refusal tells as its reason. The words of `ExtentFieldFault` and of `not_read` were there. `ui/document` asks the new names in four places, since it doesn't compile else.
- `tools/world-docket` starts `slice/renditions`, and gives it to the pieces by `gives` alone.

## Changed from the papers

- `slice/content` `PlaceMalformed`, `PlaceWithoutText`, `ContentShown`, `AttestationShown`: the words of `main` stay, later than the paper and more exact.
- `slice/content`: an unread page is still judged by content itself (`isUnreadPage`), since `passageParts` says `not_read` also of an empty cell beside a picture that nobody read, and such a cell is accepted.
- `slice/renditions`, "one letter of its covered address different": a page with a text layer is read alike each time, so the case changes the letters its row keeps, as a copy has them that was made under an earlier reader.
- `slice/content`, one chain and other words: pages are read again one by one, and a page read later by the same steps leaves the chain, and so the address, as it was. A piece keeps the words it was made with (`ymz66d`), so what is told of it goes by its words and not by its chain alone. `readInPart` is as when the piece was made, once the place reads otherwise; words longer than are kept are given only while the piece's digest holds; a quote must stand in the piece that is answered (`QuoteAbsent`); and an attestation covers a piece of a page only where the page had the same words for both. For that each piece keeps the digests of its pages' words. The later words of such a place are cited by a place within it, as the page that was read later.
- `slice/content`: a place's form for a reader names a sheet or a part of the file only where the document is known to hold it. A cell typed before its workbook was read is listed in its sheet's place once it was.
- `slice/renditions`, `tellsCovered`: a covered copy made for a member's document and one made for a fetched document stand in two rows, so that the one a case still states tells what it covers after the other was made.
- `slice/renditions`, `machineRead` asks as well that a machine read some of the place: a picture in which the engine found no words still asks a member to look.

## Owed by others

- `slice/contradiction`, in wave 9: what was said of a side whose observation is expunged goes by `observationsChangedAfter` (`np4yqcjs2`).
- `slice/case-preparation`, at its job: `readonly renditions: Renditions` in its start; and the comments on `readyEvidence`, `homeDetails` and `readOwedFile` name `slice/renditions` for `originalSeal`, `photoMarks` and `coveredText`, which they still call `slice/content`'s. Each of the four comments has its flaw notice: `ny1ws3e3g` and `n2vew06pb`, `ng0jzntfn`, `n6x14482q`.
- `slice/assistant`, at its job: `registerTranslator` takes `renditions`, and the comment on `translator` names `slice/renditions`; on `main` it still says `slice/content`. Until then the composition root registers no translator, and `translate_content` answers `no_translator`.
- `ui/document`: the words of `useLimit` beside a translation and beside a picture.

## Must act

- `slice/content` `Content` -> `slice/inquiry`: in wave 8, with its new contract, `since` of the condition `read_again` is given from `earlierSince`.
- `slice/content` `observationsChangedAfter` -> `slice/contradiction`: in wave 9, its consumer reads the feed and removes what was said of an expunged observation, as `w9-contradiction-contracts.md` has it.
- `slice/content` `ContentStart`, `startContent` -> none: `app/plane`, `slice/standing` and `slice/renditions` are in step, and every other world gave the fields that went no longer.
- `slice/content` * -> none: an item that moved is taken from `slice/renditions` already, under the name it had; of the others the comments alone are clearer.
- `slice/renditions` `Translated`, `Carried`, `PictureShown` -> `ui/document`: shows `useLimit` beside a translation, and that of its document beside a picture.
- `slice/renditions` `Renditions` -> `slice/case-preparation`: its start takes the handle, at its own job.
- `slice/renditions` * -> none: they are the items `slice/content` had, under the name their users import already. `app/plane`, `edge/words` and `tools/world-docket` pass the new handle.
- `slice/standing` * -> none: `StandingStart` is given `contents` by `app/plane` here, and by its own tests' world.
