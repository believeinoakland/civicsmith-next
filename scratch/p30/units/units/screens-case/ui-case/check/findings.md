# ui/case: findings

## V1 (defect) packages/ui/case/src/case-statements.ts:94-138 (starts at 106); case-details.ts:54-83; case-left-out.ts:44-61; case-people.ts:45; case-tensions.ts:76 and 111; case-citing.ts:324

A form that is opened again holds the words it was first opened with, and saves them over the newest stamp. Every field that begins with what stands (`starts`, and the ticks of `held`) is named by its part, its place and `memory.done`, and `done` moves only when this member saves. The shell sets such a field once and never again (ui/shell src/given.ts:168 and 343). So a member opens 'Change' on a sentence or a detail, leaves it, another member changes it, and the member opens it again: the field holds the old words, `writing.over` is the new stamp, `overtaken` says nothing, and Save writes the old words over the colleague's. Shown in the running shell with a probe (check/probe.mjs): title 'The lease' (s1) became "Bo's new title" (s2); reopened, the field held 'The lease', nothing said that it had moved, and write_case_draft was sent with words 'The lease', over 's2'. The same holds after another member takes out or moves a sentence (the field then holds another sentence's words), and for what a sentence cites: a cite a colleague added in between is shown unticked and is dropped by the save.

Breaks: 343836 A write over a stale base is never silently applied; rule 4 of the package's CLAUDE.md; writeDraft/PartStamp of slice/case-drafts ('nobody writes over words they have not seen')

## V2 (defect) packages/ui/case/src/case-details.ts:54-83; case-statements.ts:94-95; case-left-out.ts:182-188

Typed words vanish at a redraw, with nothing said. (1) A detail nobody has written has its form open by itself (`shown === null`). When another member writes it first, the next refresh (every 45 seconds, and after any act) shows their words and takes the form away. Probe: 'Housing, as ana typed' in Area of government was gone after the refresh and 'Somebody else changed this part' was not said; the words come back only if the member presses Change, and then over the other's stamp (V1). (2) A sentence being changed is known by its place alone: if a colleague makes the part shorter, `all[at]` is missing, so neither the form nor `overtaken` is drawn. (3) An exclusion being changed is known as `sentences.length + at`: when somebody adds or takes out a sentence of the same part, `writing.at` now names another entry, or a sentence, and the member's form closes or opens on that.

Breaks: The task's 'words typed that a refusal or a redraw loses'; 343836; the promise of `overtaken` (case-writing.ts:113-114: 'what they typed stays in the fields')

## V3 (defect) packages/ui/case/src/case-writing.ts:83-99 with case-statements.ts:94-138

'Go on from what stands now' can put a member's words in the place of a sentence they never opened. The sentence is known by its place: if a colleague inserted, moved or took out an earlier one meanwhile, place `at` now holds another sentence, the form stands beneath that one, and saving replaces it and leaves the one that was being changed. The words of the button speak of what is shown now, but not that it is another sentence.

Breaks: 343836 A write over a stale base is never silently applied

## V4 (defect) packages/ui/case/src/case-tensions.ts:74-111, 275 and 281

The team's explanation of a contradiction is typed in a form known by the contradiction's place in the list (`disclosure-${place}`, `writing.at = place`), and that list comes from the check, which moves by itself: a settled contradiction leaves it, and one that an owner acknowledges goes from `wants` to `notices`, so `conflictsIn` lists it further down. An owner who is explaining the first of two and then presses 'Acknowledge this contradiction' on it, or on the other, finds their typed words standing under the other contradiction, over a stamp that has not changed, so nothing is said and the save discloses the wrong one. Figures share the same numbers (`conflicts.length + at`).

Breaks: kz6rn4 The disclosure is stated and attributed; 343836

## V5 (defect) packages/ui/case/src/case-home.ts:103-125, 148, 274 and 336

