# ui/question, blind check

**V1** (defect) packages/ui/question/src/seen.ts:679 (readingShown), question.ts:121

At /app/question/<q>/<project>, where the version the project stands on was expunged (or can't be read), readVersion refuses and the refusal takes the place of the whole body. Everything under the head is gone: evidence, strength, 'Needs a second look' (which would say version_expunged), the conclusion with 'Withdraw', standing on another reading, concluding again, and the 'Reading shown' menu by which another could be chosen, since that is drawn inside read(). The comment says 'unless the member chose one', but nothing is left to choose with. Probed with test/given.ts: a stance concluded on a version that is refused offers no act at all. Remedy only by the team's address, where the project can neither withdraw nor stand elsewhere. Also after a reading the member chose is refused (expunged meanwhile), the menu to leave it is gone.

Breaks: slice/citing expungeFromQuestion ('A project that stood on one stands on nothing it can read, and is told'); LookAgain cause version_expunged of slice/project-stances; 0cca4v, vcecev (Withdraw the conclusion; Stand on a reading), 9yzbj1; contract.ts 'the reading it stands on, and what it concluded'

**V2** (defect) packages/ui/question/src/second-look.ts:131 (forProject) with concluding.ts:236,209

`conclude` settles 'the causes they were shown', by the stamp sent as `seen`. The screen always sends stance.lookAgain.stamp, but draws those causes only where stance.conclusion !== null, and only inside state(view.readings.moved). So a project that is open and stands on a reading under which something moved (version_not_accepted, question_set_aside, a finding cause: foundOn runs for any stance, look-again.ts:161) is shown nothing, is told 'Nothing that could be read here has changed' where the team's list is empty, and concluding closes those causes as looked at. The same where reevaluationOf is refused or still coming: the project's causes aren't drawn and their stamp is sent. Probed: open stance with cause question_set_aside gives only screen.question.moved-none.

Breaks: slice/project-stances conclude ('the stamp of what they were shown to look at again, or null where they were shown nothing'); a7tmjt, z5zsfd, rmtb4v

**V3** (defect) packages/ui/question/src/strength.ts:234-245

In the strength box the badges are the project's own letters (stance.reading.strength), but the sentences under them (weakestOn, unratedOn) are made from the team's strength. Where the two differ the box contradicts itself: badges A/A over 'Capture is B because of …', 'Connection is C because of …'; or a graded connection badge over 'Connection is unrated, because nothing that supports the answer carries it'. Probed for both. The sentence project-reads-otherwise speaks only of the letters beside each thing cited below, not of these, and the mark's explanation (`weakest`) gives the wrong letter too.

Breaks: yw3pf5, 4kcqa8, 5ptd22, w0jrwn; package rule 5

**V4** (defect) packages/ui/question/src/legs.ts:161

A leg that is `undetermined` on capture and connection (inherited, unread, depth_reached …) has no badge, and its row's mark is then gap('unrated'). Unrated and Undetermined are two answers; the row says the wrong one, while the folded part says Undetermined. A leg counted on one axis and undetermined on the other shows the one badge alone, with nothing that the other can't be told. Probed: both axes undetermined gives mark.gap.unrated on the row.

Breaks: 8ghvb1, j3jp1x, cbck84 (neighbors visibly different), vcecev 'unrated and undetermined stated'; package rule 6

**V5** (defect) packages/ui/question/src/relies.ts:197-252

relying() takes an unread readPublishedFinding for no published case: `?? []`, and isWhole/isUnread look at drawings and resting alone. A question with publishedIn non-empty whose published page is refused, unreached or still loading reads 'Nothing you can see relies on it.' (probed). `page.next` isn't looked at either, so more than 50 editions are cut without a word there.

Breaks: 9yzbj1, rmtb4v, xy94zf; package rule 18

**V6** (defect) packages/ui/question/src/working.ts:606

bearingOn returns null both where no lens is in force and where statementsBearing was refused (`lens_untold`: the lens cannot be read now) or not answered. That a statement of bias may bear on what is cited then reads as none, though the comment above says 'or that this can't be told'. Probed: bearing refused leaves no word of it.

Breaks: 9yzbj1, rjh0x2, rmtb4v; statementsBearing's LensUntold; package rule 7

**V7** (defect) packages/ui/question/src/citing.ts:158-170 (passages), 143-157 (content), 426-430 (nameShown), 268-272 (pieces to choose)

Words found to be cited are shown bare. PassageHit carries `machineRead`, `says: envelope` and `hidden`, ContentHit's piece the same with `wordsWider`; all are dropped, in the list, once picked, and in the menu of a document's passages. A member picks and cites text a machine read from a picture, or text of the envelope, as if it were the document's own print. ui/find says each of them on the same hits (saidOver, packages/ui/find/src/parts.ts:243-251).

Breaks: 0xnnfv, nzhmby, pzyr5w; ContentHit's comment ('whoever shows it says that some may stand outside')

**V8** (defect) packages/ui/question/src/concluding.ts:75 and 147, with targets.ts:293 (quoted)

'These words become the answer, as they stand:' shows the claim through quoted(), which cuts at 400 characters; a claim may have 2,000 (TEXT_MAX.claim). The member adopts, word for word, a claim of which up to four fifths was never shown there. The same function cuts the rule, the act and what bears on it in office.ts:92, where a limit or an exception can stand behind the ellipsis, though slice/citing already gives no words where they are too long to stand beside others.

Breaks: s8y2p6 ('a value a member never saw does not enter the record under their name'), ghfdbc (side by side, with what bears on it), gqpn6w

**V9** (defect) packages/ui/question/src/relies.ts:200-219, seen.ts:277-307, accounts.ts:539

No tension mark stands where two projects' conclusions, or two readings, stand together. The projects that draw on the question are listed with their conclusions one under another, but marksOn is asked only for the project of the address; as the team's no `conclusion` side is asked at all. Readings are listed with their claims and no mark, being asked only for the one shown. And of the question's own conclusion the claim's marks ARE asked (claimsWith) and drawn nowhere while the question is shown as it stands now: concluded() and head() never call tensionsOn. So two projects' conclusions that can't both hold read as side by side and in order.

Breaks: vcecev ('A tension mark wherever two conflicting points sit together (…, alternative versions, two projects' conclusions)'); 8hjqyh, 6nq9zr

**V10** (gap) packages/ui/question/src/tension.ts:79,91-94

What a member already told apart still has the 'In tension' mark: `qualified` and `explained` are drawn by tension(word), while ui/document's markShown (cited.ts:128-135) draws them without it. A named difference clears the mark. Of the difference only `said` is shown; `difference.words`, the member's own account of how the two differ, is dropped, so where `said` is null the row says 'Holds in part' and nothing of how.

Breaks: 8hjqyh ('a named difference … clears it'), 2v9g0g's group 0qx727 (each mark has one form and looks the same on every screen), SideMark of slice/contradiction

**V11** (defect) packages/ui/question/src/changing.ts:320

In dividing, each new question's 'About' has every subject ticked beforehand. No record holds these as chosen for a question that doesn't exist, which is what the field's `held` is for (ui/shell FieldOptions). A member who only writes the words ties each part to every person and body. (accounts.ts:363 likewise ticks every thing cited for a new reading; there the page at least says that it starts from the one shown.)

Breaks: jszacq ('Nothing is preselected'), s8y2p6; qrbnq1 (an authored act, never automatic)

**V12** (gap) packages/ui/question/src/strength.ts:177-178

Where the project's stance is refused or not read (and always while it is still coming), againstBar says 'The project's bar is held against the reading that the project stands on, and this is another.' Nobody knows that it is another. Probed: stance refused, question as it stands now, gives bar-other-reading.

Breaks: 9yzbj1, 8ghvb1; yw3pf5

**V13** (gap) packages/ui/question/src/accounts.ts:186-206, 235-283

A suggested reading is accepted from the list without what it cites: only its name, description, claim and a strength are shown, and neither the passages nor their number nor a way to show them stand beside 'Accept this reading'. The drawing has them ('It rests on 2 passages: …', mock-screens.js state e). The member's act writes legs under it that they were never shown.

Breaks: s8y2p6, b386fv, nzhmby; the drawing of question, state e (item 471)

**V14** (gap) packages/ui/question/src/doing.ts:329-330

A suggestion that the question refer to a step already there says only that it is one, and why: which step (`proposal.step`), its work and who does it are not shown, and it can be accepted all the same. A suggested step can be taken up only as proposed: acceptStep takes `edited` and `own words` too, and the screen offers neither.

Breaks: b386fv ('takes it up as proposed, takes it up edited, or writes their own'), s8y2p6, ddebj4

**V15** (gap) packages/ui/question/src/accounts.ts:235,279; doing.ts:481; hunches.ts:587; waiting.ts:241; seen.ts:511-513,542

Open suggestions are read as the first 200 of the whole team's (readings, steps) and filtered here. One beyond those, or any while the read is refused or not answered, leaves a reading 'nobody has decided on it yet' with no act and no word why; suggested steps, suggested hunches and what a machine suggests of held material then vanish without a word. A failed read reads as none.

Breaks: 9yzbj1, xy94zf; package rule 7

**V16** (gap) packages/ui/question/src/changing.ts:420-453

'What this touches' counts 'Steps toward an answer that are not done yet: N' from the first page of 50 steps, and lists what rests on the question from the first 200 legs, and says of neither that there is more (`next` is ignored). A cut list is given as the total just where the member decides by it.

Breaks: xy94zf, vcecev ('shows what it touches')

**V17** (gap) packages/ui/question/src/office.ts:129-146

The search for another office takes 50 names and ignores that there are more: the one meant may be missing and nothing says so. An empty answer is likewise 'none found'.

Breaks: xy94zf, 9yzbj1

**V18** (gap) packages/ui/question/src/strength.ts:246, concluded.ts:177-226, seen.ts:570

What bias statements a project applied to its own reading (ProjectReading.applied, idle) is read and shown nowhere, so where a project's letter is lower for one, no part of the page says by what. The sentence given for the difference names another cause alone ('It reads the findings beneath by its own answers'). Of the question's own conclusion the statements recorded with it (`applied`) aren't shown either, nor that it can't be told whether the reading still says the claim (`adopted: null`).

Breaks: e0bzrd, vcecev ('what it was capped from and why'), 4kcqa8; sda1e6 for `adopted`

**V19** (gap) packages/ui/question/src/head.ts:308-337

An expunging in the history says who, when and why, and not on what ground, though QuestionAct.ground gives it for just this.

Breaks: 2tmbhk, 9vk4q9; expungeFromQuestion ('a tombstone that says which act, on what ground, by whom and when')

**V20** (gap) packages/ui/question/src/concluded.ts:101-120

In 'What this project decided on it before' a conclusion is shown without its answer on an office and without its comment, both of which ConclusionEntry keeps. Once a conclusion was withdrawn or made anew, what was answered earlier can be read nowhere, also not that it was withheld or never asked.

Breaks: vcecev ('each project's history of conclusions'); ghfdbc, 904-against-an-office.md ('ConclusionEntry keeps it with who and when')

**V21** (gap) packages/ui/question/src/working.ts:407,419-488

newerCopiesNoticed also tells of the leg's own document read again, for which narrowing/adopting and keeping close the notice. The screen looks for notices only among newerCopiesOf's newer documents, so such a notice is never shown, and can be answered by neither act; nor can one of a copy beyond those compared (`more`). A refused or unanswered read of the notices is silent, and takes 'Keep' away.

Breaks: x3v5c1 ('Either act closes the notice'); adoptNewerCopy ('or its own document, read again since'); 9yzbj1

**V22** (gap) packages/ui/question/src/legs.ts:134-174, strength.ts:233-244

A click on a grade in the strength box doesn't highlight the leg that sets it: a tag on the row stands in its place. The canon asks for the click, and wins over the page's own account of the difference in ui-drawings.md.

Breaks: vcecev ('a click highlights that leg')

**V23** (gap) packages/ui/question/src/relies.ts:296-327

What was taken from a published edition since (`removed`) and that something later of the case may be missing (`laterMissing`) are given by readPublishedFinding 'for whoever would cite it or build on it', and are said neither beside what the case froze nor on a leg that rests on that edition (targets.ts:440).

Breaks: 693q64; FindingPage of slice/public-read

**V24** (gap) packages/ui/question/src/legs.ts:223, question.ts:67

A question with nothing cited is drawn otherwise than its drawing (state c): that has 'Next: bring in a source' with its three ways, first on the page. Here a new question shows the empty box, 'Nothing cited supports it yet', and every later section, with the ways far down. ui-drawings.md doesn't name the difference.

Breaks: item 471; the drawing of question, state c

**V25** (standard) packages/ui/question/src/grouping.ts:59-62

The name that a set of reasons begins with, 'Reasons 1', is English written in the package. A member reads it, and it can't be translated or made clearer with the others.

Breaks: 19f91f (emxdxn): words are bound through edge/words

**V26** (standard) packages/edge/words/src/words/screens.ts (screen.question.*)

Sentences written twice: limited-cite-yes is word for word screen.document.limited-cite-yes; project-history-more and relies-more are one sentence under two keys; unread repeats screen.members.pauses-unread/screen.money.unread.

Breaks: the task's own rule (a sentence written twice); emxdxn

**V27** (standard) packages/ui/question/test/concluding.test.ts:80

The test that a member is told what a reading still holds as a hunch cites gy0ky6 (a hypothesis, a lead, a theme and an opinion are never legs), which it doesn't prove. A hunch here is a leg. crekvg or 45sfcp governs.

Breaks: jjnbmj, c5whws

# From the builder's account

**A1** (gap) packages/ui/question/src/seen.ts:394,412, relies.ts:174-181

From the account ('themes of the first 25 documents, once asked'): the page doesn't say so. Where more than 25 documents are cited, or a document has more than 200 connections, 'Nothing cited here is in a theme yet' can be false, and a list that isn't empty reads as whole: neither `next` nor `truncated` of connectionsOf is looked at.

Breaks: 9yzbj1, xy94zf, rmtb4v; rule 7 of BUILDERS.md

**A2** (gap) account.md, 'For whoever lands it'; packages/ui/question/src/seen.ts:513,542, targets.ts:145-173

From the account: openSuggestedVersions and openStepProposals take no question, and slice/import has no read by an edition's own id, 'No notice was raised for these'. Both are lacks of a package beneath that let this screen's promises fail (V15; and a leg on another team's finding costs a request for each case held at every drawing, and can't be told beyond 200 cases). Such a lack gets its notice at once, and no way round it is built.

Breaks: BUILDERS.md rules 6 and 7; the task's point (3)

**A3** (gap) packages/ui/question/src/working.ts:536, edge/words screen.question.bias-project

From the owed page (`applyInProject` is given to no act of a screen): at a project's address, under a statement of that project's own lens, the row says 'That project applies it to its own reading', and there is no act by which it can, there or on any screen. The member is told of something nobody can do.

Breaks: rjh0x2, e0bzrd; the task's 'anything offered that waits', and its point (13)

**A4** (standard) packages/ui/question/package.json, packages/ui/question/src/ops.ts:24

From the account: @civicsmith/ui-feed is imported (for the types of askForCheck and checksOf) against what its own contract says of who may import it. The precedent named, ui/interface, is the composition of the screens and not a package of screens. Its contract is to be changed by a notice, or the ops' types taken otherwise.

Breaks: 5nqts2 ('nothing imports them'); the contract of ui/feed; pg6v0z
