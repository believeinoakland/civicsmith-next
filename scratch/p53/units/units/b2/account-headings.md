# `headingsOf`, and the word "Anybody can get it" (landing B2; `ng6mjddhk`, `nke4mfxxc`)
Branch claude/br-b2-headings, worktree /home/user/br-b2-headings: 43eefc049d, claude/br-b2-judge merged in, then 0ea42d95c8 (datasets), 5006040857 (filing-facts, filings), 38651c405e (ui/action, edge/words, app/plane, docs). Head d260800dc3: claude/br-b2-judge a0e856bb87 merged in after, no conflict. Read by nobody but me. **NO TEST WAS RUN.** Types pass with their tests: datasets, filing-facts, filings, ui/action, edge/words, app/plane, counsel-packets, plan-replies; plans once, before the last edits, none of which it reads. Biome clean, `package-keys --check` clean, Node's reader takes every src file. slice/filings src/eyes.ts isn't touched.

## Built
- **substrate/datasets** `headingsOf` (src/headings.ts, step 5 of `data_table`: two indexes), as headings-read.md has it. Contract 88,389.
- **slice/filing-facts:** an empty column reads `{ first: [], named: false, figures: false }`; of a table over 500 rows the other columns aren't read; "Not found" names what headings-read.md asks. New and not on the paper: `actsAlone(sight)`, beside `actOnAction`, and `team` of its start (who is active, contributes, has joined), which app/plane gives. Contract 66,234.
- **slice/filings:** the third word. Contract **99,772** (99,273 before; 228 free).
- **ui/action, edge/words, app/plane, docs** (SUMMARY, p2-letters-holds, notices-order).

## Arch's conditions, and how the contract tells each
1. **The place is required:** `says` is `{ publicAt: { address } }` or `{ publicAt: { document } }`, so the word can't be given without one. An address goes by `isWebAddress` (`address_malformed`); a document has to be one that the caller sees and not the exhibit itself (`document_unknown`). `why` is asked besides, as of the other two. An office alone (`WhereToGet`) is no place here: its answer goes in as a document.
2. **Not by who wrote it:** whoever gave the version in which a sentence of the latest first stood, or first cited what it cites now. Of an earlier version whose words are gone its giver counts too, and of a letter with no sentence of its own the giver of the latest (`writersOf`, src/lists.ts). `maySayPublic` is `false` for them; the page says that another says it and sends the letter; the act refuses `exhibit_lists_people`, whose words say who can.
   **The exception:** `actsAlone`: nobody else is active, contributes and has joined the action's project (or, of an action of none, is on the team). Asked in the transaction that approves. The approval keeps `wrote`, and the letter's page says that they did both.
3. **Of that exhibit alone:** kept by the document, a print of each column that told it, and a print of its file. Another table, a cell that reads otherwise or a file put in its place, and the owners' To-do is there again; every approval asks anew.

Why `says` holds the place and there is no code `public`, as the reading had it: the place can't be left out, and no older call changes.

## For Bob to overturn (a session's reading beside his item 973)
By 973 such facts go outside only anonymized or as figures. That a list which anybody can get may go as a letter's exhibit rests on his items 1207 and 984 and on `6mfsp9`, which speak of cases. Item 1402 is about addresses, phone numbers and e-mail, and changes nothing. Tradeoffs:
- One member's false word lets a private list go, with their name and the place on it. Civicsmith checks neither. No owner is asked first; an owner who sees the table no longer has the To-do once it is said.
- **A team of one** isn't stuck: that member says it, and the page says they did both. So there the second pair of eyes is missing.
- **Two members who both wrote some of it, and nobody else:** neither may say it, since the other may approve it. That is Arch's words to the letter (my case holds it). Ways on: a third member, a public copy that Civicsmith fetches itself, one of them writing the other's sentences anew, or the figures in words. *Recommended to ask Arch:* let it be said too where everybody who may approve wrote some of it; one line in `actsAlone`'s use.
- Whoever may say it has to approve and send the letter: the writer's own approval stays refused.
- Whether another may approve goes by their place, not by whether they see the exhibit; that can't be asked without their session. So a writer may be held up by a colleague who would be refused `text_withheld`.
- Whoever put the list among what the *action* rests on, and wrote nothing of the letter, isn't a writer.
- A private share link passes as an address, as it does in a photo's mark. The page says "that anybody can open without signing in".
- The page takes a document by the address of its page here, not by a picker: the screen's memory holds one picked document at a time.

