# `w7-content-contracts`: the contracts of `slice/content` and `slice/renditions`, on paper

The two papers, made by script from the contract of `slice/content` on `main` (005108284), are the contracts of [`slice/content`](../../../../../packages/slice/content/contract.ts) and [`slice/renditions`](../../../../../packages/slice/renditions/contract.ts) now: see [`w7-content.md`](w7-content.md). Sizes in bytes as they stood on paper, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `slice-content.ts` | 85,190 | 88,243 | two |
| `slice-renditions.ts` | 50,229 | 51,691 | one |

`main` has the drawing's 174 items, none more and none fewer. Each stands in exactly one paper, 135 with their words unchanged but for the handle; `RegistrationRefused` stands in both, one for each start. 16 items are new, 6 of them renditions' own binding and forgetter. `slice/content` stands 1,750 bytes under the 90,000 past which a contract is cut again. Whatever is added to it later is measured first, and what goes next is whether a passage survives into another copy.

What stands under "Met" holds on `main` once the code has landed. The papers rest on wave 6, which lands before this code, and on `RefusalFact` of `kernel/ops`, which `main` has.

## Met

On paper, for the units that move the code to make true:

- `slice/content`, then `slice/standing`: "A registration that tells of an observation expunged": `registerObservationForgetter`, for the packages of the corpus. `ContentStart.forgetters` names them, as `WithholdingStart.forgetters` does for a document: while one named has registered none, no observation is expunged, and one not named is refused at startup. A world that names none leaves the field out, so it changes for no test but that of `slice/standing`.
- `substrate/norms`, `slice/content`: "A feed of what was recorded, withdrawn or stopped being held", content's part: `observationsChangedAfter`, for withdrawn and expunged. `staleAfter` stands beside it as it is. That a piece was made is told by no feed, since nobody asks it. A piece of a document stops being held with its document alone, which capture's feeds tell. The row is met whole.
- `intake/capture`, `slice/content`: "When a document was read again, and when it went out of use", content's part: `Content.earlierSince`.
- `slice/content`: `ReadingChanged` goes by the chain, a text may be cleared, a place without text is told from one not read or read in part (`readInPart`, `not_read` of `WordsAbsent`), and `hidden` never says that words show: in both papers.
- The flaw notice `nc9mbjwqb` (`PlaceOutside`): `PlaceFinding` is what an op's refusal carries (`outside`, `facts`), so every caller passes it on as it is.
- `slice/case-preparation`, "In its code": `printedDetails`, `coverDocument`, `coveredText`, `tellsCovered`, `carry` with its `covers`, and `originalSeal` are promised by `slice/renditions`, as `case-preparation-build.md` rests on them. Its point C6 waits with publishing at a set time.
- Item 606 (`693q64`, `mtb4xp`): the head of `slice/renditions`, "A document destroyed". No comment of either said that an edition goes with a document.
- Item 596 and the notice `nef1zrp7e` (`vkn739`): `PrintedDetail`. What a published case covers stays as it was.
- The notices `n0fy78zga` (`v0y95w`) and `nz4zhhww6` (`j69h1r`): nothing here is a source's record, so every table travels alike in both kinds of copy. The one doubt is under "Owes".
- faults-now.md, row 46 (`expungeObservation`): it says "terminal" on `main` already.
- `slice/content`, "A passage smaller than a unit of the text": the canon doesn't ask it (`3sz03j` lists the kinds of place). The row stays.

A flaw of `main` was met on the way and has its notice, `nnvqx8dy3` on `coverDocument`: a covered copy, a mark on a photo and what an archive holds are written after a wait without asking again whether the document is still held, so one expunged meanwhile leaves an address or a mark behind; and two calls that cover the same places at once make each other's copy lapse. The paper promises the mend ("After waiting", at the head of `slice/renditions`).

## Owed by others

Imports name the right package already, everywhere. What changes:

