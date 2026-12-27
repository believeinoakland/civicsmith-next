Paths: docs/engineering/slices/splits/contracts/. Written before account.md, owed/w10-docket-contracts.md and the earlier readings were opened (a grep for item names showed nine lines of the owed page by accident; nothing below comes from them).

V1 defect slice-docket-signing.ts:37 ("placed": "in one commit: the entry, that its filing says so, and what it answers"). The entry is committed by appendDocketEntry of slice/public-docket (slice-public-docket.ts:1020), in the published scope, which takes no transaction; signing and docket live in the meaning scope. p832q6: no transaction spans two scopes. The same file says at :220 that docket-placing "places the entry, and then does what follows", and entryMoved (slice-docket.ts:1205) throws if said before the public docket has it. So there are two commits, and the state between them (public, filing still owed or "placing", signer not kept) isn't stated.

V2 defect slice-docket-signing.ts:35-46. Only "a placing that may go on" is written before its file is put, and a refused one keeps nothing. But a court order with its copy never goes on, and carries its file within the call; so do receipts, response_withdrawn, withdrawals and deletions without file. Stopped after the file was put: a file in the public store that no row names, for ever ("none is ever put that no placing knows of" fails). Stopped after the public docket took the entry: no row says who signed, the filing stays owed, and docket-placing has nothing to finish. Refused, and dropCarried not accepted: nothing kept from which to ask "again until that is accepted". Breaks p5p0rd, 6vd4ys, 2dg6xp, and the flaw ng4vytzhb comes back.

V3 defect slice-docket-inbox.ts:259 docketDoor takes the subjects from subjectsOf of slice/docket. That is an op admitted to a member's session and the assistant alone (slice-docket.ts:978-991), and kernel/ops call judges the context's class at each call, so a caller with no credential is refused. No handle-taking read is offered, nor a whole context in DocketInboxStart. Either the door can't answer a stranger, or the inbox works out the names itself (one fact in two packages).

V4 gap slice-docket.ts:575-598 judgeOutline promises that "nothing sent becomes a document for a filing that is refused", and fileSubmission (inbox:320) that what can be judged without a document is judged first. FilingOutline has no day, reason, where, origin, inPlaceOf or homeDetails, and only three of the six kinds, though an owner, or anyone for an unclaimed item, may file as another kind. So must_be_listed, day_malformed, nothing_replaced, text_malformed of a reason, and anything of an outcome or order are found only after fileItem made the document; the item can't be discarded after (fileItem of intake/inbox).

V5 gap slice-docket.ts:549-566 fileFor's table claims all that may have changed is judged again, but lacks: the same item was filed meanwhile. Two members file one item at once, stated as from different names or kinds: FiledAlready doesn't hold (same kind and from only), so one item becomes two filings, for a claim perhaps two owed entries; filingOfItem was asked before foreseeFiling waited. Neither is a claim set aside by an owner meanwhile (setClaimAside) judged. fileSubmission says nothing of either.

V6 gap slice-docket-inbox.ts:360-365 "sent_before" sets a claim aside for good where "the same was sent and filed before", with no exception where the first was withdrawn, or came from another person. FiledAlready excepts just that. So one person's withdrawal ends another's response, or a response sent again is never owed. Breaks 8p0q9n and the reason of 37xj01.

V7 defect slice-docket.ts:1289 expungeFromDocket: an unsettled filing "can then only be stated anew, taken back or ... declined as expunged". declineFiling (:920) refuses that for a response whose sender withdrew it, and mayPublish lets the entry that it was withdrawn go, held by not_withdrawn alone. The two contradict each other for a response withdrawn and expunged. 39yen6.

V8 gap slice-docket-signing.ts:381 response_withdrawn "holds nothing by which the sender ... could be known". The entry is placed only for the subject or a holder; in a case that names one subject and has no grant, the entry itself says it was theirs. Neither EntryTold nor ResponseTold ("without their name") says so. 39yen6, qvby4n.

V9 gap slice-docket.ts, rule "whether its sender withdrew a response", and inbox head. Senders are told that they may take a response back (withdrawal_is_told), but sendToDocket gives no secret, and withdrawnOf's "waits" knows only an answer by a secret. A take-back sent as another item or a knock waits in the inbox and holds nothing: the response can be placed meanwhile, senderUntold or not. jp8djv. Nothing tells a sender how to take it back either.

V10 gap slice-docket-signing.ts:777, 755-770 "The same signed entry sent again is answered as it stands", but Placed has no "stopped". A placing stopped for a passing bar or key, with nothing placed since, is prepared the same day to the same text (prepareEntry says so), and an ed25519 signature over it is the same bytes: signing again as asked can't be told from sending again, and what is answered isn't said.

V11 standard slice-docket-inbox.ts:5 "who claimed what ... are kept here". The claim, case and edition of what is sent lie with the item (sendToDocket, receiveItem's about); DOCKET_INBOX_PACKAGE declares only claims set aside and suggestions. Kept here too it would be record state from a stranger (y34vs4) and a table without export class (j69h1r).

V12 gap slice-docket-inbox.ts:314, 360. An item whose file stayed behind when a copy was put back can't be filed (submission_standing). For one that claims standing the only end is setClaimAside, none of whose three reasons is true of it, so its To-do stands for ever or the record says something false.

V13 gap slice-docket-inbox.ts:28-32 "any member, who then records who gave it and that they withdrew it": recordGiver admits only the member who brought the arrival in, who is the one that first called fileItem. Where member A was refused or stopped after the document was made and B files it, B can't. Until A does, the withdrawal isn't known and the response may be listed.

V14 gap slice-docket.ts:1224 StopsPlacing doesn't say what a throw does, as FilingExpunged does; words could be left in a placing under way while the filing's are gone. 2tmbhk.

After the earlier readings (docket-1-H1.md to docket-signing-3-H2.md):

V15 gap slice-docket-inbox.ts:314 with :326. An unclaimed item refused as filed_already is marked recorded, though not filed. SubmissionStanding ("filed, set aside, discarded or expunged already") is untrue of it, and the head's table of what becomes of an item, one state each, has no such state. (docket-1-H1, H1-2)

V16 gap slice-docket-inbox.ts:499-512. In a copy put back the inbox's items are locked, or absent in a reduced one, while claims set aside travel in both kinds. Nothing promises that the reason of a claim can be expunged without its inbox item, and NothingThere ("or the call may not see it") lets nothing_there be answered again while the words are held. 9vk4q9. (docket-2-H2, H2-2)

V17 gap slice-docket.ts:1218 StopsPlacing and slice-docket-signing.ts:1262 expungeReasons take away the words, and say nothing of a plain digest over them, kept with a placing that stopped or to know the same signed entry again, by which a short name or reason is found by trying. Found twice in the code thrown out; the words let it in again. d5kpaf, 2tmbhk. (docket-signing-2-H2 H2-5, docket-signing-3-H2 H2-5)

From the account and the page:

A1 gap slice-docket-signing.ts:1300 (signingExpungedUnderHold) with owed/w10-docket-contracts.md "Owed by others" (publishedRemovedUnderHold): signing gives up telling of deletions under a hold, for a feed that says neither what the hold was asked of nor which member acted; the page says "the root can fill it from the project, so it blocks nothing". A hold on a document or an action isn't found by the project, so who placed it isn't told. 5qbxm3. No notice stands for it.
Not faults: decisions 1-10 otherwise; the page's note that a sender has no secret confirms V9 and its one line on the placing's row leaves V2; its order "filingOfItem first" leaves V5.
