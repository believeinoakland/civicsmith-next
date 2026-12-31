# Unit br-1300: home addresses and phone numbers on a case's docket

A paper of 31 December 2026, by a worker of Port #40. No code written, nothing run. Read: the case's stack in /home/user/br-6c at 8b42d52fe2, item 1300 with 1207, 1216, 1218, 1250, 1180 and 1185, the 12 notices with the entries they change (`6mfsp9`, `vkn739`, `k8jkfx`), and Port B's `requirements-19.md`. Paths are under `packages/`; line numbers are of that stack.

## 1. What Bob ruled, and what are readings

**His words** (30 December 2026, 14:58:33 UTC, in the viewer, `qmv4v144q`): "As recommended." What was recommended, option 2: "Only what Civicsmith itself found to be public." "On a member's word alone the document still goes up, with home addresses and private phone numbers covered." Put to him with it: a reader "is told where anybody can get the original"; "a copy got from an office is always covered"; "In a case every owner agrees before it is signed; on a docket one owner's signature will do."

**Readings of sessions, his to overturn** (item 1300, numbered as there):
1. Phone numbers go with the addresses. That somebody may say where anybody can get a document, and that the owner is told who said so, stays (it replaces reading 1 of 1250 only as to these two).
2. In a published case a member's word stays enough.
3. The docket itself tells where the original can be got.
4. A list of private persons by race, sex or age still goes on a docket on a member's word, its addresses covered.
5. A photo is held to it too, though the same photo may show the address in a case.
6. Town, ZIP code, neighborhood, and the address of an office or of a place that is nobody's home stay in sight. What an outsider sends goes as before.

**Settled elsewhere, so not asked again:** faces and plates in a public photo stay (1216 B; reading 5 speaks of addresses alone). The case's own words never give one (1180). Nothing looks for an address on a docket by itself: a member does (`slice/docket` contract, `HomeDetailsPrinted`).

## 2. What stands today, and what would be published wrongly

| # | What goes wrong | Where |
|---|---|---|
| 1 | A document of the team's (an outcome's, a disclosure's, or an owner's own) goes with every home address in it, on one member's word, and **nobody is even asked whether it holds one**: "public" is chosen *in place of* none, covered or to cover | `slice/docket/src/bars.ts:258`; `contract.ts:369-371`; `ui/case/src/docket-stating.ts:322-340` |
| 2 | A photo that a member's mark calls public lifts the bar before the filing's own answer is read | `slice/docket/src/bars.ts:256` |
| 3 | The one copy of such a photo covers nothing, whatever was marked: no copy exists that a docket could carry. A *statement* that rests on such a photo takes the same copy | `slice/renditions/src/marks.ts:99-101`; `src/copies.ts:55-63` |
| 4 | An address can't be marked on it: `markPhoto` answers `lists_unsaid` without a new word on the list, and both pages hide the form | `marks.ts`, `markPhoto`; `ui/document/src/keeping.ts:1051`; `ui/case/src/ceremony-photos.ts:155` |
| 5 | The entry doesn't say where the original is. `publicBy` goes to the signer alone; the format has no field | `slice/docket/src/publishing.ts:249-266`; `slice/public-docket/src/entry-format.ts:71` |
| 6 | The words say that it goes "with all that it says of people" | `edge/words` `codes/slice-docket.ts:159`; screens `screen.docket.printed-help`, `screen.docket.told-public` |
| 7 | Where a redacted copy takes the document's place, who said where the original is gets lost or changes: `publicSaid` compares the whole answer, and only of the same document | `slice/docket/src/held.ts:304-321` |

What works already and is used: a redacted copy may take a filing's document's place (`restateFiling`, `copy`), or be brought by the owner; `covered` counts only where the document is such a copy or a photo's copy covers something; `origin` cuts a private link.

**Nothing wrong was published:** no first case has gone out, and this item holds the first one back.

## 3. The split, first and by itself

`slice/docket`'s contract is 99,147 bytes. Moved out, **beneath it**, into a new package: everything that is judged of a *document* that is to go on a docket. What stays is everything that turns on a *filing*.

**`slice/docket-documents`: whether a document may go out on a case's public docket, and in which copy.** Meaning scope. It has no table, no op, no consumer and no item, and names no filing. It is asked of a document, as what it goes (`response`, `statement`, `reaction`, `outcome`, `disclosure`), the case, and the name of whoever sent it.

