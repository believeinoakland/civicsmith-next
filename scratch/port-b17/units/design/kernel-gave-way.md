# A letter that stays while its file gives way: `whenExpunged` (`nyvvgkc2t`) and the register (`nzqt6b68z`)

Design only: no code written, no test or measurement run. Files and lines are those of `claude/sm-23-g` at `a120f79a9`, under `packages/`, unless another branch is named. "Gave way" means: `removePassage` put a plain-text copy without the passage in the place of the document's file, and the document kept its id.

## 1. In short

- **Shape A:** `whenExpunged` itself also follows documents whose file gave way. One consumer in each package, a mark table of its own for files, and one new read of `kernel/record` that says when each file gave way and by which act.
- **The consumer alone isn't enough.** Every user hides what it read by asking "may this call see the document?". That hides everything once a document is expunged, and nothing where the document stays. So each package's **reads** must also ask whether a passage was read before the file gave way.
- **Main tradeoff:** all that was read out of the old file goes, not the passage's own facts alone, since nothing records which fact rests on which words. Members read it again from the copy. 935 decided the same for the corpus (decision 4).
- **Provenance:** a home whose file gave way stays a home, by which the same bytes are known, but isn't counted as holding them. The same read of the record tells it.
- **Two units, landing as one with 935.** The call from `slice/filings` lands last.

## 2. What happens today

### The act
1. `removePassage` (`intake/withholding/src/passages.ts:103`) asks the letter's own hold (117, 125). In one transaction of the corpus it has the packages of the corpus forget the file (137, `forgetFile` 56-63), calls `replaceFile` (138) and notes the passage (142-148). After the commit it arms the alarm (153).
2. `replaceFile` (`intake/capture/src/giving-way.ts:47`) keeps the old digest in `GAVE_WAY` (59-62), calls the record's `replaceOriginal` (71), registers the copy (79), and sets off a cascade `source_status` from the letter (90).
3. `replaceOriginal` (`kernel/record/src/replace.ts:32`) removes **every** earlier version (95-98), each with a tombstone that has the ground and the member of the *other* document's expunging, and writes a `REPLACED` row for each with the day alone (97; `src/tables.ts:311`).

### What `whenExpunged` tells
- **When:** at every firing (`kernel/passages/src/expunged.ts:213`), at the consumer's phase. Nothing runs in the transaction that expunges: the rows are in another scope (contract 354-356).
- **What:** it reads the corpus's feed of cascades and keeps only the cause `gated_deletion` (97). The `source_status` of a file that gave way is in the same feed, and is passed over.
- **In which transactions, all of the package's own:** one for each page of the feed, which calls `held`, then `marks`, writes the marks and moves the position (98-113); one that keeps the ground and member with each mark (`keepActs`, 126-145); one for each part of `elsewhere`, each under its own hold (170-178); and one for the document's rows and the mark (182-199).
- **Waiting:** under a hold a confidential removal waits, and all is run again a day later (38, 197).
- **To whom:** the package that made it, and nobody else.

### Two facts that decide the design
- **A passage doesn't say which file it was read from.** `PassageRef` is `{ document, extent }` (`kernel/record-declared/contract.ts:188`), and an extent is a place such as "paragraph 3" (`found/passages/contract.ts:62-160`). The copy begins with a new paragraph (`passages.ts:47`), so an old place now points at other words. Old and new can be told apart only by **when the row was made**.
- **Emptied passages are hidden only by the document's absence.** The users cut a passage to `{ document }`, "by which every read judges its sight" (`substrate/norms/src/expunged.ts:1-3`, `contracts/src/expunged.ts:1-4`). Where the letter stays, the same cut shows everybody a passage with no place in it.

## 3. The five packages (`canon uses`, `git grep`)

