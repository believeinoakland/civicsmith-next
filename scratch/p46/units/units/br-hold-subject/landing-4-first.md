# Landing 4: locked copies for a lawyer, and in a complete copy (items 1363, 1366)

1 January 2027. Nothing run. Reasons: `apart/reasons-4.md`. Code as of `claude/br-hold-2` at `eefe98916c`.

## 1. What landing 2 has to keep: the rows are enough, the contract isn't

**The rows are enough,** without op and ground (`kernel/store/src/locks.ts:55-68`).

| Needed | Where it is |
|---|---|
| when, by whom, in which project | `store__locked`: `at` (to the millisecond), `by_actor`, `project` |
| which hold's time | `at`, against `placed` and `released` in `deed` of `litigation-holds` |
| of what | `store__locked_ids.id`; where that is empty (asked over the whole store), the row's own key (`is_key = 1`) |
| what it said | `store__locked_rows.table_name` (owner and table); `store__locked_values`: each column by its name then, its value with its type |
| its files | `store__locked_files`: digest, and whose. Not in which file store: captured is tried, then imported |
| confidential, or only cleared | only by a line of `store__locked_told` with the same `at`, `by_actor`, `project` |

**Two things are cheap in landing 2 and dear afterwards:**
1. **The reading item in `kernel/store`'s contract.** Nothing outside the store can read a copy, and any new item makes some 46 more suites due (`br-hold-2/left.md`), which landing 2 runs anyway. The contract has 99,928 bytes, 72 under the limit, so some 800 have to be freed from its comments. To add:
   - `nameLockedReader(store, consumer)`, as `nameExporter` is;
   - `lockedRemovals(reader, from, after, limit)`: number, instant, actor, project, ground, ids, files, how many rows;
   - `lockedRows(reader, removal, after, limit)`: owner, table, its class now (`null` where no bound package declares it), key columns, values.
2. **A column `ground` in `store__locked`,** `confidential` or `NULL`, written in `settleGoing`: two lines. The op isn't needed.

## 2. The two acts

| State | From | Who | Then |
|---|---|---|---|
| **asked** | `ask_for_locked_copies`: hold, reason | whoever placed the hold. If they are no active member any more, or are the team's only administrator: any member who can see what it is on | `withdraw`; `decline` by an administrator with a reason; 14 days; the hold released: **ended** |
| **agreed** | `agree_to_locked_copies`: password (`0ww3af`), and the lock made in their browser | an administrator who isn't the one who asked | the asker may have the file made for 7 days. What goes in is fixed now: copies made from the beginning of the day the hold was placed to this instant |
| **making** | `make_lawyers_file` | the asker | sealed at the alarm |
| **ready** | made | the asker alone downloads it | goes "within a day", never said to the hour; within the 7 days it can be made again |
| **ended** | 7 days; "The lawyer has it"; the hold released | | every piece is deleted; the record stays |

One taking out of a hold at a time. Every op is a member's own session's; none is an AI's.

**Passphrase.** The administrator's browser draws it: 25 letters and digits in five groups, 125 bits. It is shown once, and its last group asked for before the act is sent. The page makes the lock with `lockFrom` of `found/part-locks` and sends only that, **so the program never has the passphrase.** Lost: ask again.

**The tradeoff:** the asker has the file, the administrator the passphrase. Neither can open it alone; together they could.

**A team of one,** or whose only administrator alone can see the hold, isn't offered the button, but reads: "This takes two members. With a lawyer's advice, whoever holds the hosting account can read the storage."

## 3. The file

**What is given:** `For the lawyer, [team], [day].zip`, which every system opens by itself. In it:

| Name | What |
|---|---|
| `1 Read me first.txt` | unpack this; open file 2 in an up-to-date browser; choose file 3; type the passphrase, which comes from somebody else; nothing is sent anywhere |
| `2 Open.html` | a page that needs no network and no Civicsmith |
| `3 Locked copies.civicsmith` | everything else, sealed |

