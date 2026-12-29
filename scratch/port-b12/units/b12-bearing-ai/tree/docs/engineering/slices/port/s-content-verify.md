# `slice/content`: blind verification

Judged against the canon, the contract and the contracts below it, on the code at `84ab6c76`. The package's own tests were not run. The probes are cases of their own in `/tmp/claude-0/s/470487297302/scratchpad/s-content/verify` (`probe.cases.ts`, `probe2.cases.ts`, `big.mts`), named P1 to P24 below.

17 findings: 8 defects, 8 gaps, 1 on the standards. V1 is the worst: an original photo can leave the team.

## V1 (defect)

**Where:** `packages/slice/content/src/carrying.ts:48-60 (insideOf), 76 (filesRefused)`

An archive holding a picture travels in the case once a nested archive in it was asked about while out of use. `insideOf` treats a nested file whose kind can't be read now (`isA` null: held, awaiting scan, bucket down) or that the call can't see as no archive, and then keeps the list as complete in `archive` for good. When the nested archive comes into use its own files are never looked at. Evidence (probe P3b): a fetched outer.zip holds a.txt and inner.zip, inner.zip holds shot.png and is held by a scan; `howItTravels(a.txt)` says `held`; the hold is released by two members; `howItTravels(a.txt)` then says `{travels: true, capture: <outer.zip>}`. Never asked before the release (P3c), it rightly says `holds_a_picture`. `carriageLapsed` reads the same kept row, so signing and publishing pass it too. No case has a nested archive.

**Breaks:** canon:k8jkfx, canon:jbyp51; contract `ContainerCarried` (a file in it is a picture; an archive in it not opened)

## V2 (defect)

**Where:** `packages/slice/content/src/making.ts:124, src/words.ts:131 (Gatherer keeps no place)`

A region of a page, or a run of a paragraph the reading did not cut, is given all the page's or paragraph's words as its own. Acquisition gives the whole page's text for a rectangle and says so by each part's place; content drops that, and neither `ContentShown`, `WordStretch` nor `Content` tells it. Evidence (P1): on a page of two lines, the region `[30,730,300,760]` round the top line is marked with the quote `Bottom secret line` and accepted; its words are both lines, `unchecked` is null. `{para: 0, run: 7}` of a one-paragraph file gives the whole paragraph. An attestation then covers words outside its place. And (P23) where a newer copy keeps the region's line and changes only the line below it, the answer is `not_found`, so a false notice goes out.

**Breaks:** canon:1v4qxp, canon:t8dwf6, canon:4dhsem, canon:rqrw41; the `parts` promise of intake/acquisition's `passageText`

## V3 (defect)

**Where:** `packages/slice/content/src/pieces.ts:105, src/words.ts:131, src/registers.ts:66`

The form a person reads names another place than the piece's. Where a place gives one part, that part's `ref` replaces the piece's, though the part is wider or narrower than the place. Evidence (P1): the whole of a one-paragraph file reads `¶1`; cell B1 reads `Fees!A1:B2`; cell B2 of a Word table reads `¶5`; a region reads `page 1`; cell A2 of a register's file reads `row 2`. The reader's `ref` may be taken only where the part's place is the same as the piece's.

**Breaks:** canon:ca9j12; contract `ContentShown.place`

## V4 (defect)

**Where:** `packages/slice/content/src/surviving.ts:206, 173, 211 (other.at(WHOLE))`

Words read in a picture are never looked for elsewhere in the newer copy, yet `not_found` is said. The whole of a document gives no picture's words, so identical text held at another picture's place is missed. Evidence (P5): two PDFs show the same sign, read by the engine as `WEIGHT LIMIT 3 TONS`, 20 points apart; `survivesIn` answers `not_found` where the identical words are held at another position (B). The same holds for a typed or text passage that the newer copy holds only in a picture.

**Breaks:** canon:mvv1h5, canon:xcncd6; contract `Survival` (B; `not_found` none of these)

## V5 (defect)

**Where:** `packages/slice/content/src/observing.ts:183, src/making.ts:208, src/places.ts:138`

