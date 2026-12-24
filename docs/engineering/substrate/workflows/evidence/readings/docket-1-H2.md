# docket, reading 1, part H2

As the checker returned it.

## H2-1

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket/src/record.ts:149-167 (cameBy), used at src/publish.ts:348 (fileOf) and src/filing.ts:264 (mayStandFor)
- Source: contract.ts:1194-1196 (`file`: 'whether it was fetched signed in, or that can't be told, so that it may hold a key to that session; and whether someone supplied it'); contract.ts:1221 ('never says that something may where any question under it could not be answered'); contract.ts:950 (CopyNotFitting); canon ycvscw

mayPublish answers `signedIn: false` for a file that was fetched signed in, once the document it was made from has been expunged. For an arrival `redacted`, `unpacked` or `with_page` that names its original, cameBy ignores the arrival's own `signedIn` (null, meaning it can't be told) and asks cameBy(from). `arrivalsOf` gives no arrivals for a document no longer held, so `[].some()` answers `signedIn: false, supplied: false`.

Probed in workerd. The same bytes were given by hand (giver recorded as `no_one`) and also saved from a member's own browser. An outcome was filed on a redacted copy of them. mayPublish said `may: true, file.signedIn: true`. After `expungeDocument` of the original it still said `may: true`, but `file.signedIn: false`. The copy's only arrival was `came: redacted, signedIn: null` throughout. So the owner who signs is never told that the file may hold a key to a session.

By reading, not probed:
- `supplied` is lost the same way for a copy made here, for a file cut from an archive and for a part of a page.
- A response that was cut from an expunged container is exposed too, since `restsOf` is not asked of a response.
- In mayStandFor, a statement cut from an expunged container is refused a key-only redacted copy, though the contract allows one where 'that can't be told'.

## H2-2

- Marked serious by the checker: no (severity given: defect)
- File: packages/slice/docket/src/acts.ts:64-68 (linkKept), with src/filing.ts:297-301 and 313-314 (statedJudged, isLinked)
- Source: contract.ts:489-490 ('A call that may not see that filing is answered null, and restating it so keeps the link'); contract.ts:16-18 (rule: who sees a filing); canon yw3b6b

Restating a response can be refused because of a hidden link that the caller was never told of. A caller who may not see the filing this one stands in place of is told `inPlaceOf: null`. When they send null back, linkKept puts the hidden id in again. If they also correct whom the response is from (its name, or subject/holder/other), isLinked is false because isFrom compares the names. statedJudged then looks the linked filing up under their sight, finds nothing and refuses `nothing_replaced`.

Probed in workerd. dee read a filing with `inPlaceOf: null`, corrected the sender's name and sent `inPlaceOf: null`. The answer was `nothing_replaced`.

The refusal tells her that a filing she may not see exists. It also stops her making the correction at all, since nothing she can state gets past it. The same follows, by reading, for every caller once the linked filing's document has been purged, because the filing is then gone for everybody.

## H2-3

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/gone.ts:55-58 (takeSuggested) and 85-91 (run)
- Source: contract.ts:247-250 ('one that a litigation hold stops it tries again'); canon 5qbxm3, 2tmbhk

Suggestions that a litigation hold stopped may never be tried again. Every call of takeSuggested rewrites HELD_BACK with `again = now + 1 day` for all the documents still held back, including when it handled a different document that no hold touched. `run` tries the held-back ones only when `held.again <= now`. So each document expunged anywhere in the team puts the retry off by another day. While documents are expunged more often than once a day the retry never comes due, even after the hold is released, and the suggestions' words stay held. Found by reading; not probed.

## H2-4

- Marked serious by the checker: no (severity given: gap)
- File: packages/slice/docket/src/suggest.ts:145-147 (openSuggestedResponsesRun)
- Source: contract.ts:1066-1075 ('Takes what kernel/work asks of such a read'); kernel/work OpenProposalsAsked ('the proposal to read after (null for the start)')

Paging through the open suggestions starts over when the suggestion named in `after` has been expunged. Its place is looked up in SUGGESTED, and expunging removes that row (`expungeFromDocket`, or the `docket-expunged` consumer when the document goes). `last` is then undefined and the read begins at 0, so the caller is given the first page again as the next one. The answer is a bare list, so nothing tells the caller. Found by reading; not probed.