| Package, phase | What it does once a document is expunged | What goes wrong today where the file gave way | What it has to do |
|---|---|---|---|
| `substrate/judgments`, 26 | every version of a proceeding's facet is written anew without caption, number and description (`expunged.ts:20,29-36`; whole-store hold, 58) | caption, number and description read in the old text stay and are shown (`proceedings.ts:59-83`) | the same for versions made before (`made_at`); caption, number and description read as gone from then on. The table's time is there |
| `substrate/calendar`, 30 | recurrences go; an exception keeps the document's id alone; a definition's basis becomes `withheld`; days raised by it go (`expunged.ts:47-75,89-96`) | recurrences and bases stay, with the statement made from the old text (`progressions.ts:221-226`, `recurrences.ts:173-176`) | the same for what was made before. **An exception stays and goes on excusing the stage**, by the letter's id alone: that is the member's act on the letter, and the reader takes a bare id already (`progressions.ts:491-498`). `RAISED` keeps a day and no instant (`tables.ts:175`; `scan.ts:100`): it needs one |
| `substrate/contracts`, 32 | passages cut to the id in joins and in each contract's bundle, dates of clauses taken out, earlier versions gone (`expunged.ts:44-138,163-174`) | clauses, requirements and dates stay (`sight.ts:14-32`). If the cut were made as it is, `sight.ts`, `find.ts:65-75`, `subcontracts.ts:64-76` and `file-references.ts:9-42` would show or name passages with no place | as before, for each version by its own time. An `amendedBy` stays: it names the letter, not its words. **`SUBCONTRACT` has no time at all** (`tables.ts:69`; insert `subcontracts.ts:129`): it needs a column |
| `substrate/norms`, 32 | eight tables and each norm's bundle (`expunged.ts:88-153,208-277`), rows by the whole store's hold | passages, dates and parts of a detail stay. **`keptTexts` answers by old places** (`kept.ts:32-42,68-95`): a text kept inside the team that the letter quotes now stands elsewhere in the copy, and those words could be given to the assistant or to whoever isn't a member | as before, by the time of the row. A portion made before the column `at` was added, and the rows of `DETAIL_NAMES` and `PLACE_UNDETERMINED`, take the time of the fact they belong to. In `keptTexts` alone an old passage counts as **the whole document kept**, at once and after it is emptied (which `kept.ts:40` does already for one with no place) |
| `substrate/time`, 35 | dated facts and all of the document's rows go, attestations and proposals are emptied, whens are derived again and what moved is told (`expunged.ts:29-110`, `moved.ts:289-325`) | old dates stay and govern events | as before. `GONE` **can't be used for a letter that stays**: `events.ts:364` and `moved.ts:257,276` strike out every attestation of a document in it, those read from the copy too. So the file's marks are asked with the attestation's or the fact's time. About twenty queries that join a fact's document take its time too (`events.ts:651,690-810`, `resting.ts`, `neighbours.ts`, `searched.ts`). `put-back.ts:33-42` must not make an emptied passage's row anew. The id of a fact is a digest of document, place, kind and value (`dated-facts.ts:257`), so the same fact read again from a second copy meets the old row: the digest takes in the instant from which the present file stands, where one gave way, and other ids don't change |

`marks`: only `time` tells what moved, and it must here too. `norms` and `contracts` tell nobody, since "no reader's answer moves". That stops being true: a reader who sees the letter now finds a passage withheld. What is owed is met by the cascade of `giving-way.ts:90`, which `slice/question-keeping` replays into the scope of meaning (`consumer.ts:45,206`). It flags what holds an edge to the letter. Rows of `calendar` and `judgments` hold no edge, and are silent today for an expunged document as well; this design doesn't change that.

**More users are on their way.** `slice/filings` on `claude/six-filings` (`src/expunge.ts:433`) uses it. So do `entities`, `money`, `money-sums`, `norm-binding`, `obligations`, `organisations`, `people`, `ties`, `analysis` and `datasets` on `claude/sm-22-l`, `sm-b2-x` and `sm-22-m` (11 packages with filings). All have the same flaw, and must state the same.

## 4. Shapes weighed

| Shape | For | Against |
|---|---|---|
| **A. `whenExpunged` tells of files too** (recommended) | one feed, one order, one wait under a hold, one place for the act; a package can't take the one and forget the other | the types change for every user; what each gives must tell old rows from new |
| B. an event and a consumer of its own | `whenExpunged` stays as it is | two consumers in each package read the same feed; a letter that gives way and is then expunged stands in both, with no order between them: two holders of one state (rule 13) |
| C. withholding tells each package by `removePassage` | the source of the passage is known there | no transaction spans two scopes (`p832q6`), so withholding would need a queue for each package, which is the feed again; and a list of packages above it |
| D. the copy becomes a new document and the letter is expunged | today's consumer would work as it is | entries, edges and what members did with the letter lose it; 935 rejected it, and `n4fh9ga3g` waits for the id to stay |

**Tradeoff of A:** the one of section 1; and every user has to change before the first letter gives way.

## 5. The design

