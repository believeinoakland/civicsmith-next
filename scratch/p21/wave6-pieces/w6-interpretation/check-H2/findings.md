# H2: "interpreting a part", "readings a machine proposes, and readings members state"
(paths under packages/intake/interpretation)

H2-1 defect src/asking.ts:103 (interpretCited), src/landing.ts:80, src/turns.ts followUse
 A part cited while its document is out of use never gets the kind agenda_files. textStands refuses, so `type` is null and keepPart
 (parts.ts:54-60) leaves agenda_files out; keepAgenda, the only thing that adds it later, is called by landKind alone. Where the
 agenda was read before and is put back in use without another reading (a scan again that clears it), followUse only sets parked = 0.
 names and dates are done, agenda_files is missing until somebody asks again or it is read again.
 Contract: table before PART_ASK_ID ("A part has the kinds it can have from the moment it is first opened, cited..."), interpretCited
 ("it waits while the document is held ... and goes on when that ends"). canon 6vd4ys, ekk9ac.

H2-2 defect src/drawing.ts:261-277 (drawDates)
 The reasons are given to substrate/time one after another, oldest first, and the first refusal throws out of the loop. One reason that
 time refuses for good (a finding whose edge to the document no longer stands: `document_not_requested`, as the case at
 test/workers/parts.cases.ts:185 shows of such a finding) so keeps every later request and finding from ever getting its dates: three
 tries, not_done, and each new ask begins with the same dead reason. After a reading again all dates_given go back to 0 (landing.ts wake),
 so also those served before lose theirs, and the old dates are not marked, since markGone comes after the loop.
 Contract: table row "done, asked for again: its dates are owed until they are given for it too"; interpretCited "so none is lost". f49wsh.

H2-3 defect src/drawing.ts drawDates with src/turns.ts:145-160, 215-222
 dates that are `done` and owed to a new reason are run as `done`; three refusals call endsUndone, which makes the row not_done and
 wipes `found`. Contract's table: done, asked for again -> done, the dates owed until given; state.ts: "the part is `done` throughout".
 No row goes from done to not_done but by a new reading.

H2-4 defect src/turns.ts:181, src/links.ts:52,73,88,136
 A document that goes out of use while its file or its links are read ends as Unanswered("document_not_in_use"/"file_not_in_use") and
 not as NotHeld: a try is counted, the claim stands 20 minutes though it may be released at once, and the third time the part is told
 not_done with that code. Run.give (running.ts:72) asks text() again before it throws; these don't.
 Contract's table: "while a run is at it ... it goes out of use -> waiting; ... no try is counted".

H2-5 defect src/turns.ts:225-238, 154-160 (runParts, taken)
 `due` holds all kinds of a part as read before the first await. The second and later kinds are taken by an UPDATE without a look at the
 row: a claim that an overlapping execution took meanwhile is overwritten (it then finds itself NotHeld and its work is lost and done
 twice), a kind it has ended is run again, and with stale tries >= 3 a kind `done` meanwhile is made not_done `reader-ended`.
 canon c4p7nt (takes a claim; the one that loses yields), amzw46; startInterpretation "Each takes a claim ... before it begins".

H2-6 defect src/proposed.ts:177, src/values.ts:44 (textsIn)
 A telephone number stated or proposed as a JSON number in a fact ({"phone": 5105551234}) is taken: only strings are judged, while
 contactFinder reads "5105551234" as a phone (probe). It is then held in stated_text and exported.
 Contract NamesRefused phone_in_text ("A key, a label, a fact ... whatever the thing"); vkn739 ("not into rows, extracted fields").

H2-7 defect src/filing.ts:183-190
 Where any link of the part is unread or can't be placed, nothing is marked as no longer given. For a web agenda every link after its
 last number's line is such a one (agenda.ts), so its memberships are practically never marked: a link that moved from item 4 to item 5
 with certainty stays recorded under both. Contract InterpretedPart: "each ... membership the new reading no longer gives is marked so ...
 but for one at a place whose text the document's reader was not given whole this time". h9qzv4, s4czbj.

H2-8 gap src/filing.ts:121 (basisOf)
 Of a PDF's agenda a membership is given with the link's own rectangle as basis and nothing else; the item that itemsOf worked out is
 dropped. FileMembership holds document, file and basis, so nobody is told of which item the file is, only that the agenda links it; and a
 link that belongs to another item in a new reading keeps its mark (`rect + address`) and is no change.
 Contract InterpretKind agenda_files: "which of an agenda's files belong to which of its items". ypddrk.

