# Landing 4, second edition: locked copies for a lawyer, the small way (items 1363, 1366)

1 January 2027, after Arch #40's answer. Nothing run, nothing built. The first edition is `landing-4-first.md`; `apart/reasons-4.md` still gives the reasons for what both share. Line counts are by eye.

## 1. The size: 800 lines can't be had

**Taking out alone is about 1,450 lines** (1,190 of code, 260 of cases), with nothing in it that is only handsome. **The sealed copies in a complete copy are some 600 more,** and are left out here. So the whole of what Bob answered is about 2,050; he was told some 300 and 200.

**What makes it so:**

| | Lines | Why it can't go |
|---|---|---|
| A file that a lawyer can open | 260 | **`slice/export` has no writer of one.** Its copies are pages and a manifest in the open. The locked parts are made by `intake/source-parts` and open only inside a Civicsmith, by a member (`openMyPart`). What can be taken from there is the lock itself, `found/part-locks`. The writer (150) and the page that opens it (110) are new |
| Protected sources | 330 | item 1366: judging what stays out (80); finding and telling the members who may see it (120); their own locked file (op 50, screen and words 80) |
| Two acts by two members | 380 | contract 90, table and ops 150, screens 140: asking, agreeing with a passphrase drawn and shown once, downloading |
| Words | 90 | about 30 sentences |
| Joining it | 100 | one kind of file at the door, composition, the two answers of section 4 |
| Contract of the members' own file | 30 | |
| Cases | 260 | four |

**To come under 1,000,** the members' own file and the telling would have to go as well (about 280 with their case), and the cases be halved. Then item 1366 isn't met. That is Bob's to say, not ours.

## 2. What is built: one act in two steps

In `slice/litigation-holds`, no new package. One table, `taking`, only added to.

| Step | Who | What |
|---|---|---|
| `ask_for_locked_copies`: hold, reason | whoever placed the hold. Where they are gone, or are the team's only administrator: another member who can see the hold | the administrators get an item. It lapses after 14 days |
| `agree_to_locked_copies`: password, lock | an administrator who isn't the asker | fixes what goes in: copies made from the beginning of the day the hold was placed until now. For 7 days the asker, and nobody else, can download the file |

The administrator's browser draws the passphrase (125 bits), shows it once, makes the lock with `lockFrom` and sends only that. The program never has it. The asker has the file, the administrator the passphrase; together they could open it.

Releasing the hold ends it. A second taking out is both steps again. A team of one reads: "This takes two members. With a lawyer's advice, whoever holds the hosting account can read the storage."

The `taking` rows are the record: who asked, when, why; who agreed; each download. Whoever sees the hold reads them. Administrators who can't see it read only who asked and why, and that it is for a legal dispute.

## 3. The file

**One web page,** `For the lawyer, [day].html`. It opens in a browser with no network and no Civicsmith, asks for the passphrase and shows:
1. the hold, its day, reason and sentence; who asked and agreed; "These are all locked copies of that time. Nobody has read them or chosen among them";
2. **"[n] things stayed out, because they came from a person, or may tell who a source of the team is, or how something came to the team. Ask the team's members";**
3. each copy, by day: its id, when it went, "given in confidence" or "cleared", every column by its own name with its text, its files with their names and "Save".

All is shown as text and never run. Who removed a thing isn't said, and the page says that it isn't.

**How it is made.** Sealed page by page with `PartLocks.seal` while it is being downloaded, and written into the web page as text. **So no piece of it is ever stored,** sealed or open: nothing is to be deleted, and a stop leaves nothing. What was destroyed as unlawful meanwhile is simply no longer read. The last sealed page has the number of all, so a cut file is refused.

The opening script, some 40 lines within the page, follows the form that `found/part-locks` states. It is a second program of the same form, and the case holds the two together.

**Size:** a file of up to 200 MB. If there is more, the asker downloads "part 2 of 3" in the same way. A single file of over 200 MB isn't in it, and is named there with its size and digest.

## 4. What stays out, as changed by Arch #40

| | Stays out, and is counted |
|---|---|
| 1 | rows of every table whose class is `leaves_locked` |
| 2 | a document **recorded as given by a person**: `intake/sources` has a statement that names a source, or the inbox has the item it came from. Its text and files too; and a document made from it |
| 3 | whatever names one of those, or a source (`SRC-`) or an inbox item (`INBX-`), in any value |
| 4 | **of a document of which nobody recorded where it came from:** it goes in, without what is held of its origin: `arrival`, `noted`, `gone_arrival` of `intake/capture`, `receipts`, `register` and `directions` of `kernel/provenance`, and the column `brought_by`. Counted once a document |
| 5 | tables of class `never`, or that no package declares any more, but for five with people's words (first edition, section 4) |

A document has a recorded origin where each of its copied `arrival` rows has `given` = 0; then its address and its day go in too, since they are evidence.

**Counted** are things, not rows. The number stands in the sealed file and nowhere else. To both members the screen always says that the file *may* leave such things out.