- `app/plane`: `startRenditions` after `startContent`; `renditions` among what its door is given, for `pictureOf` and `readCopy` in `src/door.ts`. `RENDITIONS_PACKAGE` stands among `forgetters`, and it and `RENDITIONS_READINGS` in the lists of `src/own.ts`; there is no rebuild. `derivedOf` and the scheduler's hold go from content to renditions; content gets `text`, `reviewing` and `withholding`, renditions those and `capturing`. `registerTranslator` takes `renditions`. The slot of `registerObservationForgetter` is filled by `slice/standing` itself, at its start; content's `forgetters` names `STANDING_PACKAGE`, and `startStanding` is given `contents`. **In the landing.**
- `edge/words`: a second file, `codes/slice-renditions.ts`, for `PhotoShown`, `AreaShows`, `PhotoCopy`, `Carried` and `ContainerCarried`; the acts `translate_content`, `photo_marks`, `mark_photo`, `withdraw_mark`, `how_it_travels` and `original_shown`, with their refusals, under `slice/renditions`. No act is new. New words: `not_read` of `WordsAbsent`, under `slice/contradiction` too; the reasons `no_text`, `not_read` and `read_in_part` of a refusal; and why a field of a place can't be read (`ExtentFieldFault` of `found/passages`).
- `slice/inquiry`: `placed` of `src/judge.ts` passes on `outside` and `facts` of the refusal of `cite`, in place of `bounds`. **Ahead of the landing,** as point 2 of the order says. In wave 8, with its new contract: `since` of the condition `read_again` from `Content.earlierSince`.
- `slice/case-preparation`: a contract alone. Its start gets `readonly renditions: Renditions`, beside `contents`.
- `slice/assistant`: no handle, since the composition root registers its `translator`. The comment on `translator` says `slice/renditions` for `slice/content`.
- `ui/document`: shows that a passage was read only in part, or not at all, and the words of `useLimit` beside a translation. The door gives a picture as bytes alone, so whoever shows one shows the limit of its document. After the landing.
- `ui/find`: shows `readInPart` of a piece found. After.
- `slice/contradiction`: `SideShown.wordsAbsent` may be `not_read`, by its type. At its own job, in wave 9: it reads `observationsChangedAfter`. What was said of a side that is a passage of an expunged observation goes then as it does for a document, since any reason or quotation may repeat it; today it stays, a flaw of `main` with the notice `np4yqcjs2`.
- `slice/standing`: `StandingStart` gets `readonly contents: Contents`, and `startStanding` registers with it what removes the id of an expunged observation from what each question knows and was asked to look in; its forgetter of a document does the same already, and fits. **In the landing,** so that no contract on `main` promises what no code does.
- `slice/find`: nothing. An expunged item goes from its index and its selections by its own promise (`forgetFound`), at its consumer's next run, and is in no answer until then. So it isn't among `forgetters`.
- `slice/steps`, `slice/docket`, `slice/inquiry`: nothing. They keep an id and an address in another scope, and show neither once the piece isn't held.
- `slice/registers`: gives `registerRowPlaces` and `registerRegisterFiles` one answer of what is a kept file, from the commit that files it. `app/plane` gives both the same function today; in wave 9 it must hold from that commit.
- `intake/withholding`, `intake/text`, `intake/review`, `intake/gathering`: nothing beyond their papers.
- Tests' worlds that start `slice/content`: `slice/case-drafts`, `contradiction`, `docket`, `find`, `import`, `inquiry`, `registers`, `standing`, `steps`, and `tools/world`. **None must start `slice/renditions`,** since no test of theirs asks for a copy, a picture or a translation. Each gives `startContent` three things that content needs no longer (`derived`, `capturing`, `scheduler`), which don't compile on the day. How they go beforehand is under "Owes".
- **For whoever holds `qs50tj6m6`,** once Bob has answered: `observed` of `slice/content` keeps whose words an account relays (`Relays`), and so may name who told a member something, as may the words of an account and what a member says they compared (`attestation`). They keep the class `exported`. Nobody was asked about these tables yet.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 7: 2 + 5 + 0 stays, if the jobs of wave 6 take the worlds; else 2 others. Under "Contract first": "wave 6" (`RefusalFact` of `kernel/ops` has landed). "What each wave makes stale": after `content`, `slice/inquiry`, `slice/standing` and the ten worlds named above.
  - `splits/README.md`, the row of content: `content` 85 (88 bound), `renditions` 50 (52 bound), measured on the contracts.
  - `splits/content.md`, at its head: "The contracts are in `contracts/`. `slice/assistant` takes no handle; `renditions` asks content a third thing, whether an observation is still held; `PlaceFinding` changes, so `slice/inquiry` changes with it; and `slice/standing` lands with the family, since it forgets an expunged observation in content's transaction: see [`w7-content-contracts.md`](../port/owed/w7-content-contracts.md)."

## Owes

For whoever moves the code, by piece.

