# P2, F: left
e41ee52609 (figures by race) and 8b6cf29475 (a packet and a small count) have been read (read-f-5.md). **Nobody but its writer has read** 8628d36556 (single ages, years served and pay are no figures; three files of slice/filing-facts). 4d and 4e below are unchanged by it.
**For A (`ui/action`; it doesn't compile until then):**
1. `approving` of `readOutgoing` comes with the text (`null` for an older version, one sent, no session): the second asking goes (`OPS.beforeApproving`, `judging`). Tests with made-up answers: asked-again, letter-owed, rule-otherwise, send; `Approval` has `unnamed`.
2. `details`: each `{ is, words, document }`, `is` worded by `codeWord("filings", ...)` (`phone`, `street_address`, `email`). In the words or a stake (`document: null`): "Leave it in", none chosen, and that it is taken out by changing the letter, or the stake. A document's name: "Leave it in" or "Take it out". Sent back as `details: { words, document, stays }[]`, **each exactly once, `[]` for none.**
3. The file, and the page's "what was approved": a document in `approval.unnamed` is called "a document", and the page says which. `calledOutside` has no `leftOut`, and gives names whole: **without `unnamed` a name that was taken out would go out.** Before an approval the page names them whole, with the question. A packet: names whole, its box of names left out goes (`counsel-packet.ts:558`).
4. Refusals: `exhibit_lists_people` has `documents` in `refusedFor` (absent for every other code): draw them as links. `detail_unsaid`, `detail_unknown`, `list_unknown`.
   **4a. "It lists nobody".** `approving.lists`: each exhibit that reads as a list of people by race and the like, `{ document, marked, columns: { heading, first }[], maySayNobody }`. Draw for each, beside the act:
   - the document as a link; each `heading` and under it the values of `first` (five at most; `null`: "What stands under it couldn't be read."); where `marked`: "A member said of this photo that it lists private persons.";
   - **only where `maySayNobody`:** the choice "It lists nobody", not chosen, with a field for why, which is needed; and that the word is kept with their name, and is asked at each approval. A value can be a code ("1", "W"): "Look whether these stand for people's race, sex or the like.";
   - where it is `false`, no choice: the document stands in `refusedFor` too, and that is what is said.
   Sent as `listsNobody: { document, why: { words, drafted: null } }[]` of `approveText`, **always there, `[]` for none**, each document once and only where `maySayNobody`. One left unsaid is refused as `exhibit_lists_people`, its document in `items`, **though `refusedFor` was empty**: so the button waits for it as for a detail.
   **4b. What was approved:** `approval.listsNobody`, `{ document, why }[]`, beside the approver's name: "[name] said that [document] lists nobody: [why]". `why.words` may be `null` (removed). It goes into no file.
   **4c.** Beside the exhibits, once: what stands in the documents themselves isn't looked through for addresses or phone numbers.
   **4d. "These are figures, and no list of people"** (e41ee52609; it changes 4a and 4b, and what A has pushed in d5225c384b doesn't compile over it):
   - `lists[].maySayNobody` is gone. In its place **`maySay`: `"nobody"`, `"figures"` or `null`.** Where 4a says "only where `maySayNobody`", read "where `maySay` isn't `null`"; `null` is what `false` was. Never both words: the program says which one fits.
   - The one choice, not chosen, by its words: `codeWord("filings", maySay)`, "It lists nobody" or "These are figures, and no list of people". A why is needed with either, and it is kept with their name and asked at each approval.
   - Beside `"figures"`, once: "Each heading of people's race or the like stands over groups here, and the rest of the table counts. Numbers under ten in it aren't looked for: say “fewer than ten” outside your team." So no screen says that the program found the table safe to send.
   - Sent as `listsNobody: { document, says, why }[]`, **`says` being the `maySay` that was shown.** A table that reads otherwise meanwhile is refused as `list_unknown`, so nobody's name stands under a word that they weren't shown.
   - `approval.listsNobody` is `{ document, says, why }[]`: "[name] said that [document] lists nobody: [why]", or "... holds figures, and is no list of people: [why]".
   - `null` and unmarked: the refusal's words say what is left: a public list, or the figures in the letter's own words.
   **4e. A packet's To-do** (8b6cf29475), a new item kind **`packet_small_count`** of `slice/counsel-packets`, its words in edge/words:
   - `src/actions-needs.ts`: add it to `OURS`. Its subject is the packet (`{ kind: "counsel_packet", id }`), it names no action, and its way in is the packet's page, `/app/brief-counsel/<packet>`, never "start and send". "Done" is the feed's own. `ui/home` has its two lines already.
   - On the packet's page nothing is drawn of it: whoever reads that page may not see the count. Nor is a maker told that an owner has one.
   - The button for the file stays as it is. An owner who sees the count is refused (`sentence_small_count`, 5 below); the To-do's words say who can take it out.
5. `sentence_small_count` from `assemble_packet` and `export_packet`: its facts are `field` and `number`.
6. An asking comes as `own_doing` from the program; the help on "stated as" may say so. Its figure stands in `stays`.
7. `items.ts` has one new entry, `approved_lists_people`, written here since the contract wouldn't compile without it.

**For J (`app/plane`):** `startFilings` without `renditions` (it still compiles, being spread). `startCounselPackets` takes `items: itemsOf(COUNSEL_PACKETS_PACKAGE, COUNSEL_PACKETS_ITEMS)`: written here in `compose.ts`, two lines, since it wouldn't compile without them.

**What `tableColumns` of `startFilingFacts` must give** (`(ctx, document) => ColumnDeclared[]`, at once; empty until Port B's landing B2): **every** column of every table declared from the document that this call sees, also one that can't be read: a table given without one of its columns could pass as figures though that column held names.

| Field | What |
|---|---|
| `table` | the table's key: which columns stand side by side |
| `key` | the table's key with the column's place; **another once any cell or heading of the table reads otherwise**, since an approver's word is kept by it |
| `heading` | the heading as the table has it, "" for none |
| `values()` | a promise of **every cell beneath it, row by row, in the rows' order, "" for an empty one** (until e41ee52609: each different value once); all rows, or `null` where not all can be read or the call may not read them. The columns of one table are of equal length and in one order |

`values()` is asked at each look at a letter's page with such an exhibit and at each approval, of every column of a table of which one heading tells of race or the like, and twice or more in one call: read a table's rows once for a call (`readTable`, 500 rows a page). Port B's drawn `headingsOf` (`{ key, column, heading }`) gives the first three; the cells come from `readTable`. Where a frozen table's rows can never change, its key is enough for the third row's demand: **ask Port B.**

**Notices**
| | |
|---|---|
| `n3qy51qfs` | met here; closes with A, which ends the second asking |
| `nrg1m2dr1` | met |
| `n83s5dtva`, second part | met |
| `ng6mjddhk` | **stays open** until `tableColumns` is filled: until then only a photo marked as such a list is found |

**Not built**
- **(a) read-five 2a:** a short quotation taken from another letter of the team's, whose own words went, isn't named in `passageElsewhere`. **(b) 2b:** a letter's document that is remade after its short quotation went doesn't say so in that place. Both weight 3, cut as the design allows; no notice stands on either.
- **Of a table of figures:** numbers under ten in it aren't looked for (Arch: they stay under their own rule, which looks through no document). Money and pay, scores, a year of birth, single ages (also "34 yrs" and "W/F/34"; bands stay groups), years that aren't written as years, a missing group, English headings that aren't known, and columns of whole numbers that are all of five or more digits and one length make it a list, though it may be figures (on the safe side).
- A member's own words in their hidden project (`checkOwnWords`): an asking is still told as a fact there. "What your team itself did" would be untrue of it, and it reads "not borne out" either way, since it cites nothing.
- The list of askings is English and short; "Dear Clerk, please ..." isn't known as one.
- `slice/filings` has 700 bytes left in its contract.

## Must act
- `slice/filings` `readOutgoing`, `beforeApproving`, `approveText`, `calledOutside`, `Approval` -> `ui/action`: as above.
- `slice/filings` `FilingsStart`, `slice/filing-facts` `FilingFactsStart` (`tableColumns`) -> `app/plane`: as above.
- `slice/counsel-packets` `assemblePacket`, `exportPacket` -> `ui/action`: the new refusal.
- `slice/counsel-packets` `COUNSEL_PACKETS_ITEMS` -> `ui/action` (4e). `CounselPacketsStart` (`items`), `ui/home`: done here.
- `slice/filings`, `slice/filing-facts`, `slice/counsel-packets` * -> none.

**Run first, by `once`, once the coordinator says so** (pure ones before the rest): filing-facts test/figures.test.ts, lists-people.test.ts; filings test/lists-nobody.test.ts, table-of-figures.test.ts; counsel-packets test/owners-told.test.ts, small-in-words.test.ts.

**Due by this unit:** the three suites, edge/words, ui/home, and whatever rests on the changed items: slice/plans, plan-replies, app/plane, ui/action, and by the words the screens.