Looking through a second document takes along the ticks of the first. The field 'Which of these are nobody's' is named `home-found-${done}`, without the document. A member who opens document A and then B without saving gets, for B, the set kept for A: what was said of B before to be nobody's (`held`) stands unticked, so an office's number that a member had cleared is covered again on save, unsaid; and any key ticked in A goes along in `notPersonal` for B, which checkHomeDetails refuses as `detail_unknown`, with nothing on the screen that takes it out, since A's keys aren't drawn. The fields of 'Cover something that was missed' (`home-more-<n>`) are shared alike.

Breaks: vdyj3p; rule 12 of the package's CLAUDE.md ('what a member doesn't untick stays as it was'); checkHomeDetails and DetailUnknown of slice/case-evidence

## V6 (defect) packages/ui/case/src/docket-filing.ts:320-353 (seen at 347); docket-seen.ts:204

Changing what is said of a filing is saved over a stamp newer than the words. The form's fields keep the words the filing had when it was opened, while `seen: one.seen` is that of the last read, which is refreshed every 45 seconds. If another member restates the filing while the form stands open, the first member's save goes out with the new stamp and the old words, and undoes the other's change; nothing says that the filing moved.

Breaks: 343836, which this very function cites; restateFiling of slice/docket ('how it stood when read', FilingMoved)

## V7 (defect) packages/ui/case/src/imported-seen.ts:139-151; imported-findings.ts:443 and 611

An acceptance, and keeping one, is given over a `seen` newer than what was read. The edition is `refreshed`, so its `seen` changes every 45 seconds; its findings and gaps, asked of its answer, are not, and stay as they were first read. After a new check, a file added, another's acceptance or a move of the publisher, the member still sees the old marks and gaps, and acceptImported/keepAcceptance is sent with the new `seen`, so `edition_moved` never comes. A finding that has changed its mark since is accepted unseen, or refused for a cause the screen doesn't show.

Breaks: EditionSeen of slice/import ('so that nobody accepts what they were not shown'); rule 30 of the package's CLAUDE.md; hb48e3

## V8 (defect) packages/ui/case/src/ceremony-seen.ts:163-181; ceremony-thinking.ts:45-66 and 107-121

What tells of a source can be judged by a stamp read after the words. The order list, stamps, list holds only at the first reading. After any act on the page, the first judging among them, the shell asks all three again at once (ui/shell src/instance.ts:198-207), and each stands as it comes; where the second list is slower or can't be reached, its old words stay beside the new stamps. A question whose words were changed meanwhile is then judged by its new version's stamp under its old words, and `thinking_moved` isn't answered. The judgment lets those words open to the public.

Breaks: 98qhc1; ThinkingMoved of slice/case-signing; rule 18 of the package's CLAUDE.md and the comment at ceremony-seen.ts:174

## V9 (defect) packages/ui/case/src/ceremony-seen.ts:207-225; ceremony-prepare.ts:90-107; ceremony-sign.ts:251-280

No way on from `check_moved`, and none from a refused signature. The check, the prepared case and what the key would sign are asked as the page opens and after an act that succeeded, never after one that was refused, and never by themselves. An owner whose 'prepare' is refused because something moved is told 'Run the checks again, read them, then prepare it', but the page has no act that runs them, still shows the old check, and sends the same `over` at each press. The same after signing_moved, not_held or case_checks_failed at signing: the old texts stand, ready to be signed. Only leaving the page or some other act helps, which nothing says. The drawing's 'Check again' was left out.

Breaks: cg6zej (Check before publishing); the act words of check_moved; the task's 'a refusal of an op with no way on'

## V10 (defect) packages/ui/case/src/ceremony-sign.ts:302-313 and 203-212; ceremony.ts:195

The way to the docket where a case's numbers are unsure is never drawn. The link stands where whatToSign is refused with `numbers_unsure`, a code whatToSign doesn't refuse with: its contract says that such a case is answered `ready: false` with a fault `not_publishable` whose reason is `numbers_unsure`. That branch (`refusedNow`) draws the rows with no way on, and the check before the first step sends the owner to Case ('Put this right on the case'), where nothing can settle it. The same goes for a document deleted as unlawful to hold, whose docket entry the fault names (`by`), which is not shown.

Breaks: ToSign and whatToSign of slice/case-signing; CaseFault of slice/case-checks ('an owner acts on the entry in the docket'); 9wmqq4

