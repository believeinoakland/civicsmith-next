# Story 4, findings (copy s4, main c8aa3b89c5). Pictures in /home/user/walk-2-data/shots/s4/, files taken in 4/own/

## 4-1. WEIGHT 1. WEIGHT 1. A document: a covered copy of a whole page keeps the covered words in the PDF's own properties
**Area:** a copy with parts covered. **Screen:** /app/document/INFO-2027-6ui0prlx56slntdf, "Make a copy with parts covered", as Ben. Paper: own/letter-ivo-tamblyn.pdf (mine: made as letter-nell-orrin.pdf is, with an author, a subject, a title and a bookmark, as an office program writes them).
**How:** Add, a file, B; Open it; select "Ivo Tamblyn" and choose nothing of the two offered, so "The passage you chose: Page 1: …" (or the page's number, "Or a whole page"); "Who somebody is"; "Cover this too"; "Make a copy with parts covered".
**Screen says:** "Made in Civicsmith · 1.1 KB | Page 1 | Who somebody is … The copy also leaves out: Words the document hides … Look at the copy before you approve it, and check that everything is covered." The page is black.
**The copy's file** (own/ivo-1-0-original) has, in its own list (/Info): `/Author <49766F2054616D626C796E>` = "Ivo Tamblyn", `/Subject` = "9 Lantern Steps". Both are words of the covered page; any PDF reader shows them under "Properties". The title and the bookmark went.
**Should:** ebkgzt "It removes data and does not mask it"; grd3vj (the member is told what stays). Nothing on the page names the file's author or subject, before or after, and the page offers no way to cover them (the op takes a place `metadata`; ui/document only tells of one, src/keeping.ts:641).
**Cause, read:** found/redaction src/words.ts looks for the whole of a covered passage (here the page's whole text) and for runs of four of its words; a property of two or three words of it is neither.
**Troubles/logged:** none. Once by the page; the same way in 4-2.

## 4-2. WEIGHT 1 (the coordinator judges: 1 or 3). The covered address still stands readable on the same page, and nothing says so
Same paper, as Ben: the line "9 Lantern Steps, Port Ellery" chosen, "A home address", covered, made. The form promises: "If the same words stand elsewhere in the document — Leave them readable there. Otherwise no copy is made until they are covered too" (box not ticked). The copy was made, with no word of it: "I live at 9 Lantern Steps." stands readable two lines below; the PDF's title is "Letter of Ivo Tamblyn, 9 Lantern Steps", its subject "9 Lantern Steps", its bookmark too (own/ivo1-0-original).
**Should:** 3m9ae9: no copy, and each place shown; or at least a word that only the whole line was looked for. A member can only choose whole lines, so cannot mark "9 Lantern Steps" alone. Picture e8-one.png.

**4-1, made again in full, to a member who may not know (04:42 UTC):** Ann brings in own/colt-in-confidence.pdf "Keep it to this project"; covers page 1, "Who a source is", "It was told us in confidence"; approves; "Open to the whole team" on the copy. Gil, in no project, opens /app/document/INFO-2027-p0ge8n8yt9pgyex0: "A document with no name … Who a source is It was told us in confidence … There are no words to show." (right: no name, no origin, the original reads as none). He takes the file by "See the file and its safety checks" > "Open the original": **/Author "Vera Colt", /Subject "31 Capstan Rise"** (own/gil-colt-0-original). So the covered source's name and home are handed to him. Picture f9-gil.png. Three times made (Ben's, Ann's two).

**Word papers too (04:43 UTC):** own/hart.docx, paragraph "Nils Hart, 4 Mast Lane" covered by Ben, one paragraph alone: the copy's docProps/core.xml has `<dc:creator>Nils Hart</dc:creator>`, `<cp:lastModifiedBy>Nils Hart`, `<dc:subject>4 Mast Lane</dc:subject>` (own/hart-0-original). The screen tells only of "Small previews | What programs left in the file". Every Word paper carries its writer so.

## 4-3. Weight 3 (near 2). A name that stands twice: refused with the wrong reason and the wrong way on
Ben, letter-nell-orrin.pdf (and Ivo's): the upper of two "Nell Orrin" chosen and covered, the box "Leave them readable there" not ticked. The page: "Refused. Civicsmith covered the parts but could not prove that they are gone from the file, so it kept no copy. Make the redacted copy yourself, check it, and bring it in. Nothing was changed." The true reason is that the same words stand once more at the foot; covering that place too makes the copy at once (done: works). The op answered `removal_unproven`, where its contract has `still_shown` for this. **Should:** 3m9ae9 "the member is shown each place. They mark those places too, or say that the passage may stay there." Made twice, on two papers. Pictures f2-refused.png, f5-once.png. Logged: nothing.

## 4-4. Weight 3. "Look at the copy" leads to a page that says it is the original, and of high risk
/app/file/<document>/<file>, Ben. Headed "letter-nell-orrin.pdf … another file held with it | HIGH RISK because it was not fetched from its publisher … Cite the original, never the safe view … Open the original on your own device … Open the original". Nothing says that this is the covered copy that Civicsmith made, on the page where the member is to "check that everything is covered"; "Open the original" gives the covered copy, under the original's name (letter-nell-orrin.pdf), so the two can't be told apart on a device. The page of the approved copy does say "This is a copy with parts covered". Picture e4-look.png. Every time.

## 4-5. Weight 3. What else came with a phrase, and "What they gave", have no file's name
/app/inbox/<item>, "See what else came with this secret phrase", Ann: each row is "January 1, 2027 at 12:34 AM | Open it". On /app/source/SRC-2027-8fmpz34ale5ug6ms, "What they gave": "January 1, 2027 at 12:34 AM | What they handed in" twice, one with "The document it became". The inbox itself names each (knock-boats.txt · About the boats). Of several that came in one minute a member can't tell which is which without opening each. Twice. d4.

## 4-6. Weight 3. An empty file is taken in and never said to be empty
empty.txt (0 bytes), Ann: Add says "Captured. Capture B". Its page: "It could not be read because it can't be read safely", "Read it below. Once a member has checked that it is what it claims to be, your team can rely on it", "It was read on January 1, 2027 … 0 words were read. Undetermined, because it was never read". The one true word is "0 bytes" far below. Should: that the file is empty, best as it is added. Picture a4-empty.png. Logged as it came in: `firing threw ["renditions-copies"]` (slice/renditions src/copies.ts makeClaimed, its copy row stays due and is tried again); that is C19 of the first walk, whose cause wasn't found: here it is the file of 0 bytes.

## 4-7. Weight 4. An infected file is told as any other when it is added
second-invoice-infected.txt, Ann: "Captured. Capture B. It waits among the held captures until a member vouches for it", though held back at once for a threat. The document's page, Held and Files held back all say it. a3-3.png.

## 4-8. Weight 3. Going on with a broken-off upload with another file of the same size: nothing is said
Add, "Uploads that were broken off", Ann: another file of the same size chosen, "Go on with it": the parts go up, `finish_upload` answers `digest_mismatch`, and the row is gone without a word; what had been sent and said is lost. (A file of another size: "That is not the same file: its size is different", right.) Once. c3.

## 4-9. Weight 3. Two of one name can't be told apart where a source is said to be a person
/app/source/SRC-2027-8fmpz34ale5ug6ms, "The person they are", Ann: "fenn", "Look them up": "Which person | Tobias Fenn | Tobias Fenn | T. Fenn" and nothing beside them (one is the Harbour Master, one a director of Kettle Lane Signs). Chosen wrong, a protected source is tied to another man. Elsewhere since 1437 they are told apart. Picture h4.png. Twice.

## 4-10. Weight 3. A reader who is no member is taken without a word
Same place, Ann: "Members who may read it": "ann" and "nobodyhere": recorded, "Members who may read it: ann, nobodyhere". A slip ("bne" for ben) leaves the reader out unnoticed, and whoever joins later by that handle would read it. (An entry's own readers were held against the members in the first walk.) Once. h5.

## 4-11. Weight 4. An agreement's day is shown as the machine writes it
Same page: "Agreed: A name, January 1, 2027 at 12:44 AM, for the team | 2026-12-30T04:00:00.000Z | Recorded by ann". Should: December 30, 2026. Every time, to every member. h3-2026-12-30.png.

## 4-12. Weight 3, near 1. Find shows an account that its member took back as if it stood
Ann records "I saw the harbour master lock the gate with a padlock numbered 4417." for the team, and takes it back ("It was 4471, not 4417."); Add says so to her alone: "You took it back on January 1, 2027 at 12:47 AM". Find "padlock", Ann and Gil: "No title | What a member saw · recorded · Changed January 1, 2027 at 12:47 AM | I saw the harbour master lock the gate with a padlock numbered 4417." Nothing says that it was taken back, nor whose it is, and it can't be opened. So the team reads a withdrawn statement about an officer as standing. Should: that it was taken back. Three searches. Pictures j1-find.png, i2.png.

## 4-13. Weight 3. "Refused" and "Recorded by ann" under one another
/app/document/<the limited paper>, Hand over to another member, to gil: "Refused. That member can't be given this document: … Choose another member. … | Recorded by ann, January 1, 2027 at 12:49 AM." Nothing was handed on. (`hand_over_material` answers ok with an item `cannot_hold`.) C15's second half in another place. Twice. j4-gil.png.

## 4-14. Weight 4. "Each field is marked below", and the mark is above
Define a sweep, Ann: the refusal stands beneath the button, at the form's end, and says "Each field is marked below"; the field's mark is above it, a screen up. w4-refused.png.

## 4-15. Weight 3. A link to a document that was removed for good says that there is none
told-at-the-harbour-office.docx and colt-in-confidence.pdf, removed by Ben and by Ann. At the moment of the act the page says "The document was removed for good."; opened anew by its address, by Ben (who removed it), Ann (who brought it in) and Gil: "This could not be read. There is no such document that you can see. Look for it again, or ask the member who gave you the reference." For Gil, who never could see it, right (8vc2p7); for a member who could, the fact and the authority of the removal are told nowhere. Should: d5kpaf "The fact and authority of a removal must stay visible even though the material is gone", as the inbox does ("Removed for good by fay, January 1, 2027 at 1:00 AM. It was given in confidence"). Twice. x5.
In the question that cited it: "Undetermined, because it could not be read, or you may not see it | A passage or a picture … It is gone.": the last words are right, the first aren't. y3-q.png.

## 4-16. Weight 3; with 4-1 it is part of weight 1. That covered copies stay isn't said, before or after
Removing a paper "given in confidence" for good: before, "The document, its files, its text and its history are destroyed"; after, other documents with the same file are named (right: Gil's own). That a covered copy made from it stands on as a document of its own (INFO-2027-4zvrvo7kq1bo7lm1, and the one opened to the team, INFO-2027-p0ge8n8yt9pgyex0) is told at neither time. Ann's original being gone, its copy still serves "Vera Colt" and "31 Capstan Rise" in its file to the whole team. Twice.

## 4-17. Weight 3. What a member saw themselves can't be removed for good by any screen
"What you recorded" offers "Take back my account" and "Open to the whole team" alone; no interface package asks `expunge_observation`. An account that holds what was told in confidence stays. (Part of the first walk's C12.)

## Not findings
- That Fay can't open a paper kept to Pier 7 is right: Pier 7 is hidden, and Add says "unless the project is hidden".
- After a removal the words still stand in the bytes of this machine's own database file (free pages and its log of writes), in no row and no kept file. The platform's own storage wasn't looked at.
- `renditions-copies` threw a second time about half an hour later: it tries the empty file again (4-6).