Why beneath and not above: the reads (`readFiling`, `filings`, `filingsOwed`) tell the bars too, so a package above would have to give them back by a slot. Why not the expunging, the feeds or the reads: they read the filing's own tables, and what they would need of `Held` is larger than what they take along. The line is clean (rule 14): no fact is worked out on both sides.

| Moves | From | Used now by, outside `slice/docket` |
|---|---|---|
| `HomeDetailsPrinted` (2.1 KB) | contract | `edge/words`, `slice/docket-signing` (contract, prepare, placings, tests), `ui/case` |
| `PublicBySaid` (0.5) | contract | `slice/docket-signing` (contract, placing) |
| `SoldTextKnown`, `SoldTextReader`, `SoldTextsRegistered`, `registerSoldTexts` (2.7) | contract | `slice/case-checks` (`start.ts:25`, `unfree.ts`), the test world of `slice/docket-signing` |
| `LookTold` (1.2) | contract | `edge/words` |
| the rule "a standard that is sold" with its table (2.7) | the head | read by people alone |
| of `PlacingBar` the 15 bars that are of a document (about 3.0), as `DocumentBar` | contract | `PlacingBar` **stays** with its name and codes: `DocumentBar` and the six that are a filing's (`sender_withdrew`, `names_private_person`, `tells_home_details`, `summary_missing`, `expunged`, `not_withdrawn`). So its users don't change |
| the half of `MayPublish` that tells `captured` and `file` (0.7), as `DocumentGoes` | contract | `MayPublish` stays, built from it |
| `src/bars.ts` but `barsOf`, `receiptFor`, `removedFrom`'s part (some 215 of 292 lines); `src/beside.ts` whole (39); of `src/publishing.ts` `leavesOut`, `copyStated`, `lapsed`, `cameHow`, `sealedInPublic`, `captureOf`, `withoutLink`, `goes`, `againstDocument` (some 170 of 378); `placeRefused` of `values.ts` | code | nobody |

**Stays in `slice/docket`, unchanged to its users:** `weigh`, `mayPublish`, `receiptFits`, `ToPublish` with both its arms, `PublishBar`. So `slice/docket-signing` goes on asking one judge, and that judge asks the new package.

**The new contract's items** (names are proposals): `DOCKET_DOCUMENTS_PACKAGE`, `DocketDocuments`, `DocketDocumentsStart`, `startDocketDocuments`, `GoesAs`, `DocumentAsked`; `copiesFor` (waits, and selects anew after each wait, as today), `documentBars` (waits for nothing; takes what is said of homes and of the origin, so that `printedBar` and `originMissing` are inside it), `lookOf`, `wholeStandardIn`, `captureTold` (grade and archived copy), `weighDocument`, `mayGo`; and the moved types and slot. Today's rule 2 becomes: `mayGo` is the one judge of a document, `mayPublish` of a filing, and a filing's `bars` are both.

**Start:** the composition root starts it before `slice/docket` with record, sources, capturing, attesting, safety, renditions, public docket and publication, and gives the handle to `startDocket` (`documents`), which gives up `attesting`, `safety` and `renditions`: nothing else there reads them. `slice/case-checks` takes it as `docketDocuments` in place of `filings`, which it uses for the slot alone. Seven starts of the docket change by a few lines each: `app/plane/src/compose.ts:2236`, `tools/world-stances/src/reevaluating.ts:75`, and the test worlds of `docket`, `docket-inbox`, `docket-signing`, `reevaluation` and `project-stances`.

**Tests.** The rule: a case moves whole where every one of its asserts can be made without a filing; else it stays where it is, since it walks the moved code through the docket. No case stands in both.