## V11 (defect) packages/ui/case/src/ceremony-shown.ts:204-258 and 78; ceremony-photos.ts:173-190; ceremony-seen.ts:107-121 and 211

Observations are taken for documents. `CaseChecked.documents` holds the case's observations too (grade `null`). In 'Its documents' each is called 'A document', leads to a document's page by an observation's id, and is told as 'Attested by your team alone' or 'Confirmed from outside the team'; and the page counts them under 'Documents: n'. They are also asked of heldDocument, which refuses them, so in 'Photos' `isWhole` is false for every case with an observation: 'Not every document of the case could be read, so there may be more photos' stands for good, and 'This case carries no photo' is never said.

Breaks: DocumentShown of slice/case-checks ('null for an observation'); heldDocument of intake/review; 9yzbj1; jnt858

## V12 (defect) packages/ui/case/src/ceremony-photos.ts:173-190; case-seen.ts:158-159

In a case with more than 200 documents, photos past the 200th are left out and 'This case carries no photo' can be said. `heldEach` reads the first 200 alone, and `isWhole` looks only at those read, not at whether some were never asked for. Every photo is wanted until it is looked at, but one already marked is wanted no more, and is then listed nowhere for a wrong mark to be seen.

Breaks: jbyp51 (the step lists each photo the case carries); 9yzbj1

## V13 (gap) packages/ui/case/src/case-home.ts:276-298

`unheaded` of what was found in a document is never shown. homeDetails answers where figures may be telephone numbers under a heading that nothing read, which the member has to look at; the screen shows `unread` alone. A member who sees 'Nothing was found' is not told where the search was unsure, and signs off a document that may print a person's number.

Breaks: HomeDetailsShown of slice/case-evidence; vkn739 and vdyj3p; 8ghvb1

## V14 (gap) packages/ui/case/src/ceremony-notices.ts:118-128 and 190-200

Something only the owner can judge is told without saying of what. The notice `judge_by_reading` names the document or the finding in `what` (a signed account, an observation, the words of a document, how a source knows, a claim). The row looks for `document` and `finding` on the notice itself, where they aren't, and the detail gives only the kind and a number. An owner with several unnamed sources reads the same line several times and can't tell what to read before signing. `name_in_small_letters` leaves out where the name stands, too.

Breaks: tk2hrm ('is shown to the publisher before signing'); OnlyAReader of slice/case-checks

## V15 (defect) packages/ui/case/src/docket-sign.ts:311 and 411; words screen.docket.entry-text-says

The text shown is not the text signed. The page shows `prepared.text` and says 'This is exactly what is published and what your key signs', and the key signs `prepared.statement`, another text (the case, the entry's number and the text's digest, in the docket's namespace), which is shown nowhere. The ceremony shows each such statement.

Breaks: 28se92 and pgs9qk; EntryPrepared of slice/docket-signing; rule 21 of the package's CLAUDE.md ('signed as the very text shown')

## V16 (defect) packages/ui/case/src/docket-owed.ts:97-150; docket-filed.ts:193-232; docket-sign.ts:128

A document chosen in one form is taken into another. The search and the choice (`memory.looked`, `memory.document`) are one for the whole page. 'File something on this docket' stands open always; if a member found a document there and then opens 'Disclose it on the docket', the disclosure already has that document, which nobody chose for it and which would be published with it for good; and one looked for under a disclosure stands chosen in the filing form.

Breaks: jszacq Nothing is preselected

## V17 (defect) packages/ui/case/src/docket-filed.ts:268-277; docket-seen.ts:126-140; docket-stating.ts:59-78

What a member has typed under 'File something on this docket' is lost without a word when they open anything else there. 'File it' and 'This is not what it says' on something sent, taking up a suggestion, and closing either, call `closed()`, which counts `done` up, so that every field of the filing form has a new name and is empty, and its choices and its document are gone. So too once an owner signs any entry on the page.

Breaks: The task's 'words typed that a refusal or a redraw loses'

## V18 (gap) packages/ui/case/src/docket-owed.ts:515-530; docket-sign.ts:201-235

Which document is to be deleted for good can't be told among several with no title: each stands in the menu as 'A document', and what is told before signing names only the editions and findings, not the document or its fingerprint (`from[].material` is not shown). An act that nothing undoes is chosen blind.

Breaks: 693q64 (told what goes before the owner acts); DeletionTold of slice/docket-signing

## V19 (defect) packages/ui/case/src/review-file.ts:34

The stamp of a file that leaves the team gives the team's display name in place of its short name (`team.displayName ?? team.slug`).

Breaks: j4vjy6 A display name is always shown with the slug, never instead of it; s51j82

## V20 (gap) packages/ui/case/src/review-file.ts:20-27, 51-64 and 80-110

The file's readable part leaves things out and doesn't say so, though the copy on the screen does. A sentence framed by a declared bias isn't marked (`framed` is dropped); a part that began as the assistant's draft isn't labeled (`began`); a statement of what was left out that was expunged reads 'Nobody has said yet what this case leaves out' (`removed` isn't looked at), and other expunged parts, parts nobody wrote and findings that weren't drawn simply aren't there; an axis that is undetermined is skipped in a finding's letters; what the case has to disclose, whom it names, which findings' evidence is absent and what couldn't be drawn are not in it at all. Only the raw JSON at its end tells.

