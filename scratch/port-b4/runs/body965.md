Once a standard that is sold is published whole, it can't be taken back. A case and its docket carried a file whole though nobody could tell what stood in it: an e-mail, a PDF with files in it, a scan. And nothing asked at all of what is put on a docket.

## What it does

- **A case.** Where the team holds or held a standard not known to be free, a file whose words aren't all read, or that has others in it which intake doesn't open, waits until a member has opened it and said what is in it (`sold_text_check`). The word is kept in `slice/renditions` by the bytes of the file, and serves every document, case and docket that has it.
- **A docket.** What the document holds bars a filing by its kind. A whole copy bars a response or a statement (`holds_whole_standard`), which is listed as received, without its text; a quotation there goes as sent. An outcome, a disclosure or an owner's own document is barred where a case would hold it to its passages (`holds_unfree_text`). A file nobody has looked at waits (`standard_not_looked_for`). It is asked as a filing is shown, owed, prepared and signed, and at each part of a placing, by the judgment that `slice/case-checks` makes of a case (`registerSoldTexts`).
- **Chapters.** What goes out is judged beside what is public already, by who published it:
  - *One sending* of an outsider's, a filing's file with every file in it: a whole copy holds it back, and a quotation goes, however exact.
  - *Several sendings* of one sender (one name, whichever part they are said to have) on one docket: nothing is held back by itself. A member is asked once to look at them together (`lookWith` of `FilingShown`), where the new one adds text that isn't public there and brings the sum to nearly all, or where that can't be told. Their word is of these files together, and never sticks to one of them.
  - *The team*: the documents of one case, over all its editions and its docket, are one publication. What brings a standard to half there, or adds to half, is held to its passages. Two cases are two publications.
  - *A public file that can't be told* counts as one of which nobody knows how much of a standard it has, whatever word it was given with others and though it was published before any standard was declared, until a member says of that file alone that nothing is in it. Until then a sender's next filing that adds a line is looked at with it, and the team's next document that adds a line waits for a look at it.
  - *A public file expunged from the record since* can't be told, and nobody can open it: what the team adds to such a text is held to its passages, and a sender's look is of the others.
- **What a member is told of the look** (`lookTold` of `FilingShown`): that a word given before doesn't answer, since the files are others now or another standard was declared; that one of the files is out of their sight, not which, so that somebody who sees them all has to answer; and that one can't be opened by anybody. The bar and the case's notice say, to everyone alike, that a published file may be the reason, and how that is lifted.
- **Free text.** What a free norm the team holds has too, as a law that a standard repeats, counts for nothing on either side.
- **The receipt and the sender.** `receiptFits` of `slice/docket` says for what a receipt is fitting, and `slice/docket-signing` goes by it. Senders are told before they send (`sold_standard`).
- `substrate/norms` tells a whole copy from a part (`whole` of `TextIn`).

The canon: `86xy7f` (item 937), `z2ae71`, `rjqgja`.

## What is told of a file within a file

What a PDF holds in it is told since pull request 967, which is merged in here: a file named in it, bytes joined to it, a form that may hold files, and that it couldn't be looked through each count as a file that can't be told.

What a web page, an XML file, a text, JSON, a delimited file, a mailbox or a letter of Apple's Mail holds is told since pull request 971, merged in here too, so 971 lands first. A file in one of these, or its reader's word that it couldn't look everywhere, has it wait for a member; an ordinary page or XML file waits for nobody.

## How it was checked

