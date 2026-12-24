# docket-signing, reading 2, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/items.ts:329 and :360-363
- Source: contract.ts PublishedCitationCode (`by_comparison`: "that it was worked out by comparing the two texts"); canon mb132s, 8ghvb1, cs5gc8

SERIOUS. The item about a cited passage says that the two texts were compared when nothing was compared. NOT_COMPARED lists only history_unread, not_held, not_in_use and words_not_kept. For every other undetermined reason that slice/content gives because the newer copy could not be read (there_held, there_unread, there_being_read, there_refused, there_without_text) or because the passage has no words (no_words), the item's basis is `derivation: { shown: true, how: by_comparison }`, whose words in edge/words are "The two texts were compared." Probe: a case quotes a page; a newer copy is captured that file safety holds back. The owner's docket-4 item reads summary `undetermined`, why `there_held` ("That document is being held back"), with derivation shown by `by_comparison`. Since the last mend such pairs are told of at once, before the newer copy is read, so this is the ordinary case for a copy still waiting.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/letting-in.ts:53-54
- Source: contract.ts letMaterialIn ("or by a document that is refused for it (`MaterialUnlawful`)") and NotRefused; slice/publication MaterialUnlawful ("a document, under whichever fingerprint, or a file")

SERIOUS. `letMaterialIn` by a document tells the owner that nothing stands against it, when that document is being refused as `material_unlawful`. `lifted` asks only `unlawfulOver(document)`, which finds a deletion by the document it was for. But the refusal also stands by the file, so another document of the same bytes is refused too. Probe: document A (limited to a project) was in an edition deleted as unlawful; B holds the same bytes, brought in by another member. `prepareEntry` of a filing that rests on B refuses `material_unlawful`. `letMaterialIn({ document: B })` by an owner answers `not_refused` ("Nothing deleted as unlawful to hold stands against that document"). The promised way in by the refused document fails, and the refusal does not say which deletion's entry to name instead. Lifting by entry and digest does work, once somebody finds them.

## H2-3

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/placing.ts:435-442
- Source: contract.ts placeEntry ("The same signed entry sent again is answered as it stands"; "As `placeEntry` in all else" for the other three); canon p5p0rd

SERIOUS. The same signed entry sent twice at once (a double press, or a retry while the first is still being prepared) is refused the second time although it is public, not answered as it stands. `prepared.value.again()` runs before the second `sentBefore` inside the transaction. By then the first call has written its row or placed the entry, so `again()` refuses with `filing_settled`, `placing_goes_on`, `nothing_owed` or `entry_differs`, and the check `twice` that is there for this is never reached for a listing. Probe: two `placeEntry` calls with one signed filing, started together. The first answers `placed`, entry 1; the second answers `{ ok: false, code: "filing_settled" }`. The owner is told that what they signed was not placed. A withdrawal, an order or a deletion goes through the same lines and, by reading, is refused likewise (`already_withdrawn`, `already_deleted`) when the first commits while the second waits in `verifyDocketEntry`; my probe of a withdrawal happened to interleave well.

## H2-4

- Marked serious by the checker: yes (severity given: defect)
- File: packages/slice/docket-signing/src/letting-in.ts:71-81 (used at :68), with src/removing.ts:40
- Source: contract.ts expungeReasons ("Admitted to a session of a member who holds contribute and may see the document the reason is about"); canon 9vk4q9, etn4a5

SERIOUS. A member who may not see a document can irreversibly expunge the reason why it was let in again. `documentOf` finds the document of a deletion's cause only where `unlawfulOver(document)` names that very deletion, and that answers the earliest deletion alone. Where one document was deleted for in two cases and the later deletion is lifted first, by its entry, no document is found and the reason's row is kept with `document` null, though the record knows it (`holdersOf(cause)`). `goingAt` then checks no sight. Probe: the document is limited to a project that cy is not in; both deletions are lifted, the later one first. cy's `expungeReasons` on the first reason succeeds and the reason is gone (`reason: null`); on the other, whose document was kept, cy is refused `nothing_there`. The litigation hold is also then asked of the whole store and not of the document.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket-signing/src/placing.ts:401 and :253 (kept in src/tables.ts:51 `asked_sha256`)
- Source: contract.ts expungeReasons ("removes it for good"); canon d5kpaf, 2tmbhk

By reading, not probed. After the reason for a home address left visible is expunged, a plain digest that covers it stays for good in `PLACED`, which is exported. `asked_sha256` is the unsalted SHA-256 of the whole of what was asked, `document.printed.reason` included. Every other field of the ask (place, case, edition, the words, the origin, what it answers) is public or known to members, so a short reason, such as one naming an address, can be confirmed by trying. `expungeReasons` removes only the `VISIBLE_REASON` row. The package seals fingerprints elsewhere for exactly this reason (src/order.ts `withoutCopy`: "the plain one would let what it holds be found by trying").