## Room in the contract of slice/filings
Shortened, no rule lost: the rule of lists, rewritten; `OwnersToldCode`, the second To-do of `FILINGS_ITEMS`, `ExhibitListsPeople`, `ListRead`, `ListUnknown`. Left out: "the one form built in which a text says that a rule was not followed" (the head's first paragraph and "words that accuse" say it); "it waits for no other member" at `approveText` (stands at "how a member's approval stands"); two cites that stand elsewhere in the file (`ym3ysx` at `recordTextSent`, `etn4a5` at `Approval`).

## To fold, and who owes
| Entry | Text | Owes |
|---|---|---|
| `wg6dga` | P2's paragraph without its last sentence in parentheses. After "never pay or other money.": "Of any such list but a marked photo they may also say that anybody can get it, and where: at a web address, or as another document of the record says. Civicsmith checks neither. Who wrote any of the letter may not say that, unless nobody else may approve it, and then it is kept that they did both. It holds of that document alone, as it was." "Either is said with a reason" becomes "Each is". At the end: "Not found are a list of which no member made a table, as on another sheet of the file; one in a file that came out of the document; and rows of a register's file that wasn't public." | `slice/filing-facts`, for the last two (`n2mks89sz`) |
| `xqks2a` | P2's line on exhibits: "the one thing that its approver may say of it, if any" becomes "what its approver may say of it, if anything, with a line for where anybody can get it". And: "That a list of people is noticed only where a member made a table of it, or said so of a photo." | nobody |
| `705rzq` | At the end: "It tells which headings stand over a document's tables, to whom a table may be shown." | nobody |
| `6mfsp9` | P2's sentence stands | nobody |

`substrate/datasets` and `app/plane`, which P2's row names as owing, are done. None of it is Bob's words.

## Notices
Closes `ng6mjddhk` and `nke4mfxxc`. Open: `n2mks89sz`, before any real team sends letters (written into p2-letters-holds.md). Met: no others.

## Cases
| File | Proves, and nothing else does |
|---|---|
| datasets headings (two) | hidden project, twin of the same bytes, limited twin, kept inside the team, file that gave way; an unread cell, and over 200 in doubt |
| filings lists-public (one) | who may say it, each refusal, what is kept and shown, the sole approver, the word over a table that reads otherwise |
| ui/action details-asked (one more) | what is sent for an address, for a document's page, and beside another word |

**Turned:** filing-facts lists-people (`read([])`); filings lists-nobody (two whole answers gain `maySayPublic: false`, since ann wrote it and bo may approve); details-asked's `LIST`. Looked through and not turned: exhibit-list, table-of-figures, owners-told (filings), counsel-packets (asks none of it). The worlds: filings' gives `team`; datasets' `captured` takes a file's digest.

**Held against the acts.** `declare_table`: a header blank or twice, as many columns as names, a role twice, a project not joined (ann is in PROJECT_A), a capture not seen: none applies; the same capture under another project is another declaration (`repeated` compares the focus). An unread cell: byte 0x81, as found/formats' own test has it. `givesWay` comes a minute after the declaration, `follows` expunged before. `prepare_text`, `revise_text`: bo has joined TIPS and contributes; `seen` is read just before; the finding is held for TIPS. `approve_text`: `says` by `either(among, publicAt)`; why isn't blank; refusals in the order refusedFor, another, unknown, unsaid, place. In the second part bo is without contribute, cy and dee never joined TIPS, so ann is alone.

**Not proven by a case:** a word said of an exhibit whose file then gave way (the print of the file): by reading alone; filings' world has no act for it.
