# Blind read of pull request 965 at ef8e4d0e1 (written before the page and the description were read)

Runs: throwaway cases beside `documents.cases.ts`, through `soldTextOf` as a docket asks it (`itself: true`), removed since. Printed as [heldBack, whole]. A response is barred only by `whole` true or null.

## 1. A whole standard sent as an archive of its chapters goes out whole (run)
`packages/slice/case-checks/src/unfree.ts`, `Texts.known`: `whole` is judged for each file in an archive by itself, and nothing asks what they hold together. `isNearlyAll` (`norms/src/likeness.ts`) says `false` below about 40 percent.
Who: the subject of a case sends `code.zip` with chapters 1 to 5 of a paywalled standard that the team holds whole. Each file has a fifth. Run: archive [true, false], each part [true, false]; the same text in one file [true, true]. So no bar, no look: the owner signs, and the archive goes "as sent" with every word of the standard, for good.
Breaks: `86xy7f` ("has a whole standard that is sold in it, or attached"), `z2ae71`; the contract's table ("where a whole copy of one is in it").
Mend: where files of one archive have parts of the same norm, `whole` is `null` (a look) once more than one file has some of it, or join the runs found over the files and ask `isNearlyAll` of the union.

## 2. A standard attached inside a web page, an mbox or an Apple Mail file goes out whole, with no look (run)
`unfree.ts` `holdsFiles`: `html` answers `false` by "what is told counts", but the HTML reader tells of no active part at all (`found/formats/src/html/index.ts:55`, `active: null`), so nothing ever counts; and `HOLDS_NO_FILE` has `text`, though a mail that doesn't begin with a header line is read as text (`opensMail`, `found/formats/src/openings.ts:90`).
Who: a sender attaches `reply.html` with `<a download href="data:application/pdf;base64,...">` (or an iframe or object of the same), or a `.mbox` / `.emlx` export of their mail with the standard attached in base64. Run, with a paywalled standard held: the plain `.eml` [null, null]; `.mbox`, `.emlx` and all three pages [false, false]. All of these letters are "read whole", so neither the bar nor the look comes. A member's own page passes the same way for an outcome, a disclosure and a case: `cleanDocument` stops `data:image` alone, and `isUntold` doesn't look for files where a copy goes.
Breaks: `86xy7f` ("or attached"; "where Civicsmith can't tell what a file holds, a member looks at it"), 937's reading of an e-mail's attachments, `z2ae71`, `8ghvb1`.
Mend: in `holdsFiles`, of a page and of a text, untold where its bytes or words have a `data:` address that is no picture, `Content-Transfer-Encoding: base64` or `begin 644`; or, coarser and sure, a page is untold unless its reader says that it looked. For a page ask it also where `itself` is false.

## 3. A team that never held a sold standard is asked for looks once any norm was purged (run)
`unfree.ts` `declaredAndGone`, used by `lastUnfree`: every norm that the record holds no more counts, of whatever kind.
Who: a team that held one policy (or ordinance), and purged it. Run: before, an `.eml` [false, false]; after, [null, null]. From then on each scan, photo and e-mail in every case, and every e-mailed response, waits for a member, who is told that it is about "a standard that is sold"; the outsider's answer is delayed for it.
Breaks: 937 and `Wanted.sold_text_check` ("only where the team holds or held such a standard").
Mend: have `substrate/norms` tell the kind of a declared norm that is gone (its row stays, and `normsByDocument` reads the kind there), and count standards alone.

## 4. A file that a member found a whole standard in goes out by a later "none" on the archive (run)
`unfree.ts` `#found` and `#said`: once another standard is declared, a finding on a file whose words aren't all read is void, and the word on the archive then answers for that file.
Who: Ann opens `b.eml` in the sender's archive and says `whole`: archive [true, true]. A second standard is declared: [null, null]. Bo is asked, opens the archive, overlooks the attachment and says `none` on the archive: archive [false, false], while the file by itself is still [null, null]. Before the declaration the same `none` changed nothing. The declaring of a second standard can't take the first out of a file, and Bo isn't told of Ann's word. It takes Bo's mistake, so it weighs less.
Breaks: the head of `unfree.ts` ("what a member found ... is in it still"), `86xy7f`.
Mend: let `quoted` and `whole` given before stand as found for an unread file too, until a later word on that same file; only `none` lapses.

## 5. A look is kept for a document, not for its bytes (read)
`packages/slice/renditions/src/sold-text.ts` `wordOn`: by `document` alone. The record can hold one file as two documents (`copiesOf` of `intake/capture`, e.g. one limited to a project and one open). The second is asked for again; and what a member found in the first (a file whose words are all read) isn't known of the second, which goes. 937 as read: "One look serves every case and docket with the same bytes."
Mend: read the newest word over the document and `copiesOf`, telling whoever may not see the other nothing but the judgment.

## Looked for and not found
- Signing: `compose` judges bars and `receiptFits` anew in the turn that places, a retry too; a word, a declaration or a correction in between is seen. A case's mark (`textsMark`) moves with each of them.
- An edition's, a receipt's and a withdrawal's path; a reaction; a PDF's attachments; office files with objects (cleaning refuses them); XML; a scan, a photo; nested archives; one not listed whole.
- A quotation, however exact, of less than 40 percent goes. Above it a member looks.
- Two members: the later word stands, as the contract says.
- What is told: norms of kind standard are team-wide, so no member learns of one hidden from them; the outside door says the same whether or not one is held; a reader of a review copy gets "more", with no number.

# After the pull request's description and the unit's page

The notices:
- `nteejx6fw`: not whole. The bar is built and asked when shown, prepared, signed and placed; findings 2 (a page) and 4 still let a text by. For what the team adds, finding 1 doesn't bite: a part of a standard in any file bars it.
- `nsf5fd8xc`: not whole, for findings 1, 2 and 4.
- `ng7ntepf8`: met whole: what is its own (the receipt, its reason, its refusal, asked again at each part) is there. What it goes by is `slice/docket`'s.
- `nvdsjyjxf`: met whole. Told at the door, before sending, whatever is held.
- `n81szma51`: met whole.

The tradeoffs that fail by the contracts:
- "Such a page goes with nobody asked until it is told" (`n7rk0wb7r`), and the PDF's `/AF`, `/GoToR` and joined ZIP (`n5ebpyxhx`): `86xy7f` has no such exception, and the contracts of `slice/docket` and `slice/case-checks` promise the look without naming it. The description says so openly and leaves the landing to the coordinator. The page's ground, that every web page would need a look, holds only for the coarse mend: asking where a `data:` address of no picture stands in the bytes puts no look on an ordinary page.
- The `.mbox` and `.emlx` of finding 2 are in neither notice, nor on the page.
- "Any norm purged is taken for one: a member may be asked to look once more than they need": it is more than once more. A team that never held such a standard is asked for every scan, photo and e-mail from then on (finding 3), against `Wanted`'s "only where the team holds or held such a standard". The description's decisions leave this one out.
- Decision (4), "a member who found a quotation or a whole copy is believed ... until their next word", isn't so of a file whose words aren't all read, once another standard is declared (finding 4); the page says it of a file read whole alone.
- Finding 1 is named nowhere.
The others stand: the look at photos and XML, nine tenths, the statement read as a response, the receipt without a look, the copy put back, the reading at each judging.