An account that began as the assistant's draft is shown with no sign of a machine. `accountParts` sets `machineRead: false` whatever `draft` says. Evidence (P4): an observation with an unedited draft mark reads `machineRead: false` in `ContentShown` and in every stretch, while `observationText` marks the same words `machineWritten: true`. A leg's reader, `contentNamed` and `cite` see only the first.

**Breaks:** canon:0xnnfv; contract `ContentShown` and `WordStretch.machineRead` (whether a machine read or wrote any of it)

## V6 (defect)

**Where:** `packages/slice/content/src/making.ts:121, 130-135 (made)`

A document removed while its register rows are awaited leaves its words behind. The holder is judged before `rowsAt` waits, and the piece is written after with no second look. Evidence (P7): a document expunged during `cells` has its piece written and answered, words and all, after its tombstones; `slice_content` still holds the row's text. The same gap lets a file held or limited to a project meanwhile give its words, since `contentOf` uses the holder read before. The transaction that writes must ask again.

**Breaks:** canon:2tmbhk, canon:d5kpaf, canon:81qzj2; contract `forgetContent`

## V7 (defect)

**Where:** `packages/slice/content/src/copies.ts:46 (madeOf), src/kinds.ts:69, src/carrying.ts:132`

A file cut from a fetched archive waits for ever once the archive is expunged. It then counts as supplied and needs a cleaned copy, but its `copy` row was closed with `due` null and nothing takes it up again. Evidence (P6): before, it travels whole; after the archive is expunged and three days of firings, `howItTravels` answers `{as: waiting, is: member_document}`, `since` the first release. A case that relies on it can never be signed.

**Breaks:** contract `Carried` (a cleaned copy is made of every document that needs one once it is in use); canon:p5p0rd

## V8 (defect)

**Where:** `packages/slice/content/src/copies.ts:113-121 (coveredPhoto)`

A colour photo over about 12.6 megapixels can't be published, though its cover is made. To take the pixels' digest the covered file is decoded whole through `picturePixels`, whose frame ceiling is 4096 x 3072 x 3 bytes; `coverAreas` takes 120 megapixels. Evidence (big.mts): a 4284 x 5712 PNG is covered, and `picturePixels` then answers `image-too-large`, which content keeps for good as why no copy can be made. Most phones now take 24 or 48 megapixel photos. The digest should be taken by rows, or the limit raised with whoever owns `pixelsDigest` and `found/images`.