| Case today | Then |
|---|---|
| `publishing.cases.ts:214`, "an entry states of a document what goes" | moves (asked as `response`, `statement`, `reaction`, with an owner's own); its two lines on a receipt go into "what was weighed is judged as things stand now", which weighs one already |
| `publishing.cases.ts:535`, "a document goes as it is once a member says where" | divided and written anew by this unit (section 8): who first said so stays, since a filing says it; the owner's own, the photo and the record's own finding move |
| `reading.cases.ts:164`, "a photo that the team adds waits" | moves; its bars are `documentBars` |
| all others (standard sold, sender's own beside, look told, withdrawal, weighed again, fitting, shelves) | stay, unchanged |

`redacted`, `fetchedAt` and the two archives of `docket/test/workers/world.ts` go into `tools/world-docket/src/cases.ts`, for both suites.

**Sizes** (measured item by item, the new parts estimated): `slice/docket` 99.1 → about **87 KB**; `slice/docket-documents` about **23 KB**, 25 with this unit's change.

**It needs:** a canon entry for the package beside `4wkpe7`, as `fold-1269-case-words.json` did for `slice/case-words` (parent and kind the same; `implements` `86xy7f`, `z2ae71`, `k8jkfx`, `6mfsp9`, `vkn739`, moved from the docket where it leaves them). The text goes into `body.md`; Arch folds it. Without its key `canon package-keys --check` stops `ci`, so it is folded **before** the pull request.

## 4. The design, lowest package first

### `slice/renditions` (74,169 bytes; +1.4 KB, room to spare)

- `carry` takes one thing more at its end, `on?: "docket"`. On a docket, a photo that is public **by a member's mark** goes as a copy in which the areas that stand marked as `home_details` are covered, and nothing else is: no face, no plate. With no such area it is the case's own copy. Everything else is as in a case. Left out, all is as today, so the case's callers change nothing.
- The copy is a **second one beside the case's**, in a table of its own, `docket_copy` (a document's one row: `of`, the areas it was made from; digest, bytes, format, width, height, pixels, why). It is never exported, like `copy`. It is made while `carry` waits, as a covered copy of a document is (`coverOnce`), by the same `coveredPhoto`; it needs no claim, since the same areas give the same file, and no consumer: what couldn't be read now reads `waiting` and is made at the next asking.
- `copyOf` stays the one that says which copy stands: asked by a digest it finds this one too, while the photo is public by a member's word and `of` are the areas marked now. So `readCopy`, by which signing carries the file, and `carriageLapsed` need nothing new; a mark made since lapses it already (`isMarkedSince`).
- `clearFiles` and `filesDue` count its digest as named; `forgetRenditions` takes it by the list of tables. The contract's table of what a copy goes through gets its row, and `states.cases.ts` walks it.
- `markPhoto`: `lists` may be `null` also where a member's word that the photo is public stands. It is then an area more, for a docket. A photo public by the record is refused as today.
- A photo of a kind that can't be covered (GIF, WebP, progressive JPEG): `cannot`, with why; the docket says `copy_impossible`, and another file of the photo is the way on.

*Why not one copy for both:* the case would then hide what 1216 and 1218 let it show. *Why not bar the photo until the public word is taken off:* then it couldn't stand in the case as public, and he ruled that it "still goes up".

### `slice/public-docket` (70,257; +0.6 KB)

- `EntryCapture` gets `original?: { address } | { office }`: where, as the team says, anybody can get the original, in place of which this copy may leave out a home address or phone number. **Left out where nobody said it**, never `null`, so that one entry has one spelling, every entry and fixture that there is stays valid, and no other package's tests change. Allowed on a statement, a disclosure and an outcome that carry a file; refused on a response, a reaction, and where nothing is carried. `shape.ts` gets a field that may be left out.
- The same form as `WhereToGet`, stated here, since this package rests on nothing of `slice/renditions`.
- It is in the signed text, so the owner signs it. **Who** said it is not: no member is named in public.
- The notice `nd9hgtg1y` asks nothing by its own entry; it closes with this field, which `6mfsp9` asks.

### `slice/docket-documents` (+1.6 KB, +60 lines)

- `HomeDetailsPrinted`, its second arm: `{ is: "public", where, home: "none" | "covered" | "to_cover" | null }`. `home` is the same question, asked beside the place and not in its place; `null` is that nobody has looked. The first arm stays. So there is no answer left by which nobody is asked.
- `printedBar`, the whole rule: by the record public → no bar. Else `private_list` said, and no member's word that it is public → `private_list`. Else what is said of homes: nothing → `home_not_looked_for`; `none` → no bar; `to_cover` → `home_to_cover`; `covered` → no bar only where the document is a redacted copy or the photo's copy covers something, as today. **A member's word no longer takes part in it but for the list.** For a photo whose own mark says "public" the filing's answer is read the same way.
- `copyOf` asks `carry` with `on: "docket"`.
- `goes` states `original` where `publicBy` is told, for every kind that carries a file but a response. `file.publicBy` stays for the signer.
- An answer kept before this has no `home`: it is read as `null`, so it waits for somebody to look. Nothing goes on by an old word.

### `slice/docket` (about 87 KB after the split; +0.3 KB, +25 lines)

- `publicSaid`: compares `where` alone, and goes on over a redacted copy to what was said of the document before it. So whoever says that addresses are now covered, or puts the copy in place, doesn't become the one who said where the original is.
- The parser takes `home`. `placeRefused` stays the judge of the place.

### `slice/docket-signing` (90,643; +0.4 KB, +35 lines)

- The parser takes `home`; `CarriedCopyTold.printed` carries it, and its two sentences on "nothing it tells of people keeps it back" change. `PlacingShown.printed` stays `is` alone.
- `pointsToOriginal` is `false` where a member's word goes with the entry: the entry gives that place on purpose, and the advice to say it "in other words" would work against the ruling.
- What an owner is told of phone numbers, addresses and persons in the entry's words looks through the office's name too (`ContactTold.in`: `original`).
- `publicBy` beside the signature stays: the text now says where, but still not who.
- At 91 KB it is past the line at which the drawings look for a cut (90), far from the rule's 100. It isn't cut for 400 bytes; whoever next adds to it looks.

### `edge/words` (+45 lines)

- Codes: `docket.home-details-printed`, `public`: "Anybody can get it. A person's home address and phone number are covered in it all the same." A new list for `home`, since the old words for `none` add "and it is no list of private persons", which is untrue of a public list: none of these in it; it is a redacted copy, or a photo with the address marked; one still has to be covered.
- Changed: `screen.docket.printed-help`, `screen.docket.told-public` ("A member said that anybody can get the original here, and the docket will say so:"), `screen.document.photo-anybody-say`, `photo-anybody-area`, `photo-public-said` (a case shows it as it is; a docket covers an address marked here).
- New: the label of the second question and what is said where it is unanswered; the label of the photo's marking for a docket; on the public page: "Anybody can get the original here, as the team says:" and "If it shows a person's home address or phone number, that is covered in this copy."

### `ui/case` (+60), `ui/document` (+45), `ui/published` (+12)

- `ui/case/src/docket-stating.ts`: where "public" is chosen, the place and beneath it the second question, nothing preselected; `printedIn` refuses without it; `beginsAs` begins with what was said. The key in the form's memory is `printedHome`, since `home` is taken by the response's question. `docket-sign.ts:197-206`: tells the place and what was said of homes, both.
- `ui/document/src/keeping.ts`: on the page of a photo that a member called public, one fold to mark a home address or phone number for a docket, with that one thing to show. The ceremony's Photos step gets no such form: it is about the case.
- `ui/published/src/docket.ts`, `capturedAs`: the two sentences where `original` is there; an address as a link, an office as words.
- `app/plane`: the start alone (section 3).

**Not touched:** the case, its checks, its file, the review copy, `slice/docket-inbox`'s code (the assistant suggests with `printed: null`), `slice/import-arrivals` (it reads an entry by `readDocketEntry`), `slice/public-read` (it passes entries on whole), `tool/case-checker` (it reads no docket).

## 5. What is shown, covered or withheld

"The member's word" is that anybody can get it, with where. *Before* is what the code on `main` would publish.

**On the case's public docket: a document the team adds** (outcome, disclosure, an owner's own)

