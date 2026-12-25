# capture, reading 2, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/links.ts:483 (mayBeNamed: `if (!arrivalRows(state, target).some((one) => one.public)) return false;`)
- Source: contract.ts:2317-2320 (linkFrontier: between two held documents a link is also an edge of the record, `links_to`, written when both are in use, whichever came first; the only exceptions are a document that fewer members see and one whose address was cut back); canon xaka4d (the references of every document are held as edges between documents); canon x02zsb (a resolved link is an edge between two captures)

SERIOUS: a promised record is not made, for whole classes of documents. A page's link gets no `links_to` edge when its target came signed in (fetch), was brought by a member who stated its address, or came by a member's own signed-in browser, because such an arrival has `public = false`. linksOf still shows the target as held, so the page says it leads to the document while the record's edges and backlinks lack it, for good. Probed in workerd: an open page linking to /given.pdf (uploaded, address stated), /signed.pdf (fetched signed in) and /public.pdf. linksOf answered all three targets, and the page's bundle had one edge, to the public one. The comment's reason (`it came publicly, so that it can't be limited later`) doesn't hold: every arrival with an address is written `published` (filing.ts:750-753), and limitToProjects refused both other documents with `public_not_limited` in the same probe. The contract also foresees edges to documents that came signed in, since it says that an edge written before a cut stays.

## H2-2

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/tables.ts:515 and :517 (SPOOL and PIECE are cleared by a purge); packages/intake/capture/src/keep.ts:149 (putWhole answers held for state `pieces` or `assembling`, keeping no whole)
- Source: contract.ts:1369-1372 (WaitingFiles: `put` holds bytes under their digest; `A purge leaves them, as it leaves the inbox`); the task's third point, and its like; canon xvmk0h

SERIOUS: a file that waits in the inbox can still be lost by a whole purge. The mend exempted waiting_file and waiting_page, and the `file` ledger was exempt already, but the pieces a file may still be read from are not. If the same bytes were just brought by a member in parts (over 8 MiB) and the alarm has not yet made them one, waitingFiles.put finds the ledger row in state `pieces` and answers ok, without putting the bytes it was handed. The purge then clears spool and piece, the next run finds no pieces and marks the file `unsound`, and capture-clear removes the pieces' files, which nothing names any more. The inbox item stands and can be pulled, but its bytes are gone. Probed in workerd: upload of 8 MiB + 10 bytes finished, waitingFiles.put of the same bytes answered ok, purge {form: whole}, settle. The waiting_file row was still there and the file's state was `unsound`. The window is narrow (a purge before the file is made whole), but the loss is final. waitingFiles belongs to the other half; it is named here because it is a like of this change's third mend.

## H2-3

- Marked serious by the checker: yes (severity given: defect)
- File: packages/intake/capture/src/cut.ts:124-133 (receipts are named to cutReceiptAddress by document and `receipt_at` alone)
- Source: contract.ts:3336-3339 (cutPaidAddress: only an arrival that is not the member's, was not signed in and is not marked keeps the address whole, being public; `wholeElsewhere` says so); canon pv4be6 (another member's public capture of the same address keeps it)

SERIOUS, though rare: another member's public receipt has its address destroyed for good while the caller is told it stands whole. This follows from the change's first mend: two arrivals of one document in one millisecond now both land, with receipts of one instant. When one is the caller's paid arrival and the other is another member's public capture of the same address, the pair {document, receipt_at} names both receipts, and provenance cuts both. Probed in workerd: Ann's signed-in arrival and Bo's public one of https://records.example.gov/r?q=word-in in the same millisecond, then Ann cuts. The answer was `wholeElsewhere: true` and capture's own arrival row for Bo kept the long address, but Bo's receipt had addressCut true, with the hop's locator and `retrievedFrom` at the shorter address. It can't be told apart through provenance's present item (ReceiptCut names an arrival by document and instant only, where a page's part names its page's arrival by member and instant), so the coordinator must decide where it is mended: provenance's item, or receipts of distinct instants.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/filing.ts:542 and 552-553 (transport is taken only where `given.fetched` has one); packages/intake/capture/src/parts.ts:195 (`fetched: { unprotected: part.unprotected }`); read at packages/intake/capture/src/held.ts:173
- Source: contract.ts:1968-1975 (transportOf returns what was observed at each fetch of the document that has a receipt; none for what was not fetched); contract.ts:2010-2012 (fileOnItsOwn: it keeps the page's sight, its fetch and its letter); canon tkead5

By reading, not probed: transportOf answers an empty list, which the contract gives the meaning `not fetched`, for a page's part that was made a document of its own, though the system fetched it and it has a receipt (filesArrived says `fetched: true` of it). What was observed of that fetch is held, in the page's PART row (`fetched_by`: through, observed, made), but it is never copied to the new document's arrival nor read by transportOf. Once the page is expunged that row goes too, and nothing of how the remaining document was fetched is left here.

## H2-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/intake/capture/src/companion.ts:60-64 (withheld: a `links` row given up answers page_over_bound) with :157-159; packages/intake/capture/src/pages.ts:61 (text === null gives `unread`, code page_too_large)
- Source: contract.ts:2026-2029 (PageOverBound: the page names more parts, or carries more links, than a page is read for); canon e7qaa1 (what cannot be established about held bytes is undetermined with its reason)

By reading, not probed: two states that are not over a bound are told as one. A page in an encoding nothing here decodes, or whose bytes could not be read, and a page whose making was cut off three times (derive.ts:234-237 gives it up), answer linksOf and companionOf with `page_over_bound`; a page that can't be decoded also says `page_too_large` in its completeness, whatever its size. The member is told a reason that is not the page's. The contract has no code for either state, so this needs a word there or a statement in PageOverBound's comment.
