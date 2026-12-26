# `flb2-docket`: a text that is sold, within other files and on a docket

A case, and a docket, carried a file whole though nobody could tell what stood in it: an e-mail, a PDF with files embedded in it, a scan.

## Met

- `slice/case-checks`: `nnp66pceb`, its last report. A file whose words aren't all read, or that has others in it which intake doesn't open, waits for the word of a member who opened it (`sold_text_check`), whatever finding rests on it, but only where the team holds or held a standard not known to be free.
- `slice/renditions`: it keeps that word (`saySoldText`, `soldTextSaid`), on the document and not on one case.
- `substrate/norms`: `whole` of `TextIn` tells a whole copy of a standard from a part of it.
- `slice/docket`: `nteejx6fw`, `nsf5fd8xc`. What a filing's document, or an owner's own, holds of a standard that is sold bars it by its kind (`holds_whole_standard`, `holds_unfree_text`, `standard_not_looked_for`), as it is shown, owed, prepared, signed and at each part of a placing, by the judgment of a case (`registerSoldTexts`, which `slice/case-checks` fills).
- `slice/docket-signing`: `ng7ntepf8`. A receipt is fitting for a response or a statement with a whole copy in it, and not where nobody has looked; `slice/docket` says which (`receiptFits`).
- `slice/docket-inbox`: `nvdsjyjxf`. Senders are told so before they send (`sold_standard`).

## Decided

- `slice/case-checks`: a file whose words were not read, or only in part, counts as one that can't be told, a scan and a photo among them, as one with files in it does. A picture's words count as unread though a machine read them, since `substrate/norms` isn't given them. *Tradeoff:* a team that holds or held a sold standard looks once at each scan and photo that is sent out, and again once another is declared.
- `slice/case-checks`: a document that a norm which is free names whole isn't asked of for its words, since somebody has said what they are; for files in it, it is.
- `slice/case-checks`: a member's word on an archive answers for every file in it, since they vouch for all that is in it; the file's own word goes before it. A case names the files.
- `slice/case-checks`: the archive that would travel beside a document stays behind while a file in it can't be told and has no word, as it did where something of it couldn't be told, and nothing is wanted for it: the document goes without it.
- `slice/case-checks`: a word `quoted` or `whole` holds a document back in a case, and what the team adds to a docket, whether or not the file's own words are all read: a member found there what Civicsmith didn't, which misses a short quotation. Of a file that is read whole it stands whatever standard is declared later, until the member's next word; that nothing was found there doesn't. An outsider's response with a quotation still goes as it was sent.
- `slice/case-checks`: a word given at the very instant at which a standard is declared doesn't hold.
- `slice/case-checks`: a standard that was purged since counts from its declaring on, by the feed of what was done to norms. The feed doesn't tell the kind of one that is gone, so any norm purged is taken for one: a member may be asked to look once more than they need.
- `slice/case-checks`: of the links that lead nowhere only one to a file within that can't be found or read counts. A dead place in the document, or a link to another file, is no file in it. Rich media in a PDF is.
- `slice/case-checks`: an XML file waits for a member's word, since an office document may be written as one with its objects within, and no reader tells of those. *Tradeoff:* each other XML file is looked at too.
- `slice/renditions`: who gave the word, and when, is told to every member who may see the document. The act names the digest of the file that was opened, and is refused (`file_replaced`) where the document has another by then.
- `slice/docket`: the slot has one step and not two, since nothing has to be waited for: the files of an archive are read as it is held (`filesInArchive`), what stands behind a document and the members' words too. A first step in the call's own name would have been refused in the scheduler's, in which a signed placing goes on, and every such placing would have stopped. *Tradeoff:* the texts are read again at each judging, each part of a placing among them.
- `slice/docket`: a statement of the subject's goes by the rule for a response, a session's reading of `86xy7f`.
- `slice/docket`: that nobody has looked isn't said beside a file that is out of use or of which no copy can go: nobody could open the one, and the other needs another file anyhow. A whole copy that is known is said all the same, so that its receipt can go.
- `slice/docket`: a receipt that is called for by a private person's name or a home's details needs no look at the file. *Tradeoff:* its reason may leave out a standard that nobody saw.
- `slice/docket`: of an entry that a copy put back doesn't tell of, a receipt fits every response and statement of that sender, day and edition: one said to name nobody and to give no home as far as is held (`as_far_as_held`), since whether a standard stood in it then isn't kept. *Tradeoff:* where two of the same sender came on one day the owner is told that either may be listed.
- `slice/docket-signing`: a receipt refused where nobody has looked keeps the code `receipt_not_fitting`, with the bar as its fact.
- `substrate/norms`: "nearly all" of a text is nine tenths of the runs kept of it. In trials with drawn words, texts of 200 to 20,000 letters set in pages with numbers and running heads, a cover before them, kept 93 in a hundred or more; with a fifth cut away 85 at most. One with a tenth cut away may count as whole.
- `substrate/norms`: a standard whose text lies in several documents is whole in a file only where each of them is.

## Found beneath, and told

- `found/formats-pdf` `readPdf` (flaw, `n5ebpyxhx`): it doesn't tell a file that a PDF names by `/AF` alone, or that a `/GoToR` action embeds, or a ZIP joined to its end. Such a PDF goes with nobody asked until the reader tells it. Then it waits, with no change here but for the joined ZIP.
- `found/formats` `ActivePart` (flaw, `n7rk0wb7r`): it doesn't tell a file that a web page holds in a `data:` address, or an object in an office document written as XML. Such a page goes with nobody asked until it is told; asking for every web page would put a look at each on the members.

## Must act

- `substrate/norms` * -> none: `whole` of `TextIn` is new, and `slice/case-checks` alone reads it, in step here; the comments of `declareNorm`, `inForceAt` and `versionInForce` name the item that says the rest.
- `slice/renditions` * -> none: the word, its type and its two acts are new; what is exported and what goes with a document names it.
- `slice/case-checks` `Wanted`, `CaseWant`, `CHECKED`, `MovedCause`, `CaseNotice` -> none: the want `sold_text_check`, which `edge/words` words here; `slice/case-preparation` passes wants on as they are.
- `slice/case-checks` `heldToPassages` -> none: it is gone, and nobody used it.
- `slice/case-evidence` `materialBehind` -> none: its comment names who asks it now, `slice/case-checks` for `slice/docket` (`n81szma51`).
- `slice/case-checks` `CaseChecksStart`, `startCaseChecks` -> none: it takes the handles of `slice/docket` and `intake/gathering`, which `app/plane` gives here.
- `slice/docket` * -> none: three bars, `receiptFits` and the slot are new; `slice/docket-signing`, `slice/case-checks` and `edge/words` are in step here, and whoever else shows bars passes them on.
- `slice/docket-signing` `ReceiptNotFitting` -> none: one more thing a receipt is for, worded in `edge/words` here.
- `slice/docket-inbox` `SenderTold` -> none: one more thing senders are told, worded in `edge/words` here.
- `slice/public-docket` `EntryBody` -> none: a comment says one more reason for a receipt; the format is as it was.