| The document | A home address or phone number in it | Was before | Beside it, the page tells |
|---|---|---|---|
| found public by Civicsmith (fetched without signing in, or from such an archive) | in sight; nobody is asked | the same | where it came from |
| public by a member's word; nobody has looked | **waits:** `home_not_looked_for` | **in sight** | nothing yet |
| the same; one still to cover | **waits:** `home_to_cover` | **in sight** | nothing yet |
| the same; a redacted copy in its place | **covered** | covered, but with no word on the original | **where anybody can get the original** |
| the same; none in it | none there | the same | **where anybody can get the original** |
| the same; it lists private persons by race, sex or age | the list goes, **addresses covered** by the rows above | the whole list, addresses too | **where anybody can get the original** |
| not public, no word | covered, or it waits | the same | as before |
| not public, such a list | nothing goes | the same | nothing |

**A photo the team adds, or that a statement rests on**

| The photo | Address or number in it | Faces and plates | Was before |
|---|---|---|---|
| public by the record | in sight | in sight | the same |
| public by a mark's word, the address marked | **covered** | in sight | **in sight** |
| the same, nobody has said whether one shows | **waits** (of a statement it is always said, by its `homeDetails`) | waits | **in sight** |
| the same, of a kind that can't be covered | **waits** for another file | waits | **in sight** |
| not public | the marked areas covered | the marked ones covered | the same |

**What others sent**

| | An address in it | Was before |
|---|---|---|
| a response, as it was sent | in sight only where the member said that none is a person's; else it is listed as received, without its text | the same |
| a statement made elsewhere | the same; a photo's own rows above besides | the same, but for the photo |
| a reaction | nothing of it goes | the same |