- **No rows are handed over.** Marks, copies, covers, archives and seals change owner, and nothing is installed (item 511 (g)). Each table has one migration, to its shape of today but where a line below changes it.
- `slice/content`: keeps `around`, `attesting`, `chains`, `content`, `forget`, `ids`, `listening`, `making`, `observing`, `passages`, `pieces`, `places`, `portion`, `reads`, `registers`, `standing`, `surviving`, `typing`, `words`, and its parts of `declare`, `model-uses`, `readings`, `start`, `state`, `tables`, `values`, `viewer`. Tables: `piece`, `stale`, `typing`, the three of attestations, the three of observations, `expunged`, `reached`, and the feed's. It loses the dependencies `found/images`, `redaction`, `jurisdictions`, `formats-container`, `formats-pdf`, `runtime-limits`, `intake/gathering`, `kernel/scheduler` and `slice/case-facts`.
- `slice/renditions`: takes `bytes`, `carrying`, `consuming`, `copies`, `covering`, `kinds`, `marks`, `pictures`, `png`, `sealing` and `translating` (88 KB). Tables: `mark`, `mark_withdrawn`, `seal`, exported; `copy`, `copy_file`, `archive`, `covered`, `reached`, never. The consumer is `renditions-copies`. Its `CLAUDE.md` loses the two rules "while it is a name".
- `slice/renditions`, `viewer.ts`: what it needs is small and is written again: `ownSession`; a document as the call sees it (`heldDocuments` of `intake/review`); its use (`useOf`). An observation is seen by `observationsNamed`; that it is still held, whoever asks, by `materialHeld`, which `carriageLapsed` needs since it has no call. Whether a file is a register's and its limit come from `materialHeld` alone, asked first in `madeOf`, `carriedOf`, `isLapsed`, `pictureOf`, `printedDetails` and `coverDocument`; the last three don't ask today. `CONTENT_PAGE_MAX` is content's.
- `slice/renditions`, `pictureOf`: `placeInDocument` is `documentInUse` and `placeOf` of `typing.ts` in one. Whether the file is a PDF is `citedFacts` of `intake/text`, and else its first bytes, as today.
- `slice/renditions`, `translateContent`: the words come from `contentNamed`, in the order of refusals of today. `held` is `document_not_in_use`; `cited_as_itself`, `no_text` and `not_read` are `nothing_to_translate`; more than `TRANSLATED_MAX` characters given is `translation_over`.
- `slice/renditions`, "After waiting": one function asks again, in the turn that writes, whether the document is held, seen and in use, as `asRead` of `making.ts` does. It stands before every write that follows a wait: `markPhoto`, `claimCopy`, `insideOf`, `coverDocument`, the last of which then looks for a copy of the same places first. It stands as well before every answer that follows one, for none asks today: `translateContent` once the translator answered (an observation too), `pictureOf`, `printedDetails`, `readCopy`, `coverDocument`, `howItTravels`, `carry` for every document it answers for, and `afterMarks`, whose `?? holder` shows the photo to a call that lost sight of it. One test: a document expunged while its covered copy is made leaves no row and, after the consumer, no file; and one limited to projects while a passage of it is translated gives neither the words nor the translation.
- `slice/renditions`, `printedDetails`: `machineRead` is true only where `passageParts` says `read: "whole"`.
- `slice/renditions`, `copyOf` is the one place that answers which copy stands; for a covered one `isCoveredCopy` is asked beside it today, by `readCopy` and `isLapsed`, and goes into it.
- `slice/renditions`, `covered`: the row says whether the copy was made for a member's document (`cleaned`), and stands only while `isSupplied` says the same; else `coverDocument` makes it anew in the row's place. `isSupplied` is asked again in the turn that writes. The one test that walks the copy's table shows it both ways: a covered copy of a fetched document whose origin is expunged, and a member's document fetched later.
- `slice/renditions`, `coveredText`: `letters` of `covered` is kept with the places each stands at, not as a bare list, so that a unit that may hold one is given only where the words are found there as often. Of a place that is a picture, any unit of that picture is left out, by the place alone. One test: a page read again with one letter of its covered address different is among `leftOut`.
- `slice/content`, `readInPart`: a column written with the piece. For a piece of the current reading it is asked anew of `passageParts`, since a picture read later settles it without a new chain. A typing, an account, an image cited as itself and a register's rows are never in part.
- `slice/content`, a place refused: `not_read` where `passageParts` says so, an image no engine read, and a page nobody opened; `no_text` else. `isUnreadPage` goes, for `intake/text` alone judges what was not read. A cell or a page read whole and empty is accepted, as today.
- `slice/content`, `PlaceMalformed`: from `readExtent`, `field` as a value and `reason` as a code of `found/passages`; of a place that is too long, `size` and `bound`. Of a value that is no place at all there is nothing to tell but the code.
- `slice/content`, `readingChanged`: `now` is `null` for a text cleared: every piece and attestation with a chain that rested on the reading is marked. A `now` with no chain still marks nothing. `asRead` compares the address as well as the reading, and must go on doing so, since one reading's chain may move.
- `slice/content`, `observationsChangedAfter`: `expunged` holds every expunging from now on, with `hold` `null` where none stood, and serves this feed and `observationsExpungedUnderHold`, which gives the others alone. A withdrawal has a position of its own. `administrators_only` stays its class, and the comment on `CONTENT_PACKAGE` says what it holds. `contentRebuild` starts this feed again too.
- `slice/content`, `attestText`: a passage read only in part may be confirmed, for the words given. Bob is asked whether he agrees (`q5n1hj04j`); if not, it is one refusal more.
- `slice/content`, one test walks each table of states: a piece, an observation; `slice/renditions` one for a copy.
- Tests: `covering`, `picturing`, `travelling`, and what `leaving`, `passages` and `searching` ask of marks, `carry` and `translateContent` go to `slice/renditions`, with `images.ts`. Its world starts the real content.

