# The docket's second check, 24 December 2026

Two fresh checkers, each half of the contract. H1-1 to H1-4 and H2-1 to H2-5 stand in the point on a sender's withdrawal, added after the session's build. This branch is evidence and is never merged.

## H1-1, serious
packages/intake/sources/src/attribution.ts:283-292 (withdrawnOf), used by packages/slice/docket/src/filing.ts:340-348 (isWithdrawn)

One person's withdrawal ends the duty to list another person's response, where both sent the same bytes (a form letter, a co-signed letter, the subject and its lawyer). withdrawnOf is given the item the filing came from, but uses it only for the instant `from`. It then judges the giver of every arrival of the document and answers `stands` if any of them withdrew. Probed in workerd: a neighbor (item 1) and the Port Board as subject (item 2) each sent 'We disagree.'. The neighbor's giver was stated and their withdrawal recorded. The subject's filing, whose bars were [], then had bars ["sender_withdrew"], its owner's item said `response_withdrawn` ('A response was taken back by whoever sent it, and is not to be listed'), and declineFiling with because `withdrawn` was accepted for it. So the owners are told something false, the subject's response can't be listed, and the record keeps that the subject withdrew it. The arrival that the item made is known (ITEM.arrival), so the giver of that arrival could be asked of alone.

Breaks: canon 8p0q9n, ta9082; contract.ts PlacingBar and DeclinedFor ('a response whose sender withdrew it', 'its sender withdrew it')

## H1-2, serious
packages/intake/sources/src/attribution.ts:283-291 (`from` = 0 for no item, `sent` null for an upload); packages/slice/docket/src/filing.ts:340-348; promise at packages/slice/docket/contract.ts:955-959

A response that a member brings in (by mail or email, filed by `{ document }`, `takeUpResponse` or `fileFor`) is never owed again after its sender once withdrew, even when it is a new and different document that came later. For an arrival with no inbox item `since` is 0, so every withdrawal of everything, of a name or of the pseudonym that the source ever made counts against it, one about another matter years before included. Probed: response A was uploaded, its giver stated, and a withdrawal of everything recorded. A day later a different document B was uploaded from the same source and filed as the subject's response, received 2026-12-23. At once it had bars ["sender_withdrew"] and its item said `response_withdrawn`. The owners are told that a response nobody withdrew was taken back. They can only decline it, unless a consent to be named is recorded. declineFiling's contract promises the opposite: 'what the same person sends again is filed, and owed, like any other'. The filing itself states the day it came (`received`), which nothing compares with the withdrawal.

Breaks: canon 8p0q9n; contract.ts declineFiling; the task's point (2) ('the same person may send a response again, which is owed like any other')

## H1-3, serious
packages/intake/sources/src/attribution.ts:281 (`arrivals.some(({ gave }) => gave === "no_one")) return accept("none")`); packages/slice/docket/src/filing.ts:340-348

The hold on a withdrawn response vanishes when the same bytes also reach the record from an arrival no person gave, for example when a member captures the sender's own web page. Probed: the subject's response was filed from the inbox and its withdrawal recorded, giving bars ["sender_withdrew"]. After the same text was captured at an address, bars were [], the item said `response_owed` again, declineFiling as `withdrawn` was refused `must_be_listed`, and prepareEntry succeeded. The owner is told to publish, under the sender's name, a response the sender took back, and can no longer close it as withdrawn. withdrawnOf's contract states the rule for documents that name no source, but the docket's entry does name the sender. The docket's contract promises, without this exception, that a response whose withdrawal a member recorded is barred, its receipt too.

Breaks: contract.ts PlacingBar and DeclinedFor; canon jp8djv, 877fx6; the task's point (2) ('The docket holds such a response')