- `pnpm check` of the changed packages, `slice/case-evidence`, `slice/case-preparation` and `app/plane` among them, passed before the last mends. After them, with `main` merged in, `slice/docket`, `slice/docket-signing`, `slice/case-checks`, `slice/renditions` and `edge/words` passed, and again (but for `slice/docket-signing`) after the small mends of the fifth reading; the rest is with `ci`.
- It was read blind five times. The fourth reading found, by running it, that a standard went out in scanned chapters though a member had looked at each, and that a published file counted for nothing once it was expunged; and that a member whose word didn't answer wasn't told why. The three are mended by the one who read it, each with a case of the suite, and a fifth reader, who had written none of it, read them (`#unknownOf`, `#beside`, `#besideTeam` and `teamsPublic` (`slice/case-checks`, `src/unfree.ts`), `lookOf` (`slice/docket`, `src/bars.ts`) and `soldTextLooked` of `slice/renditions`) and found nothing that let a standard out or held a case for good. The small points of that reading that reader then mended: a word given with a file that the member can't see isn't told of; no look is asked that nobody could give (`soldTextAskable`); a word on a file alone from before an earlier one was gone doesn't answer for both; and what a member is told of the way out. Two more points were weighed and stay: they are tradeoffs in (11) and (12) below. The third reading, before that, found eight points in the mends of the second: a quoted law held an answer back; a member's "whole" of several files stuck to each of them; editions weren't counted together; a later letter voided the looks before it; text public already was counted anew; one person under two roles was two senders; the standards were read again for each sender; and what a look tells of a hidden document wasn't said. Seven are mended and the last is said in the contract of `soldTextSaid`. Those shown by a run are cases of the suite.
- *Cost,* measured with ten standards of 100,000 letters, five laws of as many and a case of 200 documents of 20,000: 6.7 to 7.2 s of reading, where `main` takes 6.8 to 6.9 s, and 0.14 s to judge them together. A docket, timed once with a free law of 900,000 letters and a standard of 80,000 that repeats some of it: 0.7 s to judge one filing, and 3.7 s for forty of one sender after twenty that are public. So a page of eighty filings takes some 6 to 8 s, where `main` asks nothing, and a placing some 2 s, since it is judged three times or more; both grow with the length of the free norms held. All of this was timed before the last mends.
- *Not tested:* the real judgment through a placing that the scheduler goes on with; that it can answer there was read in the code.

## Contract changes, and who must act

Nobody must act: every user that has to change is in step here, and the dry run raises no contract notice. The [unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b4-docket/docs/engineering/slices/port/owed/flb2-docket.md) says it item by item.

- `substrate/norms`: `TextIn` +`whole`; `NormChanged` +`kept`; `textsTogether` and `TextShared`, new; comments of others, and eight cites gone that a neighbour has too.
- `slice/renditions`: `soldTextSaid`, `saySoldText`, `soldTextWords`, `soldTextLooked`, `soldTextAskable`, new.
- `slice/case-checks`: the want `sold_text_check`; `CaseChecksStart` takes the handles of `slice/docket` and `intake/gathering`, which `app/plane` gives; `heldToPassages` is gone.
- `slice/docket`: three bars in `PlacingBar`; `lookWith` and `lookTold` of `FilingShown`, and `LookTold`; `receiptFits`, `SoldTextKnown`, `SoldTextReader`, `SoldTextsRegistered`, `registerSoldTexts`, new; `ToPublish` gives the case of an owner's own document.
- `slice/docket-inbox`: `SenderTold` +`sold_standard`.
- `slice/docket-signing` `ReceiptNotFitting`, `slice/public-docket` `EntryBody`, `slice/case-evidence` `materialBehind`: comments.

`substrate/norms`' contract stands at 99,265 bytes of its 100,000, and at about 99,890 once `claude/sm-b4-p2` is merged with it: whoever adds to it shortens something first.

## Decisions, as the text of a harvest map §6 item