Breaks: 872ndz (as complete as a publication can be, and names what is missing); vkwbhb (framing marked in the text); 0xnnfv; 8ghvb1; tnxf4b

## V21 (defect) packages/ui/case/src/case-findings.ts:139; case-documents.ts:31; review-said.ts:73, 174 and 181; review-sharing.ts:73; ceremony-photos.ts:101; sold-text.ts:56, used at docket-filing.ts:155-158; case-writing.ts (saving), used by the tensions on the ceremony; case-home.ts:339 for a member who is no owner

The record says that a member was told what a court can reach where nothing was shown. `told(view, op)` sends told_of_court with the act; for these ops no `courtOver` for that op is drawn on that page (draw_review_copy, leave_out_of_case, record_review_reading, discard_items, revoke_review, withdraw_photo_mark, say_sold_text on Docket, write_case_draft on Review copy and in the ceremony, check_home_details where the reader is no owner). The member is then never told of that kind of act, since it counts as told.

Breaks: 6skcb0; toldOfCourt of kernel/instance ('Called once the words stood before them, never ahead of it'); rule 9 of the package's CLAUDE.md

## V22 (gap) packages/ui/case/src/review-shown.ts:291 (draw_review_copy); case-documents.ts:40 (ready_evidence); ceremony-thinking.ts:107 (judge_thinking); ceremony-prepare.ts:216 (settle_prepared); imported-bringing.ts:108, 134, 304, 389, 395 and 430; imported-edition.ts:111, 396 and 578; imported-lens.ts:304; imported-docket.ts:127-147

Other acts that aren't public show no notice of what a court can reach and record nothing: drawing the evidence on Review copy, though the same act on Case records it, asking again for what confirms the documents, judging the project's thinking, settling a prepared case, and everything by which another team's case is brought in, checked again, completed, watched or done again. Flagging and accepting on the same page do show it.

Breaks: 6skcb0 (at the first non-public act of each kind)

## V23 (defect) packages/ui/case/src/case-tensions.ts:247-275; case.ts:201 and 225; ceremony.ts:256-264

An owner gets refusals where every other member reads the draft. checkCase refuses a draft that was published or set aside. On Case, 'What it has to disclose' of a published draft, and that and 'What it still needs' of one set aside, then hold only the refusal for an owner, while a member who is no owner sees the contradictions as the copy has them. In the ceremony of a draft set aside the same refusal stands again under strength, tensions, documents and sources.

Breaks: 1xppq4 (it must show the disclosure of each contradiction); 9wmqq4

## V24 (gap) packages/ui/case/src/case-tensions.ts:189-245 and 270-271; words screen.case.tensions-owners