**How "recorded" is known: one thing more for landing 2.** No item answers it for a document that is gone: `arrivalsGiven` and `sourcesOf` go by the caller's sight, and `daysGiven` counts "may have". An item of its own in `intake/sources` would make the suites of 42 packages due. **Instead one optional field of `OwnerLocked`,** `givenBy?: (document) => boolean`, "whether a person is recorded as having given it, whoever may see that", some 150 bytes in `kernel/store`'s contract, **while that is open for the three reader items.** `intake/sources` answers it from `giver`, `intake/inbox` from `item`: some 20 lines, and no contract of theirs changes. Both are due in landing 2 anyway.

**The members who may see it.** At the first download every active member is looked at, as `intake/source-parts` does, by `OwnerLocked.seen` and, for a document, `bundleHistory`. Who may see something that stayed out gets the item of the first edition and can make their own file, with their password: the same page, holding what they may see of it. They get file and passphrase both. That they did it is kept for them alone, in a table of class `never`.

**What the change costs:** a document that somebody was given and never recorded as given goes to the lawyer, though its words may name who gave it. The program can't know that, and nobody can put it right then: `recordGiver` takes only a document that is still held, and these are gone. So the asking and the agreeing both say, always: "A document goes in where nobody had recorded that a person gave it."

## 5. Left out against the first edition

| Left out | What it costs, and whom |
|---|---|
| **The sealed copies in a complete copy** (some 600) | A team under a hold can't leave its Civicsmith; if it is lost, so is the evidence. Bob answered that they go along, and item 1363 lets "Keep this Civicsmith until the hold ends" stand until it is built. The copy goes on saying that it doesn't carry them |
| ZIP, read-me, page built by the bundler (150) | The lawyer gets one large web page. Some mail filters stop it. It opens slowly above 100 MB |
| Files of any size (60) | A single file of over 200 MB has to be had from the storage, by whoever holds the hosting account |
| Stored pieces, an alarm, making ahead (120) | A download that breaks is begun again from nothing |
| Plain names for tables and columns (200) | The lawyer reads `document_text` and `made_at`, and needs the team, or patience, to understand some |
| A list with search, what followed a removal joined to it, folding (140) | The lawyer uses the browser's own search, and meets a document and its text as two copies |
| Withdrawing, declining, "The lawyer has it" (80) | A wrong asking stays open to administrators until its 14 days end; the asker isn't told no, and somebody has to tell them |
| The Noticed item to all administrators afterwards (20) | They find the record only if they can see the hold. Bob asked for the record, not for a notice |
| A check at the next download whether something was destroyed (30) | Nothing: the file is made anew each time |
| A case of the whole way in `app/plane` | A fault in the joining shows when somebody first uses it. The door's own case covers who may download |

**Kept though it costs:** the count for the lawyer; the passphrase that the program never has; the members' own file; the new sentence at every removal, word for word as in the first edition, section 8. It changes with this landing and not before.

## 6. Cases, packages, suites

**Four cases,** in files of their own:

| | Where | What |
|---|---|---|
| A | `slice/litigation-holds` | as a table: what goes in, what stays out, the count; a source's document, one unrecorded, one fetched, an AI's words that name a source; who is told |
| B | the same | both steps by one member; an administrator downloading; the only administrator as placer; the hold released; the time over |
| C | the same | the page's own script opens what the writer made; a wrong passphrase, a page cut or swapped; a hostile web page among the copies stays text |
| D | `app/plane` | the download is the asker's alone |

| Package | Lines | Contract, bytes |
|---|---|---|
| `slice/litigation-holds` | +840, and 230 of cases | 58,299, about +7,000 |
| `ui/action` | +190 | 7,744, no more than +100 |
| `edge/words` | +100 | no change |
| `app/plane` | +60, and 30 of cases | 20,236, about +200: one kind of file |

**Suites: about 21.** `slice/litigation-holds` with the 16 that rest on its contract (`ui/action`, `edge/words` and `app/plane` among them), `ui/interface`, `dist/bundler`, `dist/installer`, `e2e/journeys`. **"No new package" costs here:** in a package of its own the same code would make 8 due, since nothing rests on a new contract. It is some 60 lines more. I would take the new package; either way the size stays.

(The first edition counted 8 and 13; `dist/installer` was missing from both, since the door's contract changes.)

**Not verified:** that the four browsers allow their cryptography to a page opened from a disk. One is opened by hand in each, before anything else is built; if one refuses, this form falls.

## 7. For Bob

He is told before anything is built, since his two answers rested on 300 and 200 lines:

- **Taking out, with sources protected as in a newsroom: about 1,450.**
- **The complete copy that carries them sealed: about 600 more,** later or never; until then the Civicsmith is kept.
- **Or nobody through Civicsmith for now:** no code. Whoever holds the hosting account reads the storage with a lawyer's advice, which takes skill and leaves no record; and nothing there keeps the sources apart.

**Recommendation:** the first, before a team's first real hold and not sooner, since no team has one yet as far as the papers say; the second when a team under a hold wants to move. The store's three reader items and the field of section 4 go into landing 2 all the same: they cost little there, and some 46 suites afterwards.
