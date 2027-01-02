# P2, F: left
Read a third time (read-f-3.md). **Nobody but that reader has read** 6125d427de (the words of two contracts).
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
5. `sentence_small_count` from `assemble_packet` and `export_packet`: its facts are `field` and `number`.
6. An asking comes as `own_doing` from the program; the help on "stated as" may say so. Its figure stands in `stays`.
7. `items.ts` has one new entry, `approved_lists_people`, written here since the contract wouldn't compile without it.

**For J (`app/plane`):** `startFilings` without `renditions` (it still compiles, being spread); **`tableColumns`** of `startFilingFacts` (was `tableHeadings`), `(ctx, document) => { key, heading, values }[]`, at once: each column of every table declared from a document **that this call sees**. `key`: the table's key with the column's place. `values()`: a promise of **every** different value beneath it that isn't empty, in their order, all rows read, `null` where they can't all be (6125d427de; not some 200 rows: a race may stand in a later one). It is asked only of a column whose heading tells of race or the like; the plane can take them from `readTable`. So of Port B's B2 is wanted `headingsOf(datasets, ctx, document)` **with each table's key and the column's place, not the headings alone.** Neither main nor any paper of Port B's that was searched has it: **ask Port B.**

**Notices**
| | |
|---|---|
| `n3qy51qfs` | met here; closes with A, which ends the second asking |
| `nrg1m2dr1` | met |
| `n83s5dtva`, second part | met |
| `ng6mjddhk` | **stays open** until `tableColumns` is filled: until then only a photo marked as such a list is found |

**Not built**
- **(a) read-five 2a:** a short quotation taken from another letter of the team's, whose own words went, isn't named in `passageElsewhere`. **(b) 2b:** a letter's document that is remade after its short quotation went doesn't say so in that place. Both weight 3, cut as the design allows; no notice stands on either.
- **A packet with a small number over a count that its maker doesn't see goes out, and nobody is told.** Arch wanted the owners told, by the same function and words as a letter's or not at all. **They can't be shared, so nothing was built:**
  - *The words* are false of a packet in nearly every clause: "A letter of this project is approved and not recorded as sent", "what it cites", "Whoever approved it", "If you ask for the letter to wait". A packet is never approved, nor recorded as sent, and cites nothing for a sentence.
  - *The function:* `toldOf` goes through letters with a standing approval, and a letter's To-do ends as it is sent. Nothing records that a packet was handed over, so its own would end only by the next version or "done". `saysSmallCount` goes by what each sentence cites; a packet has `smallCounts`. Only what lies beneath both, `tellsOfFew`, is one.
  - To share them, the letters' words would have to get vaguer for both, and `slice/filings` take a reader of packets, with 1,100 bytes left in its contract. The other way is a kind of its own, some 130 lines (read-f.md, 3).
  - What stands: an owner who sees the count can't take the file out.
- **For Arch, weight 2:** a table of figures by race ("Race / Stops") is stopped as a list, with no way on where its values name a race (read-f-2.md, A).
- A member's own words in their hidden project (`checkOwnWords`): an asking is still told as a fact there. "What your team itself did" would be untrue of it, and it reads "not borne out" either way, since it cites nothing.
- The list of askings is English and short; "Dear Clerk, please ..." isn't known as one.
- `slice/filings` has 1,100 bytes left in its contract.

## Must act
- `slice/filings` `readOutgoing`, `beforeApproving`, `approveText`, `calledOutside`, `Approval` -> `ui/action`: as above.
- `slice/filings` `FilingsStart`, `slice/filing-facts` `FilingFactsStart` (`tableColumns`) -> `app/plane`: as above.
- `slice/counsel-packets` `assemblePacket`, `exportPacket` -> `ui/action`: the new refusal.
- `slice/filings`, `slice/filing-facts`, `slice/counsel-packets` * -> none.

**Due by this unit:** the three suites, edge/words, and whatever rests on the changed items: slice/plans, plan-replies, app/plane, ui/action, and by the words the screens.