### `kernel/record`: the one holder of "a file gave way"
One internal read, without sight:
`originalsOf(hold, bundle) -> { now: Sha256Hex | null, gone: readonly { at: Instant, ground, by }[] }`, the oldest first: the digest that stands now, and each time a file gave way, with its act.
- `REPLACED` gets a column `at`, one instant for all versions of one call. The ground and the member are read from the tombstones, as `wholeExpunging` does (`tombstones.ts:27`).
- `REPLACED` becomes **exempt from purge**, as `PURGED` is (`tables.ts:285-300`): it holds an id, a version and a time. Otherwise a letter purged before a package first heard of it leaves the passage in that package for good.

### `kernel/passages`: the rule and the consumer
- `readBefore(hold, document, at)`: whether something made at `at` was read out of a file that gave way since. True where `at` is at or before the last such instant, compared as times and not as text.
- `passageStands(hold, passage, at)`: false where the passage has no extent, or was `readBefore`. Each package asks it beside its own sight. This hides old passages from the very commit in which the file gives way, however long a hold keeps the rows.
- `ExpungedTables` gets a third table, `gave_way`: document, `until`, `again_at`, ground, member; key document and `until`; exempt from purge; **never exported**, since the act is another document's. A copy put back reads the feed from its start and marks again.
- `held`, `marks`, `remove` and `elsewhere` are given what goes: `{ document, went: "document" }` or `{ document, went: "file", until }`. A package takes rows made at or before `until`.
- `stays(tx, gone)`: of the tables in `under`, the rows that were read from the copy. The store expunges by declared key and bundle column alone (`kernel/store/contract.ts:785-787`), and a dated fact's id is itself a digest of what it said. So passages reads these rows, expunges by the document, and adds them again, in one transaction.
- `files: boolean`, required: whether the package takes files. `false` only between units K and P; P removes the field.

### Closing the race at the write
An act judges a passage and waits; the file may give way before it writes. `norms`, and `judgments` through it, compare the judged version with the live one in the last turn (`norms/src/cited.ts:78`). `time` and `calendar` (`citing.ts:78` and its like) and `contracts` (`citations.ts:46`) ask only whether the document is in use. They must compare the version too (`PassageRead.version` has it). Then every row made after the instant was judged by the copy, and the rule by time is exact.

### Facts and holders (rule 12)
| Fact | Holder |
|---|---|
| that and when a file gave way, by which act, and which digest stands now | `kernel/record`, `originalsOf` |
| whether a passage was read out of a file that is gone | `kernel/passages`, `passageStands` |
| when a row was made; which rows rest on a passage | each package |
| what is still to be removed, and when it is tried again | the package's `gave_way`, written by passages alone |
| the digest and size of the file as it came | `intake/capture`, `GAVE_WAY` |
| which passages went, and of which documents | `intake/withholding`, `PASSAGE` |
| who is a home of bytes | `kernel/provenance`, `REGISTER`; whether it holds them is worked out from the record |

### States of a document's file, in one package (rule 13)
| State | Reads | Moved on by | Kept or put back |
|---|---|---|---|
| **stands**, never gave way | as the document | the file gives way -> *old, not marked*; expunged -> *document gone* | - |
| **old, not marked** | rows before the instant are hidden, later ones shown | the next firing: marked if anything is held, else -> *stands, of a copy* | the feed's position moves with the marks |
| **old, marked** | the same | no hold in the way: removed, mark last -> *stands, of a copy* | mark with `until` and the act |
| **old, waits for a hold** | the same | a day later, tried again | what no hold stops has gone; the rest is preserved, shown to nobody |
| **stands, of a copy** | as the document | gives way again -> *old, not marked*, with a later `until` | - |
| **document gone** | nothing | as today; once done it takes the marks of its files too | `gone` as today |

A file's marks run before the document's. A later mark reaches everything up to its own `until`, what an earlier one still waits for too: the second passage stood in the first file as well.

## 6. How the cases come out