**The other places**

| Where, and who sees it | A document public by a member's word | Was before |
|---|---|---|
| the docket within the team (filings, the document's page) | the whole original, for whoever may see it; the bars that wait; who said where, to nobody but the owner who signs, and to whoever reads the filing's own statement | the same, without the bars |
| the owner, before signing the entry | who said it, where, **and what was said of homes in it** | who and where alone |
| the published case and its page | in sight, as 1216 and 1218 have it | the same |
| the case file's parts (file, text, archive, fingerprint) | as the case has them; none is taken from the docket's copy | the same |
| the review copy, its page and its file | as the case has them | the same |
| the docket's part on the published site: the entry's text and the file it carries | the covered copy's file under its own digest; `original` in the signed text; the original's fingerprint sealed where a photo's or a cleaned copy goes | the uncovered file; no `original` |
| another team's copy that imports the docket | the entry as signed, `original` in it; its docket page shows no captured copy today, and gets none | the same |
| the checker | checks a case file and reads no docket: nothing changes | the same |

One thing a reader can do: the same photo in the case (address in sight) and on the docket (covered) state the same sealed fingerprint. That is reading 5 as put, "though the same photo may show it in a case".

## 6. How a missed one is caught, with no check added

1. **By construction.** The old "public" answer, by which nobody looked, no longer exists, and one kept from before counts as not looked for. No path reaches a docket's file but through `printedBar`.
2. **`covered` is believed only of something that covers:** a redacted copy, or a photo's copy with an area covered. That is today's rule.
3. **A second person where there is one.** The owner who signs is told who said where the original is and what was said of homes, and is asked, as today, to look through the document (`screen.docket.told-copy`).
4. **Afterwards** an owner takes the entry back by a later one with a reason, as today; the file already got by others can't be called back.

What this doesn't catch: a member who looks and overlooks one, and an owner who does too. Civicsmith has a finder for just this (`printedDetails` of `slice/renditions`), which the case's look uses and the docket never did. Setting it to work here would be a check that nobody asked for (his rule 7), so it is **not built**; the coordinator may put it to him in one line.

## 7. Size

| | src and contract | tests |
|---|---|---|
| the split | some 560 lines moved, 190 new, 60 changed in ten packages and two worlds | some 150 moved, 60 new |
| `slice/renditions` | 155 | 120 |
| `slice/public-docket` | 30 | 55 |
| `slice/docket-documents`, `slice/docket` | 95 | 210 |
| `slice/docket-signing` | 45 | 90 |
| `edge/words` | 45 | 0 |
| `ui/case`, `ui/document`, `ui/published` | 120 | 130 |

About 1,100 lines for the item itself, more than Port B's guess of 450: most of the rest is tests, the split and the photo's second copy. **Four pieces:** A the split; B `slice/renditions` and `slice/public-docket`; C the docket's three packages; D the words and the pages. A and B don't rest on each other. C waits for both, D for C.

## 8. New test files and their cases

Each is a small file of its own, run once first by `pnpm -w once`, then the package's one check.

- **`slice/renditions/test/docket-photo.test.ts`** (`workers/docket-photo.cases.ts`)
  1. A photo public by a member's word, an address and a face marked: on a docket the address alone is covered, in a case nothing is; two digests, each read back by `readCopy`.
  2. With no address marked both are one copy; public by the record, `on` changes nothing.
  3. An address may be marked after the word stands, with `lists` `null`; a photo nobody spoke of still answers `lists_unsaid`.
  4. A mark since, or the word taken off, lapses the docket's copy; one that can't be covered says why; expunged, its row goes, and its file at the consumer's next run.
- **`slice/public-docket/test/original.test.ts`**: written and read back with an address and with an office; without it the text is as before, byte for byte; refused as `null`, on a response, on a reaction, and where nothing is carried.
- **`slice/docket-documents/test/going.test.ts`**: the moved cases of section 3.
- **`slice/docket-documents/test/on-word.test.ts`**
  1. The first two tables of section 5, row by row: `where` with each `home`, a redacted copy, a list, a kept answer without `home`.
  2. The owner's own, the photo and the record's finding (moved from `publishing.cases.ts:535`): what `original`, `origin` and `publicBy` say; a private link opened only where it is the very one named.
- **`slice/docket/test/on-word.test.ts`**: who first said so, over a restating, over another `home`, over a redacted copy in the document's place, and over another place named; a filing's `bars` while nobody has looked; ill-formed places refused (moved).
- **`slice/docket-signing/test/on-word.test.ts`**: the entry's text gives the place, and the owner is told who, where and what of homes; `pointsToOriginal` is quiet there and speaks as before for a copy with no such word; told of another member's word with the same place, the signature is refused; an office's name with a telephone number in it is told. The case at `placing-filings.cases.ts:72` asserts that the text stays the same when the word is added: it now differs, and the case is **moved here and written anew**, not doubled. `preparing-filings.cases.ts:140-152` gets `home`.
- **`ui/case/test/docket-word.test.ts`**: "public" asks both, neither preselected, and is not taken without either; what the signer reads. `docket.test.ts:188` gets `home`.
- **`ui/document/test/photo-docket.test.ts`**: the fold stands for a photo public by a member's word alone, and sends one `home_details` area with `lists` and `publicAt` `null`.
- **`ui/published/test/docket-original.test.ts`**: an address and an office are told, and nothing where the entry has neither.

## 9. Packages to check, once each, when all is read

`slice/renditions`, `slice/public-docket`, `slice/docket-documents`, `slice/docket`, `slice/docket-inbox`, `slice/docket-signing`, `slice/case-checks`, `slice/reevaluation`, `slice/project-stances`, `edge/words`, `ui/case`, `ui/document`, `ui/published`, `app/plane`. The three `docket-inbox`, `reevaluation` and `project-stances` change in their test worlds alone. The two tools changed (`world-docket`, `world-stances`) are type-checked with their users. Every other user of `slice/renditions` and `slice/public-docket` keeps its own code: `ci` alone decides whether any runs. No test runs here before the coordinator says so.

## 10. The commits, so that each typechecks

1. **The split, nothing else changed:** the package, `slice/docket`, its users' imports, `slice/case-checks`' start, the worlds, `app/plane`, `edge/words` (a file of codes for the new package, the registry's names unchanged), the lockfile's entries, the moved tests.
2. `slice/renditions`: the second copy, `carry`'s `on`, `markPhoto`, with tests.
3. `slice/public-docket`: `original`, with tests.
4. `home` in `HomeDetailsPrinted`, in **one** commit with all that makes or parses such an answer: `slice/docket-documents`, `slice/docket`, `slice/docket-signing`, `ui/case/src/docket-stating.ts` with its question's words, and the fixtures.
5. The rest of the words and pages: `ui/case/src/docket-sign.ts`, `ui/document`, `ui/published`, `edge/words`.
6. Papers: `material-trait.md` ("Must act"), `docs/engineering/slices/splits/docket.md`, the packages' CLAUDE.md.

**Between commits 1 and 4 the flaw stands,** so they land in one pull request. *After it lands:* the 12 notices are closed by its number; Arch takes "(not built yet)" out of the three entries, and the hold on publishing out of the handoff.

**Must act** (469): `slice/case-checks` and `slice/docket-signing` on the moved items; `ui/case` and `edge/words` on `HomeDetailsPrinted`; the rest `none`.

## 11. Doubtful

1. **The base.** The stack in br-6c is still being written: `ui/case`, `slice/case-checks`, `app/plane` and `edge/words` are in both. The branch is cut from the stack's head once 6c and 15 are done. The split could go before, on `main`, by itself: it touches only one import and one start there. I would do that if the stack waits long.
2. **The lockfile.** A new workspace package needs its entries in `pnpm-lock.yaml`, by hand, and `pnpm install --frozen-lockfile` after: a plain install cuts it.
3. **The owner can't open the covered copy from the page where they sign,** neither before nor after this unit: it tells which copy goes, not what it looks like. `readCopy` is served by the door already (`app/plane/src/door.ts:483`), so a link would be small. Nobody asked for it; said here, not built.
4. **`covered` for a photo that isn't public** is believed where any area is covered, a face too (today's rule, `bars.ts:264`). It isn't this ruling's, since there a member has checked the photo. For one public by a word it is exact, as only an address is covered.
5. **A list on one member's word** (reading 4) goes with its names in sight. It is written down for Bob to overturn, with its tradeoff, in item 1300.
6. **The estimate of the new contract** rests on 800 bytes a function; the head and the bars were counted.
7. **`canon item`-level names** (`docket-documents`, `mayGo`, `original`, `home`) are proposals. The op names don't change, since the new package has no op.

**Questions for Bob: none.** Each choice above follows from his answer or its written readings, or is technical.