**What the lawyer sees,** once it opens:
1. *At the top:* the team; the hold, its day, reason and sentence; who asked and agreed, when, why; "These are all locked copies from [day] to [instant], whatever they are about. Nobody has read them or chosen among them." Then: **"[n] things are held back, because they tell, or may tell, who a source of the team is. Ask the team's members."** (Or "Nothing is held back.") "Who removed each isn't said here." "If something is unlawful to hold, tell the team its id, so that it can be destroyed there too."
2. *A list* by day, searched by words: number, what it was, title or first words.
3. *Each copy:* "**A document** INFO-2027-00123. Removed on 3 March 2027, 14:05 (Oakland), by a member, as given in confidence" (or "cleared on its day by the program"). Then its words as text; its files, each with its own name and "Save"; and, folded, all that was kept of it, as names and values. What followed a removal (its text, an AI's words on it) stands under the same copy, by the ids.

The some 30 tables that hold people's words get plain names; others show their own, folded. Everything is shown as text and never run. A saved file has its own name, cleaned, with its number before it. Beside files: "Civicsmith doesn't say that this file is safe to open."

**How it is locked.** By `found/part-locks`, as the parts of a team's copy are; no new cryptography. Pages of 4 MiB, each bound to the asking and its place. The list comes last, with the number of pages and every file's digest, so a cut or changed file is refused.

**Size.** No limit on the whole: a ZIP laid out as by `slice/publication/src/zip.ts`. Saving a file of over some 2 GB can fail in a browser; the page says so. With no copies a file is made too, and says so.

**Where it is made.** In the team's own program. Each page is sealed in memory and only then put, in the package's own space of `derived` files. Nothing unsealed is written or logged. An alarm deletes the pieces by their table (class `never`), those that a stop left too.

## 4. What tells who a protected source is

Judged for each copied row as the file is made, in this order. **What no line clears is held back.**

| | Rule |
|---|---|
| 1 | its table's class is `leaves_locked`: **held back, surely**. 29 tables: 14 of `intake/sources`, 8 of `inbox`, `note` of `capture`, `account_words` of `review`, `givers` of `kernel/provenance`, 4 `source_link…` of `substrate/people` |
| 2 | no bound package declares the table, or its class is `never`, but for a short list: held back. Listed are those with people's words and no secret: `people.contact`, `case_text`, `lead_words`, `lead_look_words`, `share_reason`. Left out uncounted, as the file says: the program's counters and queues |
| 3 | it names a source or an inbox item (`SRC-`, `INBX-`) in any value: held back |
| 4 | it is of, or names, a document (`INFO-`) that isn't cleared: held back, its file and text too |
| 5 | else it goes in |

**A document is cleared** only if every arrival of it, live or copied, came from no person: `came` is a fetch, `own_browser`, `imported`, `register_part` or `cited`, or `public` is 1; or a member stated that no person gave it (`giver`, with no source); and no statement names a source. One made from another (`from_document`) is cleared with that one. No arrival found: not cleared. So a leaked document stays out whole: its words and marks may show who gave it.

**Limit, always said in the file and on both screens:** "Words that a member wrote freely may still name a source, where nothing ties them to one."

**Counted** are things, not rows: one document, one item, one source, one entry. The number stands in the sealed list and nowhere else.

**The members who may see it** are found as the file is first made, as for a copy's parts, with no new contract item:

| Of what | May see it |
|---|---|
| a document | `bundleHistory` of `kernel/record`, which answers for an expunged one; and every source behind it is among the member's rows by `OwnerLocked.seen` |
| a detail, consent or entry | `seen` holds that entry with the member as reader or writer |
| a person's link | the row's own `sight` |
| an inbox item that is gone | of a knock, whoever sees its document, if any; else whoever sees its source. What can't be told: nobody |

Only they get the item "A file was made for a lawyer. Something that you may see and others may not stayed out of it. You can hand it to the lawyer yourself." It names the hold only if they may see it.

**Their own file:** `make_my_lawyers_file`, with their password. The same form; they get both file and passphrase. It holds what they may see and no count of more. That they did it stands in a table of class `leaves_locked`, read by them alone: it tells who knows a source.

## 5. Who is told what

| Who | Told | Never told |
|---|---|---|
| the asker | each state; that the file holds all locked copies of that time; that it *may* leave out what tells who a source is | how many copies, of what, by whom; that something was held back |
| administrators | who asks and why; that it is for a legal dispute; "What has left can't be called back"; afterwards who agreed and when | the same; and what the hold is on, unless they may see it |
| whoever sees the hold | the record: who asked, when, why; who agreed; each making and download | as above |

The reason's field says: "An administrator reads this. Don't say what the hold is on if they can't see it." Its size shows roughly how much there is. Whoever removed something is told only the constant sentence.

## 6. A complete copy

**What goes along** is made by the same maker, over *all* copies, in two streams of sealed pages in the copy's folder:
- **the cleared**, under a lock whose opener is drawn for this copy and split in two halves, either of which alone is chance. One half goes into the locked part of each administrator, the other into that of each other member who can see a standing hold. Nobody gets both: an administrator who can see the hold gets the second alone where another has the first;
- **the held-back**, each thing under an opener of its own, which goes into the part of each member who may see it.

The halves travel as rows of `slice/held-copies` through `registerLockedOwner` of `intake/source-parts`. So passphrases, their day, equal lengths and "something of yours stayed out" are there already, unchanged.

**Said in every complete copy, hold or none:** "If a team has to keep locked copies for a legal dispute, they go along sealed. They open in the new Civicsmith only for that dispute, with the passphrases of two members. Nothing here says whether there are any." A reduced copy says that it carries none.

**Put back:** the pages stay sealed. The holds come along as ever, and the halves when members open their parts. Taking out then works as in section 2, over old pages and new copies. `left-words` drops the pages a day after the last hold, through `registerLeftWordsTakers`. A hold placed in the new Civicsmith doesn't reach them: they are older than its day.

**Where no two members chose:** whoever placed the hold is told alone: "What may be locked for this hold can't be opened from that copy. Keep the Civicsmith it was taken from." A team of one always gets that.

**What was destroyed meanwhile:** `destroy_locked_copy` can't look into sealed pages. The id is noted, and the maker leaves it out of every later file. The answer then always says too: "In copies that came sealed with a move it can't be reached; it is left out whenever they are opened."

## 7. Ends, second times, what destroys

- **Hold released:** the taking out ends at once. Releasing always says: "Nothing can be taken out for a lawyer for this hold afterwards", though another hold may keep the copies.
- **A second taking out:** both acts anew, a new passphrase, and everything from the hold's day again.
- **Something in it proves unlawful, or a court orders it destroyed:** `destroyLocked` is stopped by nothing here. If the removals and their row counts differ at the next download from those the file was made of, the pieces go and the asker reads what the end of its day says too: "It isn't here any more. Make it again." What the lawyer has can't be called back.
- **AI's kept words** are ordinary locked rows once landing 3 is in, so this lands after it.

## 8. The sentence at every removal

**Old** (`removing.ts:5` of `edge/words`): "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy that nobody can open in Civicsmith may stay until that is over. This is said at every removal, whether or not there is such a dispute."

**New:** "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy may stay until that is over. Nobody can open it in Civicsmith, but a lawyer may be given it to read. This is said at every removal, whether or not there is such a dispute."

It changes with landing 4, not before; section 6 changes the last sentences of `begin_export` and `ask_for_complete_copy`, and `screen.hold.keep-civicsmith`.

## 9. Leaks and traps, and the fewest cases

| | Trap | Answer | Case |
|---|---|---|---|
| 1 | The count reaches the two, or an item tells that something was held back | the sealed list alone; only those who may see it get one | A |
| 2 | An AI's words or a document's text name the source | rules 3 and 4 | A |
| 3 | A source's record destroyed meanwhile, so its document looks clean | cleared only by a positive sign | A |
| 4 | One member does both acts; the administrator downloads | refused | B |
| 5 | A stop or a release in the middle leaves pieces | the table of pieces; the alarm | B |
| 6 | Something destroyed between making and download | section 7 | B |
| 7 | A page cut, swapped or added; a wrong passphrase; a hostile web page inside | binding, closing list, one refusal, text only | C |
| 8 | The halves in one hand | the split | D |
| 9 | Put back, hold gone; or destroyed while sealed | section 6 | D |

**Five cases:** A, B and D (a round trip) in `slice/held-copies`; C in `tool/copy-reader`; E in `app/plane`: the whole way once.

**Not verified:** that Chrome, Edge, Firefox and Safari allow their cryptography to a page opened from a disk. It decides the form: one page is opened by hand in each before building.

## 10. Packages, lines, bytes, suites

| Package | What | Lines | Contract, bytes |
|---|---|---|---|
| `slice/held-copies` (new) | states, maker, judge of sources; 4b: copy and put back | +1,100; 4b +400 | some 16,000 |
| `tool/copy-reader` (new) | the page; its words are given to it | +350 | some 3,000 |
| `edge/words`, `ui/action` | screens, items, names | +450 | `ui/action` 7,744, +100 at most |
| `app/plane`, `dist/bundler` | one download address; the page built as `team-copy.mjs` is | +200 | no change |
| 4b: `slice/export`, `slice/restore`, `tool/team-copy`, `ui/settings` | a third kind of page, its check, its sentence | +350 | 91,721, 34,440 and 17,252, each about +1,000 |

About +2,850 with cases, by eye; Bob was told some 500. **Suites,** from `due-two.json`, to be counted again: **4a** (sections 2 to 5, 7, 8): 8, the two new, `edge/words`, `ui/action`, `ui/interface`, `app/plane`, `dist/bundler`, `e2e/journeys`. **4b** (section 6): 11 or 12. **Together 13; apart about 20.** So one pull request. Without the store's items in landing 2, some 46 more.

## 11. For Bob, and for Arch

**Nothing only Bob can decide.** Readings he can overturn:
1. A document that a person gave, or may have given, stays out whole, not only who gave it. So the file can lack much.
2. The file doesn't tell who removed each thing, and says so.
3. Where the placer is the only administrator, another member who can see the hold may ask.
4. Of a member's own hand-over nobody else is told.