- **Retry.** `removePassage` asked again answers `before` and writes nothing. A consumer run again finds only what is left, and rows from the copy are outside `until`.
- **A crash between steps.** Before the commit of `replaceFile`: nothing happened. After it and before the alarm is armed: old passages are hidden already, and any later firing reads the feed. Between marks and removal: the mark wakes the alarm.
- **A copy of the team put back.** `deletions_read` doesn't travel (`expunged.ts:68`), so the feed is read from its start, the marks are made again and nothing is left to do, or it is finished. The hold's answers are unknown there, as today. A copy taken before the passage went holds the old letter whole; that is so of every expunged document, and not solved here.
- **Two documents of the same bytes.** Only the one named gives way. What was read out of the other stays, as the passage does in it; `removePassage` names it in `elsewhere` (`made-from.ts:72-94`), and it goes when somebody removes it.
- **A hold.** On the letter itself, with the confidential ground: `removePassage` is refused and nothing changes anywhere, so the passage still stands in the letter. On the whole store, which any hold in the team brings about (`5qbxm3`): the letter gives way, and the rows of norms, judgments and bases wait, perhaps for years. That is why the reads must hide them, and why old and new must be told apart.
- **A second replacement.** As the table says. **A fault to mend in 935:** where one call removes a confidential passage and one under a court order, the act that came first is followed (`passages.ts:84-85,133,139`). If that is the confidential one, every package waits on a whole-store hold for what the court order says must go. It must follow the first act that no hold stops, where there is one.
- **The same bytes brought in again** (`qqwqxsgwr`). Built as "no", no document comes of it. On "yes, as a new document", its id is new, so nothing here applies to it: what is read out of it is kept.
- **What the assistant, or a member without sight of the removed document, could learn.** Today: the passage's facts, and words out of `keptTexts`. After: that something read in this letter was withheld on some day, which the letter's own note tells already. Never which document, its ground or the member: `originalsOf` and `gave_way` are answered to nobody and leave in no export. The tombstones of each package's own tables do state ground and member for the letter, as the record's already do (`replace.ts:88`); no read shows them, and a table that travels takes them along. The feeds by `despiteHold` tell whoever keeps the holds, as 935 does for the letter.

## 7. Provenance

A home **holds** its bytes unless the record has a file of that document that gave way and the digest standing now is another. This is sound, since `replaceOriginal` removes every earlier version. It is worked out in one function of `kernel/provenance` from `originalsOf`; the register needs no new column.

| Reader | Today | Should answer |
|---|---|---|
| `bytesCheck` (`checks.ts:77-101`) | asks for the old bytes: `capture_absent`, an error | asks nothing of a home that doesn't hold them |
| `registerBytes` (`register.ts:119-160`) | `home_held` | the same while Bob's answer is "no" |
| `registerCheck` (`checks.ts:45-69`) | the letter counts as a home: `home_held` | the same, by the same function as `registerBytes` |
| `homesOf`, `registeredHomes` (`register.ts:183,214`) | names the letter as any home | still names it, and lists beside it which homes hold the bytes no more. `app/plane/src/published.ts:62` and `slice/looks/src/sight.ts:22` ask what the bytes *were* of, and read as before |
| `keepRemovals` (`removals.ts:37-62`) | writes "removed elsewhere" beside the letter | not beside a home that doesn't hold them; nor for old bytes when the letter itself is expunged later (`expunge.ts:63,81`) |
| `removedElsewhere`, `removalHolders` (76, 97) | name the letter | only homes that hold them still, as the contract says ("and is still") |
| `expungeDocument`'s `bytes` (`expunge.ts:77-79,126-134`) | the letter's row keeps the old digest "still named", so it isn't given for removal when its last real holder goes | such a row doesn't count. `forgetCaptured` doesn't read `bytes` today, so no file is left behind by it |
| `captureUnstated`, `publishedCheck` (`checks.ts:109-184`) | the letter's open receipt speaks for the bytes another document holds | the homes that hold them speak; the letter's receipts only where there is no other |
| `partsHeld` (`register.ts:258-285`) | its list of parts counts as missing | its list is left out |
| `weightOf` (`weight.ts:49-63`) | takes the last registered, the copy | right already |
| `couldSee` (`removals.ts:23`), `receiptsOf` | sight, and how the old bytes came | right already |

- `intake/withholding` works round this in three places (`remains.ts:30-37,108-120`, `items.ts:50-51`). They stay right, and can go.
- **Bob's "yes" stays open.** The register's key is capture and document (`tables.ts:61`), so a second row is allowed. Whether a home that holds nothing refuses another is **one named answer**, asked by `registerBytes` and `registerCheck`: "yes, it refuses" now. For "yes, as a new document, after a warning" that answer changes, with `homesOf` of `intake/capture` (`filing.ts:197-215`), which would say `gave_way` for the warning. Removing the new document would then really remove its bytes, by the row on `expungeDocument` above.
- **The comment on `Redacted.madeBy`** (`contract.ts:426-441`): "the member whose act it was; or the package that made it, where the act was on another document, of which no reader is told".