> **A whole copy of a sold standard isn't published on a docket, and a file that can't be told waits for a member's look** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> It carries out `86xy7f` (item 937) and `z2ae71`.
>
> (1) *Reading* of `86xy7f`: a statement of the subject's goes by the rule for a response. (2) *Reading* of item 937: a photo counts as a file that can't be told, as a scan does, though a machine read its words. *Tradeoff:* a team that has or had a sold standard looks once at each scan and photo it sends out, beside the look for faces and plates, and again once another is declared. (3) Whole means nine tenths of what is kept of the text. *Tradeoff:* a copy with a tenth cut away may count as whole. (4) A member who found a quotation or a whole copy is believed over what was read, until the next word on that same file; that they found nothing lapses with the next standard declared. A word is on the bytes, whichever document has them, and one given on a hidden document is told to nobody who may not see that. (5) A word on an archive answers for each file in it, and undoes nothing found in one. (6) A file waits wherever its reader says that it didn't look everywhere. *Tradeoff:* a page or a text read before its reader looked for files waits too, until it is read again. (7) A receipt called for by a name or a home's details needs no look. *Tradeoff:* its reason may leave out a standard that nobody saw. (8) In a copy put back that doesn't tell what a receipt lists, every response or statement of that sender, day and edition may be it. *Tradeoff:* with two on one day, the owner is told of both. (9) The texts are read again at each judging, since a waiting step would be refused in the scheduler's call. (10) *Reading* of `86xy7f` and `z2ae71`, decided by the coordinator by item 937: a standard in chapters is counted by who publishes it. One sending of an outsider's, with every file in it, is judged as one, and a whole copy is held back. Over several sendings by one name on one case's docket nothing is held back by itself: a member looks once, where the new one brings what is public there to nearly all, or where that can't be told. The team's documents of one case, in every edition and on its docket, are one publication, held to passages from half of a standard on; two cases are two. What a free norm has too counts for nothing. *Tradeoff:* of two documents of a case that quote a third of a standard each, one is held to its passages; two cases of a team may carry more than half between them; and a sender who gives each chapter another name isn't known for one. (11) How much of a standard is in a public file that can't be told nobody knows, so it counts as one that may complete any sum, until a member says of it alone that nothing is there; and so does one expunged from the record since, with every word that was on it, while its published copy stands. *Tradeoff:* once a sender's scan was found to quote, each later letter of theirs that quotes a new line is looked at again with the rest; once a team declares a standard that is sold, a case asks for a look at the scans of its earlier editions where a new document quotes that; what an expunged file holds back of the team's goes only once an owner deletes its published copy or the standard is free, and a member's "none" on it, given before, no longer counts, though its words were all read. (12) Where a norm names only some passages, whether they are the whole standard only a member can tell, since the rest of that document may be other text. *Tradeoff:* a letter that quotes exactly such a clause waits for one look.
>
> Nothing to fold. The rest: `flb2-docket.md`.

No question was raised for Bob. Whether each photo needs the look was weighed, and settled as (2): his rule has a member look wherever Civicsmith can't tell what a file holds.

## Notices

**Closes** `nteejx6fw`, `nsf5fd8xc`, `ng7ntepf8` and `nvdsjyjxf`.

**Left open on the packages changed here,** none about what this changes, and none that can be met at once here:

- `nnp66pceb`: its last report is met here, and its second by pull request 952. Its first (no case states a finding against an office) and third (a cited look gives out words of a kept text) are left; each has a unit of its own.
- `njtd3tgv7`, `ng8hb8z2k`, `n320bd9m7`: the published form of a finding against an office, with the first report above.
- `n9v8469zv`: a review copy's plain digest of a passage, and a telephone number under a table's heading. What to do about the digest has to be settled first.
- `nqtfgkrv0`, `nja4j5qwd`: `vkn739` changed for telephone numbers that look like figures; this changes nothing of what is found or covered.

`canon notices --below` also lists older notices on packages that this uses and doesn't change; they stay with their own jobs.

## Shared files

`claude/sm-b4-p2` changes `substrate/norms` too: two comments of its contract conflict. `claude/six-case-signing` holds an earlier head of this branch. Whoever merges second merges the other in.

https://claude.ai/code/session_018BhcedpBCJyzLgpHHJ36Bo


---
_Generated by [Claude Code](https://claude.ai/code)_