H2-9 gap src/filing.ts:153
 For a part that is a rectangle or a run of a page, every link of that whole page counts as the part's (`elementOf(at) ===
 elementOf(run.place)`): `found` and what is recorded are of files outside the part.
 Contract InterpretStands ("how many ... files it found"), ekk9ac (what a member opens, cites or asks for).

H2-10 gap src/turns.ts:176-182 with src/cells.ts:108-138
 `cells` never says place_gone. A table that the document no longer has (or a citation taken before the document was read, for which no
 place could be judged) ends `done, found 0`, while names of the same part say place_gone.
 Contract InterpretStands: "the document no longer has that place since it was read again (`place_gone`)"; 6wqsfr, ksyp4z.

H2-11 gap src/turns.ts:93, 299
 The order goes by PART_KIND.since, which for `done` dates owed to a new reason is when the part was done. Asked for again after a day,
 it counts at once as having waited over a day and goes before an objective's gap and before everybody who waits longer.
 Contract startInterpretation (order of work); pnt2q9, n8zqgv.

H2-12 gap src/bearing.ts:22-49
 A word that more than half of the parts hold, and any of two letters, is passed over, silently: a question about "budget" over a budget
 is answered with an empty list, and `words` leaves such words out. Contract proposedParts: "answers the parts of the document that hold
 its words, those that hold the most first"; PartProposed.words "the words of the question or project found there". Nothing says it.

H2-13 gap src/proposed.ts:105 (gradeOf)
 B is earned by any key that stands in the quote, so a machine that sends a bare name as key ({key: "Jane Doe", label: "Jane Doe"}) gets B
 for a name. Contract NameGrade: "`B` where the document's words hold an identifier, `C` for a name"; ex1kd2. (Same at acceptReading:
 proposals.ts standsBehind.)

H2-14 gap src/stated.ts:237 (inUse), 247, 300; src/saying.ts:144
 Of a document whose bytes were altered and are sound again and not yet read anew, statedReadings, withdrawStated and documentsNaming
 tell the stated names with their quotes, which were held to the text of nobody knows which bytes; an open proposal's is withheld in the
 same state (proposals.ts isTold). Contract head: "Nor does one whose bytes were altered and are sound again, until it was read anew:
 what was found, or drawn, before `soundSince` is given by no item here."

H2-15 defect src/running.ts:185 (partRead `holds`), src/drawing.ts namesIn, drawDates
 A rectangle of a page that an engine read is told as naming nothing though a thing stands in it. intake/text gives of such a rectangle
 the lines inside it, whose places have rectangles; a reader's things stand at the page. Neither `own.has` nor extentCovers(rectangle,
 page) meets it. Probe (probe/probe.cases.ts `rect`): a scanned agenda with lines, a rectangle over the line 25-0457: names
 {done, found 0}, dates and links alike, `givenAll` true. The same rectangle on a page with its own text answers found 2, the item
 outside it counted too, since the whole page's unit is what is given.
 Contract InterpretStands ("could not be done ... never told as none found"), Named ("a thing in its document [is found] by its places"),
 InterpretKind; ksyp4z, 6wqsfr.

Probed: H2-1 (held by a scan, cited, released by two members: names and dates only, contentOf says meeting_agenda, openPart then adds
agenda_files); H2-2 and H2-3 (a request done; a finding time refuses; a second request: not_done document_not_requested, drawnFor holds the
first request alone); H2-6 (accepted as a number, refused as a string); H2-13 (grade B).

From the earlier readings of acquisition: 2-H2-3 (no_text of a picture) , 2-H2-1/3-H2-1 (stretches), 2-H2-2, 1-H2-2, 1-H2-3, 1-H2-4,
1-H2-7, 1-H2-8, 3-H2-4, 3-H2-6: not met here. The like of V1 on d4a9d848 (a rectangle of items): H2-15.

## From the account
H2-A1 gap src/resolving.ts:67-71 (account, 40)
 A stated name whose place has no words as its turn comes is left out and the whole reading is unowed for good, so it is never resolved,
 also when the document is read again and the words stand there. It goes on being told `resolved: false` with nothing owed.
 Contract acceptReading ("names being then resolved as an interpreted part's are"), interpretationRebuild (names of one not withdrawn are
 given to substrate/entities when the document is in use); t6kyg6.
Points 8, 24, 28 and 38 of the account are H2-6, H2-8, H2-12 and H2-14; the reasons given don't change them.