**In what order, and in how many pull requests:**

1. *The worlds, before the landing.* In `ContentStart` on `main`, `derived`, `capturing` and `scheduler` become fields that may be left out, all three together: "Without them no copy is made, and each item of a copy is a defect and throws". Each world then drops the three lines. **No job of its own is needed:** the three jobs of wave 6 for users (`w6-acquisition-contracts.md`, jobs 2 to 4) open `slice/content`, these ten worlds and no others of them, and each world is so opened once. Where they have landed already, it takes two jobs of five packages: `slice/content` with four worlds, that of `slice/inquiry` and point 2 among them, and five more. The tenth, `slice/standing`, goes with the landing in any case.
2. *`nc9mbjwqb`,* with `PlaceFinding` and the line of `slice/inquiry`, goes with job 2 of wave 6 too, which opens both, or else with the first of the two jobs of point 1. It goes ahead either way, since the landing has its five.
3. **The landing,** one pull request, since `slice/content` can't pass on what moves above it, and can't lose it before renditions has it: `slice/content`, `slice/renditions`, `app/plane`, `edge/words`, and `slice/standing` with its registration, which can come neither before content's item nor after content's promise. Content is built first, renditions and standing on it. Its contract must lose the 56 items before it takes the new ones, for on `main` it stands past 100,000 bytes.
4. *After it:* what `ui/document` and `ui/find` show. One job.

**No starter for tests is needed,** in `tools/` or beside it: nobody's world but the piece's own starts renditions, and content is started as today with three lines fewer. `ORDER.md`'s count of no job for the users holds on these terms.

*Halves for the checks of `slice/content`:* up to and with attesting (41,000), and the rest (44,000). Each checker has the whole paper.

## For the canon

By the architecture role, once this has merged and before a piece lands.

- `2kkwjm`, body: "Content, the unit everything cites: the pieces, each at its content address, with the words kept of them, typings, attestations and what a new reading made stale; the check, registered with `kernel/passages`, that an extent resolves; what a leg on a piece may earn; whether a passage survives into another copy; and members' firsthand observations. The extent's type and canonical form are `found/passages`'. What is made from a document and is no evidence is `slice/renditions`'."
- `77db6r`, body: "What is made from a document and is never evidence itself: the picture of a part, a translation, a covered photo, and the copies that travel in a published case, with what a covered copy covers and the secret that seals its original. The pieces that everything cites are `slice/content`'s, which this package asks and which asks it nothing." Its last sentence goes; its why stands.
- The keys that the two implement alike today, divided by which paper cites an entry under each: `slice/content` keeps `2kkwjm`, `thpndn`, `9z1tka`, `t8dwf6`, `zk136v`, `jg5gxb`, `edp59j`, `r1czn0`, `x6yftd` and `r1a66b`; `slice/renditions` keeps `77db6r`, `razm7v`, `k8jkfx`, `v61dms` and `wzpvt6`; both keep `p454x5`, content for the limit it tells and renditions for the picture and the translation it goes with. `660qhs` (Narrowing) goes from both: neither cites an entry of it, and `slice/inquiry`, `citing` and `question-reading` implement it.

## Must act

- `slice/content` * -> none: no contract on `main` changes; the papers are documents.