## H1-4, defect
packages/intake/sources/src/attribution.ts:285-288 (`last` keeps each source's latest sending); packages/slice/docket/src/filing.ts:340-348 and 586-600; packages/slice/docket/src/entering.ts:282

A withdrawn filing that waits to be closed becomes owed again, beside the new one, once a member states who gave the second sending. Probed: the first filing was withdrawn (bars ["sender_withdrew"]), the same bytes were sent again and filed, and then the same source was recorded for the second arrival. The first filing's bars became [], both were `response_owed`, and declineFiling of the first as `withdrawn` was refused `must_be_listed`. The withdrawn first sending can then only be listed too, so that one response is public twice, or be taken back 'as filed wrongly', which is untrue. The record can no longer say that it was withdrawn. The cause is that the latest sending of a source is taken for every filing on the document, whichever item it came from.

Breaks: contract.ts FiledAlready ('nor does one that waits to be closed so') and declineFiling ('the record then keeps that it came and was withdrawn'); canon 8p0q9n

## H1-5, gap
packages/slice/docket/src/filing.ts:586-600 (filedAlready, `one.document === document`)

By reading, not probed: once a redacted copy has taken the place of a filing's document (`restateFiling` with `copy`), the original can be filed again on the same edition, as the same kind and from the same, though nobody took the first filing back. The query finds the filing through its older acts, then the filter drops it because the document in force is now the copy. For a statement of the subject's fetched signed in, or a disclosure, the docket then owes the same thing twice. FiledAlready promises a refusal for a document 'filed on that edition already ... by a filing nobody has taken back', and makes no exception for one whose document a copy replaced.

Breaks: contract.ts FiledAlready; canon 8p0q9n

## H1-6, standard
packages/slice/docket/contract.ts:671 (fileToDocket's refusals); packages/slice/docket/src/entering.ts:93-103 and 142-147

fileToDocket lists `FilesUnavailable`, but nothing can answer it. `fileItem`'s FileItemCode has no such code, NOT_MADE maps none, and no other path of fileSent or fileHere returns it. Within the inbox the code arises only as a file is first put, in sendToDocket's path. A caller is told of a refusal that never comes, and must handle it.

Breaks: canon xh1y8s, 19f91f

## H2-1, serious
packages/slice/docket/src/filing.ts:340 (isWithdrawn); packages/intake/sources/src/attribution.ts:283-292

One sender's withdrawal ends another person's response. withdrawnOf answers for ANY giver of the document's bytes, and isWithdrawn takes that as "its sender withdrew it". Probe: a neighbour (`other`) and the subject each sent the same joint letter by sendToDocket, so there were two items and two filings. The neighbour's giver was stated and their withdrawal of everything was recorded. The subject's own filing then has bars ["sender_withdrew"], its item says `response_withdrawn` ("A response was taken back by whoever sent it, and is not to be listed") and offers declineFiling alone. declineFiling with `withdrawn` was accepted on it. The subject never withdrew: the owner is told something false, and an owed response of the subject's leaves the duty to list. The item the filing came from is passed in, but it only moves the time limit. It never limits the question to the giver of that arrival.

Breaks: canon:8p0q9n; contract.ts PlacingBar ("a response whose sender withdrew it"), DeclinedFor `withdrawn`, declineFiling

## H2-2, serious
packages/intake/sources/src/attribution.ts:284-292 (`since` falls to 0 where `sent` is null) with packages/slice/docket/src/filing.ts:340 and packages/slice/docket/src/items.ts:244

A new response from the same person that a member brings in (a letter or an email) is held as withdrawn. Probe: the subject's response was filed, withdrawn ("everything") and closed. Three days later they mailed a DIFFERENT letter. A member brought it in, stated the same source as its giver, as recordGiver asks, and filed it. The new filing has bars ["sender_withdrew"]. The owners' item says `response_withdrawn` and offers only declineFiling. So the owner is told the sender took back a letter they had just sent. It can't be listed unless a new consent to be named is recorded, and the offered act ends the duty to list it. withdrawnOf's own comment accepts this for material a member brought, but the docket uses the answer as a fact about this response, and its contract promises the opposite.

Breaks: contract.ts declineFiling: "what the same person sends again is filed, and owed, like any other"; the task's point (2); canon:8p0q9n

## H2-3, defect
packages/intake/sources/src/attribution.ts:281-292; packages/slice/docket/src/entering.ts:282 (mayDecline)

Once a withdrawn response's document is expunged, the withdrawal is forgotten. withdrawnOf accepts a document that is gone, but originOf gets no arrivals for one no longer held (`arrivalsOf`: "none for a document that is not held"), and what is `remembered` is used only for a document reached through another. So it answers `none`. Probe: a withdrawal was recorded (bars ["sender_withdrew"], item `response_withdrawn`), then the document was expunged as confidential at the sender's request. The bars became ["document_gone"], the owners' item turned back to `response_owed` ("A response waits to be listed"), and declineFiling `withdrawn` was refused `must_be_listed`. The owner is told to list what was withdrawn and is gone, and the promised act doesn't work. The only ways out are taking it back as filed wrongly, or expunging the filing's words first. Somebody who takes back a response and asks for its removal is a likely case.

Breaks: intake/sources contract.ts withdrawnOf ("or refuses a document the call may not see, nor could as it last was"; "whether a giver of the document has withdrawn"); docket contract.ts Owed ("a response its sender withdrew is one until an owner closes it so"), declineFiling

## H2-4, defect
packages/intake/sources/src/attribution.ts:285-289; packages/slice/docket/src/filing.ts:340 and :585-599

A withdrawn filing still open stops being withdrawn when a later sending of the same bytes gets its giver stated. withdrawnOf takes each source's LATEST sending of the document, so asking about the first item is answered by the second. Probe: a response was filed and withdrawn, and the same words were sent again and filed (the second is owed, the first is barred, as promised). A member then stated the same source as giver of the second arrival. Both filings now have no bars, the owner has two `response_owed` items, and declineFiling `withdrawn` on the first is refused `must_be_listed`. The withdrawn one is owed and can be listed, dated on its first day, beside the second, so the same response may stand twice in public. It can no longer be closed as withdrawn.

Breaks: contract.ts Owed `filing` ("a response its sender withdrew is one until an owner closes it so"), DeclinedFor; withdrawnOf ("the inbox item it is asked of as the document was filed from it")

## H2-5, defect
packages/intake/sources/src/attribution.ts:282; packages/slice/docket/src/filing.ts:346

A recorded withdrawal has no effect on a response whose bytes also reached the record from no person, for example where the team fetched the same letter from the subject's own site, before or after. withdrawnOf answers `none` as soon as one arrival is `no_one`. So the bar `sender_withdrew` is absent, the item says `response_owed`, prepareEntry lets it be listed as a response the subject sent, and closing it as `withdrawn` is refused `must_be_listed`. That rule fits naming a source. Whether the sender took back what they sent to the docket is another question, and it is the one the docket's contract promises to answer. (By reading; told.cases.ts, last lines of the new case, shows `stands` becoming `none` after such a fetch.)

Breaks: contract.ts PlacingBar ("a response whose sender withdrew it, once a member has recorded that"), DeclinedFor `withdrawn`; the task: "the withdrawal ends the duty to list"

## H2-6, serious
packages/slice/publication/src/judge.ts:411-419; packages/slice/docket/src/prepare.ts (made: `isShown`, and foreseeEntry before it)

A court order that goes WITHOUT its copy is refused where another order withholds that order's document, though the docket promises the opposite. prepare.ts exempts such an entry from its own isUnderOrder check, but foreseeEntry and clearEntry then refuse it, because judgeEntry checks the fingerprint stated even when nothing is carried. Probe: order one was entered without its copy (sealed fingerprint F). Order two sealed `material` F. A second entry of order one, for more parts and with `carries: false`, was refused `material_under_order`. An order whose parts are divided between entries (`EntryTooLong`), or that must be entered on another case's docket too, then can't be complied with, and an owner has no other form to give it. The refusal was there before the branch, but the branch rewrote these lines and made the promise.

Breaks: contract.ts prepareEntry ("refused as `MaterialUnderOrder`, but for an order that goes without its copy"); publication contract.ts MaterialUnderOrder ("a document or observation the edition names, or a file the act would carry"); canon:0dzqr5

## H2-7, defect
packages/slice/docket/src/items.ts:297-341 (`stopped`)

A signed response whose sender's withdrawal is recorded while its file is still being carried stops with `filing_barred`. Its signer and the owners then get the item `sign_again` ("This entry was not published. Prepare it again and sign it.") with placeEntry as its option, beside `response_withdrawn`, which says it is not to be listed and offers declineFiling alone. The first tells them to do what is refused and must not be done, and it stays until the filing is declined. `stopped` looks only at isSettled and the later acts, never at isWithdrawn. (By reading.)

Breaks: contract.ts DOCKET_ITEMS ("For a response that its sender withdrew it says so, and offers `declineFiling` alone"), PlacingStoppedCode