**A gap found beside the notice.** `3d7khy` says that when bytes are removed from one home, whoever may act on another document that holds them is told the ground and the day, but for a confidence. When the letter's file gives way and another document has the same bytes, nothing tells that one's readers: `passages.ts:125-151` keeps nothing for them, and hands the documents to its caller as `elsewhere`. My reading: it is owed on the three open grounds. If Arch agrees, provenance gets one act more, called by `replaceFile`, that runs `keepRemovals` for the old digest, and withholding keeps its number as for a removal.

## 8. Size: two units

Bytes of `contract.ts`; the expected figures are estimates.

| Unit | Package | Now | Expected |
|---|---|---|---|
| **K** | `kernel/record` (`main` 67,279) | 71,298 | 73,000 |
| | `kernel/passages` | 27,788 | 32,000 |
| | `kernel/provenance` | 85,717 | 87,000 to 88,500 with the act of `3d7khy` |
| | the five packages: signatures and `files: false` only | - | unchanged |
| | `intake/capture` (98,964), `intake/withholding` (70,431): code only | - | unchanged |
| **P** | `substrate/time` | 93,105 | 93,700 |
| | `substrate/norms` | 98,237 | **at most what it has now** |
| | `substrate/calendar` | 73,635 | 74,000 |
| | `substrate/contracts` | 46,389 | 46,700 |
| | `substrate/judgments` | 37,265 | 37,500 |

- **`substrate/norms` has no room.** Two branches not on `main` lengthen it: `claude/sm-23-e` (98,913) and `claude/sm-b3-y2` (99,363). Together, if their additions simply add up, they reach about 100,040, over the limit before this work. So its contract is shortened or split first. P needs one sentence there.
- One unit would be too much for one builder: K is a kernel change with its own table of states, and P is five packages, of which `time` alone touches about twenty queries. In P, `time` and `norms` can each have a builder, and the other three one together. A builder holds its own package alone (rule 2).
- The users that aren't on `main` yet each do the same in their own unit, or in a third one if they land first.

## 9. Order of landing

1. `claude/sm-23-g` stays a draft. K is built on it, since it needs `replaceOriginal` and `REPLACED`, which aren't on `main`. The mend of the followed act (section 6) is that session's own.
2. Room is made in the contract of `substrate/norms`.
3. P on K; its last step takes `files` away.
4. The session of `claude/sm-23-g` takes K and P into its branch, and **935 lands with both, as one**. Both notices close, and nothing lands with a known fault (rule 6).
5. `claude/sm-22-l`, `sm-b2-x`, `sm-22-m` and `six-filings`: whichever lands after 935 states files before it merges. For whichever landed before, its packages are taken into P, or into a third unit before step 6.
6. **Last, the call of `removePassage` from `slice/filings`**, with the entry in `slice/action`. Until then no letter can give way on `main`: nothing there calls it.

*If 935 can't wait:* 935 with K, then P. No promise can be broken on `main` meanwhile, by step 6, but it lands with `nyvvgkc2t` open and named, which rule 6 forbids. That is for Arch to decide.

**Left for `slice/filings` and 935.** A letter can be filled from an earlier letter, whose file then gives way. The blank must go, and so must that passage in the second letter's sent copy. But `removePassage` takes only a passage of a document that was *expunged* (`passages.ts:80-81`: `not_expunged`). It must also take one of a document whose file gave way, by the same act.

## 10. Not checked

- Nothing was run. The expected sizes, and "about twenty queries", are estimates from reading.
- `slice/filings`, `sm-22-l`, `sm-b2-x` and `sm-22-m`: that they use `whenExpunged`, and filings' consumer, were read; not what each package there would have to do.
- `judgments`: its caption and facet were read, and not every read of a judgment, whose facts stand in `norms`.
- `calendar`'s `RAISED` rows: how a day whose attestation came before the file gave way is told from one after it was not worked out to the end. It needs the attestation's time from `substrate/time`.
- That the replay in the scope of meaning reaches the bundles of norms and contracts was read in `question-keeping`, and not followed through.
- Whether the store takes `REPLACED`'s change from `clear` to `exempt` as it stands. It isn't on `main`, so it can also be made in its first form.
- Packages that keep something of a document by a way other than `whenExpunged` or `registerDocumentForgetter` were not looked for. No package on `main` but passages reads `gated_deletion` from the feed to remove its own rows.
