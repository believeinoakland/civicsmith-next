Once a standard that is sold is published whole, it can't be taken back. A case and its docket carried a file whole though nobody could tell what stood in it: an e-mail, a PDF with files in it, a scan. And nothing asked at all of what is put on a docket.

## What it does

- **A case.** Where the team holds or held a standard not known to be free, a file whose words aren't all read, or that has others in it which intake doesn't open, waits until a member has opened it and said what is in it (`sold_text_check`). The word is kept in `slice/renditions` by the bytes of the file, and serves every document, case and docket that has it.
- **A docket.** What the document holds bars a filing by its kind. A whole copy bars a response or a statement (`holds_whole_standard`), which is listed as received, without its text; a quotation there goes as sent. Any text of such a standard bars an outcome, a disclosure or an owner's own document (`holds_unfree_text`). A file nobody has looked at waits (`standard_not_looked_for`). It is asked as a filing is shown, owed, prepared and signed, and at each part of a placing, by the judgment that `slice/case-checks` makes of a case (`registerSoldTexts`).
- **Chapters.** Files that go out together are judged together: those of an archive, those of a case, what one sender sent to a docket, and what the team added there. A quotation still goes.
- **The receipt and the sender.** `receiptFits` of `slice/docket` says for what a receipt is fitting, and `slice/docket-signing` goes by it. Senders are told before they send (`sold_standard`).
- `substrate/norms` tells a whole copy from a part (`whole` of `TextIn`).

The canon: `86xy7f` (item 937), `z2ae71`, `rjqgja`.

## Known faults beneath, on `main` and told by notices

Two readers don't tell of every file within a file. **Such a file goes out with nobody asked, as on `main` today,** until these are in:

- `n5ebpyxhx`, `found/formats-pdf`: mended by pull request 967. What it tells counts here already.
- `n7rk0wb7r`, `found/formats`: a file within a web page, a mailbox, a letter as Apple's Mail keeps it. Mended on `claude/sm-b4-webin`; two lines of `holdsFiles` in `slice/case-checks` go then.

This waits for both.

## How it was checked

- `pnpm check` of each changed package passed on the branch. After `main` was merged in, with no conflict, those that both sides changed passed again: `slice/case-checks`, `substrate/norms`, `edge/words`, `app/plane`, `slice/case-preparation`.
- It was read blind twice. The second reading found five faults, one of them in the readers above and four here: a standard sent as an archive of its chapters went whole; any norm purged asked for looks from then on; a later "none" on an archive undid what a member had found in it; and a look was kept for one document and not for its bytes. Each is mended, where its like can stand too, and is a case of the suite. **These mends have been read by nobody but their writer:** look first at `Texts` and `unfreeAmong` (`slice/case-checks`, `src/unfree.ts`), `textsTogether` (`substrate/norms`, `src/kept.ts`) and `src/beside.ts` (`slice/docket`).
- *Not tested:* the real judgment through a placing that the scheduler goes on with; that it can answer there was read in the code.

## Contract changes, and who must act

Nobody must act: every user that has to change is in step here, and the dry run raises no contract notice. The [unit's page](https://github.com/believeinoakland/civicsmith-next/blob/claude/sm-b4-docket/docs/engineering/slices/port/owed/flb2-docket.md) says it item by item.

- `substrate/norms`: `TextIn` +`whole`; `NormChanged` +`kept`; `textsTogether`, new; comments of others.
- `slice/renditions`: `soldTextSaid`, `saySoldText`, `soldTextWords`, new.
- `slice/case-checks`: the want `sold_text_check`; `CaseChecksStart` takes the handles of `slice/docket` and `intake/gathering`, which `app/plane` gives; `heldToPassages` is gone.
- `slice/docket`: three bars in `PlacingBar`; `receiptFits`, `SoldTextKnown`, `SoldTextReader`, `SoldTextsRegistered`, `registerSoldTexts`, new; `ToPublish` gives the case of an owner's own document.
- `slice/docket-inbox`: `SenderTold` +`sold_standard`.
- `slice/docket-signing` `ReceiptNotFitting`, `slice/public-docket` `EntryBody`, `slice/case-evidence` `materialBehind`: comments.

`substrate/norms`' contract stands at 99,932 bytes of its 100,000, and at about 99,850 once `claude/sm-b4-p2` is merged with it, which has made the same cuts: whoever adds to it shortens something first.

## Decisions, as the text of a harvest map §6 item

> **A whole copy of a sold standard isn't published on a docket, and a file that can't be told waits for a member's look** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> It carries out `86xy7f` (item 937) and `z2ae71`.
>
> (1) *Reading* of `86xy7f`: a statement of the subject's goes by the rule for a response. (2) *Reading* of item 937: a photo counts as a file that can't be told, as a scan does, though a machine read its words. *Tradeoff:* a team that has or had a sold standard looks once at each scan and photo it sends out, beside the look for faces and plates, and again once another is declared. (3) Whole means nine tenths of what is kept of the text. *Tradeoff:* a copy with a tenth cut away may count as whole. (4) A member who found a quotation or a whole copy is believed over what was read, until the next word on that same file; that they found nothing lapses with the next standard declared. A word is on the bytes, whichever document has them, and one given on a hidden document is told to nobody who may not see that. (5) A word on an archive answers for each file in it, and undoes nothing found in one. (6) Every XML file waits. *Tradeoff:* ordinary ones too, until `n7rk0wb7r` is mended. (7) A receipt called for by a name or a home's details needs no look. *Tradeoff:* its reason may leave out a standard that nobody saw. (8) In a copy put back that doesn't tell what a receipt lists, every response or statement of that sender, day and edition may be it. *Tradeoff:* with two on one day, the owner is told of both. (9) The texts are read again at each judging, since a waiting step would be refused in the scheduler's call. (10) *Reading* of `86xy7f` and `z2ae71`: a standard in chapters is a whole one. The files of an archive, of one case, of one sender on a docket and of the team there are judged together. *Tradeoff:* documents of a case that quote a third of a standard each are held to their passages; and a sender who gives each chapter another name isn't known for one.
>
> Nothing to fold. The rest: `flb2-docket.md`.

No question was raised for Bob. Whether each photo needs the look was weighed, and settled as (2): his rule has a member look wherever Civicsmith can't tell what a file holds.

## Notices

**Closes** `nteejx6fw`, `nsf5fd8xc`, `ng7ntepf8`, `nvdsjyjxf` and `n81szma51`.

**Left open on the packages changed here,** none about what this changes, and none that can be met at once here:

- `nnp66pceb`: its last report is met here, and its second by pull request 952. Its first (no case states a finding against an office) and third (a cited look gives out words of a kept text) are left; each has a unit of its own.
- `njtd3tgv7`, `ng8hb8z2k`, `n320bd9m7`: the published form of a finding against an office, with the first report above.
- `n9v8469zv`: a review copy's plain digest of a passage, and a telephone number under a table's heading. What to do about the digest has to be settled first.
- `nqtfgkrv0`, `nja4j5qwd`: `vkn739` changed for telephone numbers that look like figures; this changes nothing of what is found or covered.

`canon notices --below` also lists older notices on packages that this uses and doesn't change; they stay with their own jobs.

## Shared files

`claude/sm-b4-p2` changes `substrate/norms` too: two comments of its contract conflict. `claude/six-case-signing` holds an earlier head of this branch. Whoever merges second merges the other in.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