**Breaks:** canon:wzpvt6 (only a format that can't be covered stops the signing), canon:k8jkfx, canon:fdjans

## V9 (gap)

**Where:** `packages/slice/content/src/content.ts:30, src/surviving.ts (wordsToFind)`

A register's piece longer than 100,000 characters never gives its words, though its reading is current. `wordsOf` reads on only for `reading` and `picture`. Evidence (P11): the whole of a kept file of 3,000 rows reads `current: true` and `{words: null, why: not_kept}`; `survivesIn` says `words_not_kept` and `translateContent` would too.

**Breaks:** contract `KEPT_WORDS_MAX` (read from the current reading while that is the one it was made from) and `WordsAbsent` (`not_kept` only where the reading has since been replaced)

## V10 (gap)

**Where:** `packages/slice/content/src/content.ts:30-34`

A long piece can give words its digest does not cover. Whether a reading is the one the piece was made from is judged by the chain alone, and a new reading under the same chain may have other words (a text layer's chain names no reader version). Evidence (P22): a page of 120,000 characters read again by the same engine with other words gives the new words beside the old digest, not stale, current. The words read on should be held to the digest, and `not_kept` said where they differ.

**Breaks:** contract `ContentWords` (exactly as they stood when it was made; `digest` is of all the piece's words)

## V11 (gap)

**Where:** `packages/slice/content/src/attesting.ts:92-110`

Withdrawing one's attestation tells of a document the caller can no longer see. Evidence (P10): cy attests a passage, its receiver limits the document to a project cy is not in, `readContent` answers cy `content_unknown`, and `withdrawAttestation` still answers with the place, `stale` and `covers`: that the document is held, and whether it was read again. If a member must be able to take back their word, the contract has to say so and the answer to leave these out.

**Breaks:** contract's head (a document the call may not see answers exactly as one that is not held, in every item that takes a context); canon:72kdx3

## V12 (gap)

**Where:** `packages/slice/content/src/pieces.ts:105, src/places.ts (parsePlace), src/typing.ts`

Whatever a caller writes as a place's `ref` is kept and shown to everyone, for a typing, an image, and any place of none or several parts. Evidence (P1): a typing of page 1 given `ref: "page 99, signed by the mayor"` is shown so; up to 10,000 characters pass. Nobody is told whose words these are, and the first maker's stand for every later member at that address.

**Breaks:** canon:ca9j12 (the human form is produced by the reader that knows the container)

## V13 (gap)

**Where:** `packages/slice/content/src/marks.ts:91, 127, 186`

A photo awaiting its scan, brought in with no media type, is said to be no photo. `isPhoto` falls back on the stated type before the hold is judged. Evidence (P8): `markPhoto` and `photoMarks` of an unscanned PNG with `mediaType: null` answer `not_a_photo`; once scanned it is one. What cannot be told is told as a fact.

**Breaks:** contract `NotAPhoto`, `DocumentNotInUse`, `PhotoCopyStands.held`; canon:b1pq6n

## V14 (gap)

**Where:** `packages/slice/content/src/copies.ts:147-155 (claimCopy)`

After a third try, a run that is stopped keeps its claim for a day, not 15 minutes: `due` is both the claim's end and the next try. A member who marks or unmarks that photo meanwhile is left waiting up to a day, since `isAsked` is judged only once the claim has ended. Read from the code; not probed.

**Breaks:** canon:c4p7nt, canon:p5p0rd; contract `markPhoto` (makes the copy anew before it answers)

## V15 (gap)

**Where:** `packages/slice/content/src/registers.ts:84-94 (rowsAt)`

Rows cut short are kept as the whole passage. `not_a_row` part way, an empty answer, or a null `size` ends the reading as a success, so a piece is made for good with the words so far, or with none (`no_text`), and nothing says so. Read from the code; not probed.

**Breaks:** canon:x48v7a; contract `ContentWords.whole`, `PlaceWithoutText`

## V16 (gap)

**Where:** `packages/slice/content/test/workers/surviving.cases.ts:107; test/workers/`

Contract items with no case. (a) The case named `those out of sight left out` makes no newer copy out of sight, so canon:kjh8hf is unproved, as are `historyRead: false` and `more: true` past 20. (b) Codes no case raises: `nothing_captured` (cite, mark, type, picture, travel), `reading_under_way`, `files_unavailable` (markPhoto, pictureOf, readCopy), `words_not_kept` and `not_kept`, `registration_refused`; `nothing_to_attest` for an observation. (c) Nothing tries a nested archive, a photo turned by its camera (EXIF, areas on the upright picture) or a JPEG's copy.

**Breaks:** canon:2nzkzj, canon:kjh8hf, canon:pr6j14, canon:k8jkfx

## V17 (standard)

**Where:** `packages/slice/content/test/workers/attesting.cases.ts:112,170; observing.cases.ts:126; passages.cases.ts:271,272; picturing.cases.ts:114; surviving.cases.ts:128; travelling.cases.ts:114`

Eight checks that a machine, or a member, may not call an op assert only that the answer is not `accepted`. Any other refusal, such as a wrong argument, passes them. They should name the code the door gives.

**Breaks:** canon:2nzkzj, canon:zzyyeh

## Looked at and found sound

Probed: an area partly off the photo is covered; dates that are none, or later than now in the team's zone, are refused; a mark racing an expunging leaves nothing behind; an observation can't be attested.

Read, not probed: the address and its parts; the cap and attestation arithmetic, never above B; typings and machine text kept apart; stale marking, one-way, with a chain that comes back; held documents giving no words, picture or copy; two members marking one photo; ids, clock and randomness passed in, and no module state; no foreign SQL, old ids or owed-work marks.