A member who writes the draft but is no owner can't write the team's words on a contradiction: `asDrawn` offers no explanation field, and the page says only that an owner acknowledges. The words on what is disclosed are a part of the draft like any other, and writeDraft takes them from whoever joined and holds contribute; that member may only take one out.

Breaks: w2wh7f Anyone with edit permission writes a draft; writeDraft of slice/case-drafts

## V25 (gap) packages/ui/case/src/case-suggested.ts:281-284

Removing a proposal or a kept version for good on Case drops the answer that the inbox still holds the same words (`stillInInbox`): the callback ignores it. On Review copy the same act says so and leads there. Words that may not be held then stay in the inbox with nobody told.

Breaks: expungeFromDraft of slice/review-copies; 9vk4q9; tnxf4b

## V26 (gap) packages/ui/case/src/docket.ts:75

On the docket of a published case, a member who may not see its project (hidden) meets, above everything, the refusal that there is no such project, as though the page had failed. The project's name and what is an owner's are rightly left out; the refusal of that inner read says nothing they need, and tells them that a project is kept from them.

Breaks: yw3b6b; contract of docket (every member may read and file)

## V27 (gap) packages/ui/case/src/ceremony-shown.ts:120-140 and 287

In the ceremony the sentences of what is left out and of the bias are shown without how each is stated: an opinion, commentary, or a sentence framed by a bias reads as a fact, where Case and the review copy mark it. A part that was expunged reads as 'The draft doesn't say yet what the case leaves out' and 'The publisher hasn't said yet'.

Breaks: j08amc; vkwbhb; tnxf4b

## V28 (standard) packages/ui/case/src/ceremony-sign.ts:234-236

The line above the signature runs two sentences together: 'You sign as ana The public page gives the key that signed...'. Docket's same line has the period.

Breaks: cg6zej; the design's text

## V29 (standard) packages/ui/case/src/parts.ts:68; case-asked.ts:28-34

Any address of the form /app/case/<id> that is no PROJ- or DRAFT- id, a case's among them, is taken for a request put to the member: the page is headed 'How a case names you' and refuses that such a request exists, with no way to the case or to one's projects.

Breaks: The task's 'a page opened by an address that names a thing of another kind'

## A1 (gap) packages/ui/case/src/case-credits.ts:106-122

Choosing how one is named can't be done on a phone. The act is given `forGood`, so the shell weighs it as one that can never be undone and only says to finish it on a larger screen (the owed page names this as a tradeoff). But the choice can be made again until the edition is published, and it is asked of members who may take no part in the project; one who has only a phone can't answer, and the case waits for them. What the canon asks for is the full dialog with its warning, not that weight.

Breaks: 3hdj5a (a member does everyday acts on a phone); 9xr2xx; chooseCredit of slice/case-evidence (rung: reasoned)

## A2 (gap) packages/ui/case/src/imported-seen.ts:99-100 and 120-124; imported-findings.ts (accepting)

A finding of an edition with more than 1,200 gaps, whose gaps aren't all among the first six pages, can't be accepted by any way the team has: the page says so, but offers no reading on. The contract promises that the team accepts what recreated once each gap is spoken to, and importedGaps gives every page, and the gaps of one finding by its name.

Breaks: contract.ts (importedCase: 'accepts what recreated ... once each gap is spoken to'); hb48e3; importedGaps of slice/import

## A3 (defect) packages/ui/case/src/case-mending.ts (howTheyKnow and mending: case "how_they_know"); docs/engineering/slices/port/owed/ui-case.md, "What an op offers"

What an owner said of how a withheld source knows can be neither seen, changed nor removed once it is said. The form is drawn only while the case still wants it; after the first answer the want is gone and the form with it, though a later answer takes the earlier one's place, and the words are shown only in the prepared text. An owner who reads there that their words tell who the source is has no way to say it otherwise on any screen, and expungeFromEvidence, which removes such words for good, is offered nowhere. The owed page gives as the reason that no read shows them, but no notice was raised for that read.

Breaks: c9t9tb; 877fx6; 9vk4q9; sayHowTheyKnow of slice/case-evidence ('a later one takes its place'); BUILDERS.md, rules 6 and 7
