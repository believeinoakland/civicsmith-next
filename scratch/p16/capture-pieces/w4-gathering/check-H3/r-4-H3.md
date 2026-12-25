# capture, reading 4, part H3

As the checker returned it.

## H3-1

- Marked serious by the checker: yes (severity given: defect)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/cut.ts:158-167 (the `whose` given to cutRequests), with /home/user/wt/p10-capture/packages/intake/capture/src/requests.ts:404-419 (a run's row has no member)
- Source: contract.ts `cutPaidAddress` (3375-3390: destroyed 'in every place that kept that very address: ... the requests of it', 'for each other of that address ... that is the same member's', 'A request of an address so cut asks the source nothing more ... one that brought nothing in yet ends `withdrawn`') and `AddressKept.wholeElsewhere`; canon pv4be6

SERIOUS. A cut of a paid result's address doesn't reach a request that the member's own assistant run made of the same address. The filter takes a request only where `member` or `first_member` is the caller, where it is signed in, or where its document is one that was cut. A run's row has `asked_by` 'run' and neither member set, so a public one that brought nothing in passes all four tests.

Shown by two probes (check-H3/probe/a.cases.ts and b.cases.ts).

1. Ann's run asked for https://paid.example.org/results?q=secret-words. The source refused (503). Ann's own signed-in arrival of that address was then cut. The cut answered `wholeElsewhere: false`, yet `captureRequests` still answers the run's request with the whole address, search words included, and the row still holds it. By `maySee` it is also told to every member who may see the run.

2. The same request was waiting instead (browser full). Right after the cut, fetch and the log of looks held nothing of the words, and capture's request row did. Two hours later the alarm asked the source at the long address again. It wrote the words back into capture's `arrival` and `request`, fetch's `visit`, `attempt`, `reach` and `held_address`, and the log's `look`.

So the member is told that the longer address stands nowhere, while it does and spreads again. The run's member can be asked in the member's own call by `runMember(state, ctx, row.run)`, as `withdrawCaptureRequest` does. An arrival by a run is already cut as the member's (`by_actor`), so arrivals and requests answer differently on whose a capture is.

## H3-2

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/held.ts:523-524 (stillHeldAfter), against held.ts:463-468 (isItem)
- Source: contract.ts `heldCaptures` and `HeldCapture` ('who captured it, and for whom where that differs'); canon 1zj258

A member's list of captures still held leaves out captures that the same read says they made. The SQL takes a document for a member only where `received_by` is that member, or where `received_by` is empty and an arrival is theirs. `isItem` and the answer go by `broughtBy`, whose `by` is the receipt's capturer. The two differ for a page's part that another member filed on its own (`fileOnItsOwn` gives `receivedBy: page.received_by`).

Shown by a probe: Ann captured a page and Bo filed its picture on its own. `heldCaptures` for everyone lists the picture as by 'bo', on behalf of 'ann'. For member Ann it lists both. For member Bo it answers an empty list. So Bo is told that no capture of theirs is held, though the picture they filed waits for review. The comment above the SQL ('of a member's these are all that may be') is untrue. This is one fact, whose a capture is, worked out in two places.

## H3-3

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/derive.ts:369-379 (digestsOf), with derive.ts:69-71 (markDue returns for a document with no capture)
- Source: contract.ts `digestsOf` (2198-2217) and `NotDerivedYet` (2048-2049)

Of a source cited and not captured, `digestsOf` answers `not_derived_yet` for ever. Shown by a probe: `recordUncaptured`, the alarm settled, then `digestsOf` answers `not_derived_yet`. The code means 'The copy is not made yet: the document has only now come into use'. Nothing will ever be made here, since `markDue` marks nothing for a document without bytes. A caller that waits and asks again never ends. The contract states no answer for such a document.

## H3-4

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/acts.ts:224-225 (isPosted)
- Source: contract.ts `NotPosted` ('was not fetched from its publisher or an archive'); canon sp88mx

Found by reading, not probed. `corroborateCopy` refuses as `not_posted` a posted copy that came with a captured page and was made a document of its own, for example a scanned notice shown as a picture on the publisher's page. `isPosted` asks for an arrival with `came === 'fetched'`, and such a document's arrival is `with_page`. The system did fetch it from its publisher or an archive: filing.ts:330-331 writes `served_by` 'publisher' or 'archive' for it, and `heldAt` tells it as by 'publisher'. The member is thus told that a copy its publisher served was not fetched from its publisher, and can't record the match. Whether a source served a document already has a holder in `servingsOf` (sight.ts:88-91), which this doesn't ask.

## H3-5

- Marked serious by the checker: no (severity given: gap)
- File: /home/user/wt/p10-capture/packages/intake/capture/src/cut.ts:289-300 (cutWords)
- Source: canon pv4be6 ('A lead, a reason or a looker's words are such a place where they are the address and nothing more'); contract.ts `cutPaidAddress` ('in every place that kept that very address')

Found by reading, not probed. A reason that is the paid address and nothing more is cut only in `act` and `suggestion`. The reasons a member or the assistant gives with a place flagged (`CANDIDATE.reason`), with a removal (`REDACTION.removals`) and with a redacted copy (`COPY_TOLD.withheld`, which readers of the copy are told) keep the long address, though they stand in this package's own rows. `cutPaidAddress` still answers `wholeElsewhere: false`.
