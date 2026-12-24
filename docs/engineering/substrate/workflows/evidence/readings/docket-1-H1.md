# docket, reading 1, part H1

As the checker returned it.

## H1-1

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket/src/filing.ts:317-322 (isFrom), used at 383-391 (filedAlready)
- Source: contract.ts FiledAlready (line 589); canon 8p0q9n (every response the subject sends, and those of who was granted standing, is listed); ta9082

After a filing's words are expunged, another person's response on the same document is refused as `filed_already`, though nobody has filed theirs. When the earlier filing's `states` are null, `its` is null and isFrom answers true for anyone of the same `who` (subject, holder or other), whatever their name. filedAlready skips only a filing that was taken back or declined as `withdrawn`, not one declined as `expunged`, nor one already placed or received. Example: one joint letter comes from office A and office B, both named in the case (or from two holders). A's filing is expunged by `expungeFromDocket` and an owner then declines it as `expunged`, as the contract provides. Filing the same letter as B's is now refused as `filed_already`, naming A's filing. That filing is settled, so it can be neither taken back nor restated, and B's owed response can never be filed on that edition. The contract says `FiledAlready` is for the same document `as the same kind and from the same`; nothing in it says that an expunged name matches everybody. By reading; not run.

## H1-2

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket/src/entering.ts:172-173
- Source: contract.ts fileToDocket, SubmissionStanding (line 401), FiledAlready; canon zefg95 (nothing leaves the inbox except by a member who pulls or discards it, recorded with when and by whom); 9e8382

A refused call takes something out of the inbox, and the contract doesn't say so. When fileToDocket refuses an item that claims no standing as `filed_already`, the code still calls itemRecorded, so the item becomes `handled` with no filing, no reason and no mark of the act here. The next call on it answers `submission_standing`, whose contract meaning (`filed, set aside, discarded or expunged already`) is untrue of it. So a member who states the wrong name loses the second sender's item: two neighbours send the same words by the web, the member files the second under the first one's name, and is refused. When they correct the name they get `submission_standing`. The same happens to a different neighbour's letter wrongly refused by H1-1. The contract of fileToDocket says an item is marked as recorded after it is filed, and never that a refusal does it. The response can afterwards be filed only from its document, as `found: member`, with `item` null, so its contact is no longer reachable from the filing.

## H1-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/filing.ts:294 (statedJudged calls partyRefused on every restating)
- Source: canon ta9082 (a grant is permanent for what the holder has already submitted); 8p0q9n; contract.ts HomeDetails `own_unasked` (a member restates the filing with their answer), restateFiling

A response already filed as the subject's or a holder's can't be restated by any member once a court order withholds the name in the edition, or withholds the docket entry that gave the holder standing (standingGiven, record.ts, leaves out grants under an order). The same holds once the edition is deleted. The restating is refused as `not_named_in_case` or `no_standing` though `from` hasn't changed. So the sender's answer about their address (`own_unasked` to `own_agreed`), a missing origin or a corrected day can't be entered; `sender_not_asked` or `origin_missing` then bars it whole for good, though the docket still owes it. Only a link (`inPlaceOf`) already stated is exempt from being judged again (isLinked); who it is from isn't. The contract says neither that a filing already made loses its standing so, nor what a member then does.

## H1-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/filing.ts:349-392 (filingsOn, filedAlready); refusals at src/entering.ts:87-88, src/acts.ts restateFilingRun, src/suggest.ts suggestResponseRun and takeUpResponseRun
- Source: contract.ts rule `who sees a filing` (a filing on a document the call may not see answers as one that does not exist; the document is the one in force); canon yw3b6b

`filed_already` can name a filing that the caller may not see. filingsOn applies no sight and also finds filings that rested on the document before a redacted copy took its place. Example: a limited order or outcome document D is filed; its copy R is approved `as_original`, so R is limited too, and is put in D's place; D is then opened to the team by `openToTeam`, which opens D alone. A member outside the project now sees D and not R. `readFiling` answers `filing_unknown` for that filing, but filing D (or suggesting it) answers `filed_already` with its id. The comment in the code (`Whoever may see the document may be told of it`) takes sight of the first document for sight of the one in force. By reading; not run.

## H1-5

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/filing.ts:349-365 (filingsOn, arrivalsTaken), read by src/arrival.ts:60-64
- Source: contract.ts rule `how a response came` (line 23)

The arrivals taken by other filings are looked for only among filings on the same document, but an arrival may be that of the archive or page the document was cut from (`ArrivalShown.of`), and so be shared by several documents. The rule promises the only arrival `that no other filing on that edition, but one taken back, came by`. Example: an archive holding two letters is given twice after the day stated. The first letter is filed by its first arrival, which the member names. Filing the second letter then finds nothing taken and answers `arrival_unclear`, where the rule leaves exactly one arrival. The member is asked a question that the contract says isn't asked. Either the code or the rule has to change.

## H1-6

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/gone.ts:64-71 (held.gone loop)
- Source: contract.ts startDocket, Consumer (line 247)

startDocket promises that the consumer `docket-expunged` `takes a bounded batch a firing`. Newly expunged documents are taken 20 at a time, but everything that a litigation hold stopped earlier is kept in one list of no stated size, and all of it is tried again in a single firing each day, each with its own hold check and transaction. Under a long hold that list only grows, and with it that firing.
