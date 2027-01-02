# Item 1402: addresses, phone numbers and email addresses are kept, and published only where public already and material

Read at origin/main 36f66183b0 (1 January 2027). Read only: nothing run, nothing folded, raised or closed. Item 1402 itself is on main since (d7d9c93ed4). **Lines are estimates, tests included. Suites: "N packages depend on it" is counted from `package.json` and is the most that can be due; the build cache goes by contract item and will name fewer.** Paths are under `packages/`.

## In short

- **Order matters more than size.** What is published is clean today because addresses and numbers are dropped on the way IN. Two ways out have no check of their own: a cited register row goes into a case with its cells as they were kept (`slice/case-checks/src/materials.ts:200-212`; `itsWords`, `persons.ts:59-70`, passes over `materials`), and a carried table is given with its rows. If keeping lands first, a donor's street and phone go out signed. The check at the way out comes first, or in the same landing.
- **Only registers lose anything for good.** "The file as served is known by its fingerprint and not held" (`slice/register-imports/contract.ts:737`). Everything else can be read again from the captured document.
- **(1 January 2027: step 0 is built. `detailFinder` of `found/jurisdictions` finds email addresses in a case's own words, members' accounts, a draft and a docket entry; in a document they aren't looked for yet. What follows was so before.)** **Email addresses have no finder.** `ContactPlace.is` is `phone` or `street_address`. An email address goes out today in a case's words, a docket entry, a draft and a document that wasn't public. Only `found/redaction` knows one, and only within a passage that somebody covered.
- **About 8,900 lines:** publishing 4,700, keeping 4,200; and 1,000 more for finding connections by a shared address and removing one detail (D, 6). Five contracts that it touches are all but full (limit 100,000 bytes): `case-facts` 4 bytes left, `interpretation` 4, `capture` 5, `filings` 13, `money` 159; `analysis` 383.

## A. The canon: 22 entries change, 11 were looked at and stay

*Found by searching the canon for the words; an entry that says it in other words can be missing.* "Detail" below is short for a person's home address, phone number or email address.

| Entry | As it stands | What it should say |
|---|---|---|
| `vkn739` (retitle) | "No import bulk-copies home addresses or phone numbers … No phone number of a person is taken from a source into Civicsmith's own data … Of a person's home address only the town, the ZIP code and the neighborhood are taken" | *Title:* A person's home address, phone number and email address are kept in the record, and published only where they were public already and are material to the case. *Text:* They are kept as the document states them, house number and street too, each cited, and seen by whoever may see the document. The town, ZIP code and neighborhood are worked out beside them. Bulk registers: as question 2 is answered |
| same, second part | "published in one place only: in the copy of a document that was public and itself prints them. The case's own words never give one." | Published only where both hold: it was public already, and whoever prepares the case says that it is material, with the reason. Until somebody says so it counts as not material. Where both hold, the case's own words may give it. Anywhere else it is covered, or holds the case back |
| same, goes out | The lists of an agenda's streets as an exception; an event's place as an exception; "a piece of its text, 32 KB at most"; "A member may keep a home address or phone number in their own private notes." | No exceptions are needed any more. What is worth keeping: nothing marks a street as a home where the document doesn't say so |
| same, added | nothing on email | An email address of an office or an organization, also one that a person has by their post there, isn't personal |
| `wj58gn` | "Home addresses and phone numbers are never rendered." | Home addresses, phone numbers and email addresses of people are never rendered: a rendering is for others to read, and has nobody to say what is material. (Stays stricter than the new rule) |
| `vdyj3p` (retitle) | "In a document that was public, a home address or phone number that it prints stays in sight, with nothing for a member to do" | In a document that was public too, each detail is covered in the case's copy unless whoever prepares the case says that it is material, and why. The case says that something is covered, and where the whole can be got. In one that wasn't public it is covered always. *If question 1 is answered so* |
| same | "The case's own words never give a person's home address or phone number, also where a public document prints it." | They give one only where a public document prints it and it is said to be material |
| `k8jkfx` | "a person's home address or phone number among them; one that was public is shown as it is" and "covered where the document wasn't public" | Add email; "covered unless it was public and is material". A public photo stays as it is (question 1) |
| `rjqgja` | "A document that wasn't public, with a person's home address or phone number printed in it, travels as a copy…"; "each row cited from it does, as a labeled extract in which nothing is covered, since the register was public" | Any document with such a detail that isn't said to be material travels as a covered copy; in a register row's extract a cell or part of a cell is covered likewise, and the extract says so |
| `6mfsp9` | "A person's home address or phone number that it prints stays in sight there too." | They are covered there unless material. Names, race and the like stay as they are (item 1207). Last paragraph, on a docket: the same |
| `razm7v` | "Where cells were left out of a register's answer as it came, the case states neither that answer's fingerprint nor its size" | "Where cells are covered in the extract…", with the same consequence |
| `3gq50j` | "every column and cell that is a street address or a telephone number, is dropped as the file arrives … Of a person's home address, the town, the ZIP code … are kept first" | They are kept with the row (as question 2 is answered). The neighborhood is still worked out here and never by sending the address anywhere |
| `n9s455` (retitle) | "Person facts are dated names, birth, death, locality, and a contact as a document states it, other than a phone number. A locality is … never a street address." | Person facts are dated names, birth, death, home address, locality, phone number and email address, each cited. Living in one neighborhood is no connection by itself; the same address, phone number or email address is support for one, beside other evidence |
| `b9k6ym` | "a name, a birth, a death, a locality" | Add an address, a phone number, an email address |
| `w57fr8` | "A telephone number or street address that may be a person's is left out of a cell before the fingerprint is made" and the next two sentences | The table is held as its source has it. What may be a person's detail is found as a case is prepared, and a table that holds one goes out only without it |
| `epffy2` | "takes street addresses and telephone numbers out of them, keeping where an address is" | "finds street addresses, phone numbers and email addresses in them, and tells where an address is" |
| `2scjq0` | "a street address or a telephone number stands … isn't given, unless that name or address was itself public" | Add email. Public and material are both needed in a case and on a docket. Letter and packet: as `qseb6s6g5` was answered (item 1405), built with the landing of P2 |
| `zs1b3b` | last sentence, the same words | Follows `2scjq0` |
| `yq4kcs` | "A response with a person's home address or telephone number in it, the sender's own too, is listed as received" | Add another person's email address; the sender's own: question 3 |
| `3m9ae9` | "can't stay in a document that wasn't public as Civicsmith itself finds" | "can't stay, unless it was public and is said to be material". Email is there already |
| `wzpvt6`, `8y34bx`, `jbyp51` | "a person's home address or phone number, as a photo of a letter shows it" | Add "or email address". Nothing else |
| `ks0v6g` | "a person's home address or phone number" | Add email, and "unless public and material" |
| `5871np` | "Neither carries the ties that members declared, contacts that documents state of people, …" | Contacts go along in both kinds of copy, as the other facts about a person do |
| `kf1hnz` | "Whether a published case may show such an address follows the rule for addresses printed in documents." | "follows the rule on people's addresses". The rest holds |

**Looked at, and stay:** `e9kx2j` (Timeline) says nothing of where an event was: no change; `jgsbj4` (a knocker's contact never leaves the inbox: it protects a source); `10edsg` (a member's own private matter: nothing of the private person is ever published, so "material" doesn't reach it); `84rg2b`; `01a54q`; `j328nb`; `8rmqvz`; `ew2jnz`, `2d7jtz` (the pattern to follow); `7bexns`; `p454x5`.
**Rulings to mark "since":** 400, 417, 444, 756, 1207, 1216 (A), 1218, and 1180 reading 10.

## B1. KEEPING: what is dropped or refused on the way in

"Lost": *for good*; or *back by reading again* (the original is held).

| Where | Does today | Change | Lines |
|---|---|---|---|
| `found/register-files/src/contacts.ts:85-190` `rowCutter`; `headings.ts:95` | Replaces each number by a mark, each address by mark + town, ZIP, neighborhood | Keeps the cell as written and answers the address's place beside it | 350 |
| `slice/registers/src/cells.ts:53-110, 155-192, 268-306`; `contract.ts:514, 1166` | Keeps the mark; `Cell.written` is `null` for a number | Cells whole. **Lost for good** for rows read so far, unless the site still has the file | 450 |
| `slice/registers/src/filter.ts:43-51`, `search.ts` | Finds by town, ZIP, neighborhood only | Search by address, phone, email | 200 |
| `slice/register-list/src/judge.ts:142-144`, `described.ts:59-61`, `asked.ts:509-560`; `contract.ts:276-290` `ColumnRole` | A phone column is refused (`column_is_contact`), an address column has one role | New roles `phone`, `email`; `address` keeps. Headings of email columns are read | 300 |
| `slice/register-imports/contract.ts:737-747` | "columns left out and rows not wanted are dropped" | Comment, counts of cells emptied; the import's choice by column (question 2) | 150 |
| `ui/find/src/registers-listed.ts:200-283`, `registers-cells.ts`, `registers-import.ts`; `edge/words` `find-screens.ts:412, 561, 585, 922, 937, 1121, 1168, 1324` | Hides phone columns; says that they are never kept | Offers them; words anew | 300 |
| `intake/interpretation/src/contacts.ts:18, 29, 158-262`; `reading.ts:224-241`, `meaning.ts:130-151`, `judging.ts:57-65` | Each thing a document names loses its numbers, and its streets but in agendas, minutes and staff reports; `leftOut` says so | Kept as printed. `LEAVES` goes up, so that documents are read again. *Back by reading again.* Most of it and of `beside.ts` (521 lines) goes | 450 |
| `intake/interpretation/src/proposed.ts:189-257, 329-340, 388-415`; `contract.ts:996-1008` | Refuses what an AI or a member states with a number or street in it, a cell of a table and a cleaned text too | Refusals go. Contract has 4 bytes left, and shrinks | 200 |
| `found/readers-civic/src/legistar.ts:46-95, 405-420`; `contract.ts:250, 300` | A person's email, phone, fax and address fields are never read | Read, as contact facts of the person, marked "the source doesn't say whether it is their home" | 300 |
| `found/readers-civic/src/roster/lines.ts:360-445`, `roster/tables.ts:95-145` | A roster's line loses email, phone, street | Reads them as fields beside the name. They must still be taken out of the name's words | 250 |
| `found/recognisers/src/content/types/staff-directory.ts:192-235, 299-330` | An entry's line loses them | Keeps the line | 80 |
| `substrate/people/src/people.ts:171-174`, `contacts.ts`, `declare.ts:78-97`, `tables.ts:88-108`, `listed.ts` | `phone_in_text`, `street_address_in_text`; contacts stand in a table of their own that is never exported | Kinds `home_address`, `phone`, `email` (the old `contact` stays readable); checked against the passage (`app/plane/src/in-text.ts:318-345`). **Missing:** the three kinds; that a locality was worked out from an address; the export class, with a migration | 550 |
| `ui/subjects/src/person-facts.ts`, `person-stating.ts`; `edge/words` `screens.ts:5518, 6946, 6950` | "No street address belongs here" | Fields for the three, and words | 250 |
| `substrate/entities/src/registry.ts:164-171, 193, 237`; `organisations/src/contacts.ts`, `lines.ts:198, 229` | A person's name, a line's title, a member's statement with one is refused | A name stays refused, as a mistake and not as a secret (the detail has its own field). Titles and statements are taken | 120 |
| `substrate/money/src/judge.ts:213-219`, `standing.ts:65`; `edge/words` `money-screens.ts:397` | A party's words, a source's words on a figure: refused | Taken | 80 |
| `substrate/datasets/src/leaving.ts` (whole), `said.ts:101`, `datasets.ts:138-219, 397-420, 906-912`; `dataset-forms/contract.ts:141-187` | Cells cut before the fingerprint; `contacts: not_personal` keeps a column | Whole. What a member said of a column becomes what the case goes by. A table declared again has another fingerprint; an old one stays as it is | 350 |
| `substrate/analysis/src/cell-contacts.ts`, `contacts.ts`, `workbooks.ts:475-500, 661, 974`, `sheet-names.ts:10-70`, `results.ts:221`; `analysis-proposals/src/proposals.ts:124-156`, `refusals.ts:31`, `model-uses.ts:51` | The same for workbooks, recipes and what an AI proposes | Whole. *Back by adding the workbook again* | 350 |
| `slice/answer-check/src/answer.ts:319` | What an AI proposes to keep is withheld if it holds one (`contact_given`) | Goes | 60 |
| `slice/export/src/lacks.ts:8`, `contract.ts:353, 368`; `tool/team-copy/src/take.ts` | Contacts of people stay out of every copy | Go along | 150 |
| `substrate/time` (an event's place) | Kept whole already | Nothing | 0 |
| Notes, questions, journal, documents' own text and its search | Nothing is cut there | Nothing | 0 |

**Keeping: some 4,900 written and taken out, net about 4,200.** Most due: `found/jurisdictions` 104 packages depend on it, `entities` 99, `money` 64, `organisations` 63, `analysis` 44, `interpretation` 34, `edge/words` 24, `people` and `datasets` 20, `registers` 10. Some 20 packages call the finder itself. If each package's contract changes only in refusals taken out, those that name the refusals are due.
**Already lost:** streets and numbers of register rows read so far. I found no note of a team that holds documents (I searched the handoff alone), so perhaps nothing real. What an AI or a member was refused was kept nowhere.

## B2. PUBLISHING: what lets one out, or covers it

| Where | Does today | Change | Lines |
|---|---|---|---|
| `found/jurisdictions/src/contacts.ts:218-262`, `contract.ts:985-1005` | Finds phones and streets | **A finder of its own for email addresses, not a third kind in `contactFinder`:** its callers write `${found.is}_in_text`, so a third kind would at once make seven packages refuse email addresses, which people's contacts take today | 200 |
| `slice/case-facts/contract.ts:774` `HomeDetail`, `:833` | `home_address`, `phone_number` | Adds `email_address`, and what a case says of one that it gives: the detail, why it is material, where it was public. **4 bytes left: has to be split first** | 250 |
| `slice/case-drafts/contract.ts:549-600, 648-658`, `src/judge.ts:84-96, 633-641` | `offices` (nobody's own), `person_facts` (race and the like, with a reason) | A new part like `person_facts`: a detail, why, which findings, and the public document that shows it. A next edition begins without it. A name still holds none | 350 |
| `slice/case-evidence/src/look.ts:83-118`, `said.ts:204-262`, `declare.ts:81, 151`, `standing.ts:107-130` | In a public document every detail is "public", stays in sight, and nobody need look | "public" splits into "material" and "covered". Whether somebody has to look: question 1 | 400 |
| `slice/renditions/src/carrying.ts:318-340`, `covering.ts:52-62, 148`, `figures.ts`, `kinds.ts:123-133` | Covers only what it is given, phones and streets | Finds email; covers in public documents too; `addressKept` says email | 350 |
| `app/plane/src/outside.ts:93-98` | A word covered may stand elsewhere in a public document | The same exception for what is material alone | 40 |
| `slice/case-checks/src/materials.ts:200-212`; `slice/registers/src/evidence.ts:172-235`; `slice/case-judging/src/extracts.ts:50-71` | **A register row goes as kept: nothing looks at its cells** | Covers each cell that isn't material, and tells the covered ones; the checker reads the marks. Names an office's number by the member's word | 300 |
| `slice/case-checks/src/calculations.ts:360-418`; `slice/publication/src/contents.ts:36-46` | A table is carried if its document is shown whole; a workbook's copy with it; a covered document's table stays out by `showsRows` | The same once public documents are covered: many more tables stay out, by digest alone. So: a table carried with covered cells, where they take no part in the sum | 400 |
| `slice/case-checks/src/person-facts.ts:60-69` `contactsTold`, `:155-170` `contactsObserved`; `slice/review-copies/src/cover.ts:95-102` | Holds the case back for a phone or street in its words, wherever from | Finds email; lets through one that the draft calls material and that a public document of the case prints | 200 |
| `slice/case-checks/src/person-facts.ts:70-145`; `slice/filings/src/outside.ts:44-60`; `slice/docket-signing/src/prepare.ts:325-345` (file names, web addresses, archive addresses) | Phone and street; given whole where public | Email; and material too in a case and on a docket | 200 |
| `slice/case-checks/src/copied.ts:160-185`, `slice/review-copies/src/cover.ts:136-185` (drafts shown outside) | Cut by form | Email; the draft's material ones are shown | 150 |
| `slice/case-checks/src/covered.ts:31-90` | What one copy covers may stand in what the case gives of a public document | The exception goes, but for what is material | 120 |
| `slice/docket-documents/src/bars.ts:40-64`, `contacts.ts:36-55`, `going.ts`; `slice/docket-signing/src/prepare.ts:673-740`; `slice/docket/contract.ts:315` | A document public by the record goes as it is; each thing found in another holds the entry | The same for both, and a way to say that one is material, which a docket entry hasn't | 500 |
| `slice/renditions/src/marks.ts:97-171, 263` (photos) | A mark on a public photo covers nothing | Nothing, if question 1 is answered as recommended | 0 |
| `slice/case-document`, `slice/case-judging/contract.ts:602`, `tool/case-checker/src/specification.ts:167, 181, 301` | Form without materiality | The new part, its words on the page, and its check: each detail given is named in the part. An edition signed before stays as it is | 450 |
| `slice/case-words/src/words.ts:62-66`; `edge/words`: `programs.ts:304-306`, `screens.ts:3467-3498, 11341, 11375, 11608-11665, 11720-11732, 12231, 12828-12846`, `codes/slice-docket.ts:78-142`, `docket-told-screens.ts`, `refusals.ts:562, 3312` | "A case does not publish them." | Anew, with email | 300 |
| `ui/case/src/case-home.ts:65`, `case-details.ts`, `docket-contacts.ts`, `ceremony.ts` | "nobody's" is the one choice | A second: "material, because…", offered only where it was public | 450 |
| `slice/export/src/render*.ts:57-60, 79, 109` (renderings) | Contacts and localities never read; titles with a digit withheld | Email in a title withheld too. Once money and lines keep such words, the digit rule alone stands between them and a rendering | 40 |

**Publishing: about 4,700.** Most due: `case-document` 48, `case-facts` 36, `docket` 28, `case-judging` 26, `edge/words` 24, `case-drafts` 21, `renditions` 20, `review-copies` 17, `case-checks` 14. All that changes the case's form lands at once: some 70 suites, by what the worker of `after1399.md` counted for a like change.

## C. What follows, and isn't obvious

1. **Every row would read as changed once.** A row is compared by its cells as written (`registers/src/cells.ts:58-102`). The first reading after the change has the street where the held row has a mark, so each row counts as changed by the register, and watchers are told. The comparison has to read the new cells by the old cut first, and call that "kept fully now". `mayBeLeftOut` (`:110`) does this for bare numbers already.
2. **A document public and covered can't be checked against its own fingerprint by a reader.** Today the case seals the fingerprint of whatever it covers, since what was covered could be found by trying. For a public document that guards nothing, and the plain one lets a reader compare with the source. Recommended: plain for a public one. `k8jkfx` forbids it as it stands.
3. **The case leads to the whole anyway.** It gives a public document's web address, where the detail can be read. Covering keeps a team from spreading it, not a reader from finding it. The covered place should say so, not pretend otherwise.
4. **What an AI is sent.** Documents' text goes whole today, and no rule keeps an address from an AI (`notices-order.md:112`). New would be register rows, tables and person facts. His words are about publishing. Reading: an AI gets what the member's task needs, as with any other fact; no address goes to a map or people-search service by itself. *Tradeoff:* an outside company sees more about private people, and which terms bind it is the team's choice (`x28xse`).
5. **Explore connections.** Two records with one address, phone number or email address is the strongest new lead, and the likeliest wrong one: a family, a building of 200 flats, a treasurer whose number stands on forty committees. Recommended: shown as "both give this address", with how many others give it too; never proves one person by itself; an office's or an agent's is marked as such; no step that joins two private persons only because they share a home. `ff5qgg`, `substrate/traverse` and `people` know no such tie: some 700 lines, not counted above.
6. **Lists of private persons.** A public list with race travels whole (1207), and now with its addresses covered. So the list is a covered copy, and its table can't be counted again by a reader unless addresses take no part in the sum (B2, tables).
7. **Litigation and removal.** "We never took it in" ends as an answer to a subpoena, a person's request or a court order. The four grounds for expunging fit as they are. New: removing a detail from a row, a person fact and a table without removing the whole. A register row can be removed today, a cell can't.
8. **Federal campaign finance** (`p454x5`): the law's limit is on using donors' names and addresses to solicit. Today no street is held. The notice has to stand on an exported list with addresses.
9. **A copy of the team's record** isn't published (756, reading 5) and carries all. A reduced copy, which needs no signature, would carry every address that the team holds. *Tradeoff to tell Bob.*
10. **Members' private notes:** the leave to keep an address there is needed no more. A shared note is never published (`2nbsas`). No code.
11. **An email address by somebody's post** (`district2@oaklandca.gov`, `jdoe@city.gov`) is the office's. Proposed: an address at the domain of an office or organization that the record knows counts as its own by itself; any other needs a member's word. Without this each staff report holds a case up.
12. **A home that is also a business or a committee's address** stays a home (756, reading 4); a member says which. The hard case: a small contractor's registered address is often their house.
13. **"Public already" for a detail isn't "the document was public".** The detail may stand in a private letter and in a public filing. What counts is that some public document that the record holds prints it, and the case has to name that one.
14. **A reason can tell the detail.** "Material since he lives outside the district" is fine; the reason given is looked through as the case's own words are.

## D. Order

| | What | Lines | When |
|---|---|---|---|
| 0 | **With item 1399's case-checks:** email addresses in the case's own words, members' accounts, and file names and web addresses in a case, held back or covered as phone numbers are; the finder (new item in `found/jurisdictions`, makes nobody else due). `offices` takes them already as written lines, so no form changes | 300 | now |
| 1 | Questions 1 to 3 answered; the canon folded | – | before 2 |
| 2 | **The check at the way out**, for register rows, tables, workbooks and names within them: covered whatever a cell holds. Needs no new form: the marks are those that a case knows today | 600 | **before anything is kept** |
| 3 | **Registers keep whole**, with C1 | 1,750 | **before a first team brings a register in:** the one thing lost for good |
| 4 | Documents' things, people, rosters, names, money, tables, workbooks, proposals; copies | 2,500 | before a first team brings documents in, if it can be; else they are read again after. People's three kinds first: what a member can't enter is lost to them |
| 5 | `case-facts` split; "material" in draft, case, page and checker; public documents covered; docket | 3,800 | **before a first published case.** Until then nothing can be shown as material, which errs to the safe side; but public documents go uncovered (today's state) |
| 6 | Explore by a shared detail; search of them in other lists; removing one detail | 1,000 | after |

- **2 and 3 may be one landing; 3 never without 2.** 4 needs 2 as well (money, titles and tables reach a case).
- **5 with the other changes of the case's form** that `after1399.md` lists ((c2) 10a, 10b and (a)'s unit 6), since each alone makes some 70 suites due, and both wait for the same split.
- **With claude/br-joint-1396-c itself: nothing.** It is merged up and about to land, and holds new lines on home addresses of its own (`goes-out-screens.ts` "A home address or phone number may stand in it", `renditions`' exported `contactsIn`, `docket-signing`): landing 0 is written over it, or the two conflict.
- **With item 1399 in `slice/filings`: nothing** until `qseb6s6g5` is answered. Its contract has 13 bytes left.

## E. For Bob

*Asked already:* `qseb6s6g5`, whether a letter and a lawyer's packet count as published. Not asked again here. Three more, none of them technical.

**1. In a copy of a public document that a case carries, are people's addresses, phone numbers and email addresses covered unless somebody says that they matter?**
- **A. Yes, and by the machine alone, with nobody made to look (recommended).** What it finds is covered; a member uncovers what is material, or an office's. Public photos stay as they are. *Cost:* a court file or a speakers' list goes out with many covered places; some are an office's that nobody uncovered; a few are missed, which anybody could read at the source anyway.
- **B. Yes, and a member looks through each public document first,** as for one that wasn't public. *Cost:* the surest, and much work: every public document in every case, where today none is looked at.
- **C. No: a public document goes as it is,** and his rule holds for what the case itself says. *Cost:* the case spreads addresses that don't matter to it, and can't call them back. Nothing to build here.
- *Why ask:* his words of 1 January read as A or B. But three times in December he said the other: "there's no justification for hiding that information" (1207), "no justification for faces in a public photo to be obscured" (1216), "may be left in sight in the case's copy" (1218). It is the dearest part: some 1,500 lines, and work in each case.

**2. When a whole public register is brought in, are the home addresses and phone numbers of everybody in it kept?**
- **A. Kept for the rows that the member brings in, column by column: the import lists them, and the member can leave a column out (recommended).** *Cost:* a large import holds the homes of many people who have nothing to do with anything, for a court to ask for or a thief to take.
- **B. Kept only for rows that a member cites or opens in a project.** *Cost:* connections by address can't be found, since nobody knows beforehand which rows matter; and a file that changed meanwhile has lost it.
- **C. Always kept, with no choice.** *Cost:* as A, with more.
- *Why ask:* his words speak of what "investigations require knowing". The rule that no import copies home addresses in bulk came from the old specification; of his own there is, on 23 December, "no need for us to retain phone numbers, and little to no need for home addresses" (400). The new words govern over that for an investigation, and don't clearly reach everybody else in a register.

**3. Somebody answers a published case and signs with their own email address or phone number. Does their answer go on the docket?**
- **A. Yes, as they sent it, if they were told beforehand that it will be public (recommended).** It is their own act. Somebody else's in it: listed as received, and they are asked to send it again. Their home address stays out, as now (a session's reading of 756). *Cost:* some will regret it, and it can't be called back.
- **B. No: listed as received, without its text, and asked for again,** as with a home address now. *Cost:* nearly every emailed answer has the sender's address in it, so nearly every one bounces, and a team seems to hide the other side.
- **C. The team covers it.** *Cost:* the team changes what others submit, which it never does now.

**Do the four readings go against his older words where the new ones don't reach?**
- **(1) Kept whole: yes, in part.** For one person in an investigation the new words govern over 400. For a whole register they don't clearly reach: question 2.
- **(2) What "published" is: no** for a case, its docket and drafts outside. "The team's public exports" goes further than 756 (reading 5: "its own exports … neither is publishing"): it holds for renderings in open standards, which never gave them, and must not be read onto a team's own copy.
- **(3) Both conditions: yes, for copies of public documents:** against 1207, 1216 and 1218. His new sentence is later and general, so it governs; but it doesn't say "documents", and a public photo isn't reached at all: question 1. For the case's own words there is no conflict.
- **(4) The case's own words may give it: no.** It loosens 756 and 1216 (A), and the new words reach it squarely. It doesn't reach a member's own private matter (`10edsg`).
