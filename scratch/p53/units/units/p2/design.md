# P2, letters, lawyers and holds: units (1 January 2027)
By reading alone, on claude/br-p1 (71a93fa5dc). Nothing was run. Lines are guesses, tests included. Paths are under `packages/`. What the page has wrong: `page-wrong.md` beside this.

## Head: for every builder
**Nine units, at most four at once, no package in two.**

| Unit | What | Packages | Waits for | Lines |
|---|---|---|---|---|
| **H** | A hold is asked with its ground; the comments on holds | 29, a few lines each | P1 | 480 |
| **F** | Letters and packets | `slice/filing-facts`, `filings`, `counsel-packets` | P1 | 800 |
| **L1** | Locked copies: two acts, what goes in, what stays out | `slice/held-copies` (new) | P1 | 850 |
| **L2** | The lawyer's file: its form, its writer, the page that opens it | `found/lawyer-file` (new) | nobody | 650 |
| **S** | What is left on Matter and on a document | `ui/matter`, `ui/document` | P1, a free place | 400 |
| **L3** | Who may see a source: told, and their own file | `slice/held-copies` | L1 | 400 |
| **J** | The joining | `app/plane`, `dist/bundler` | F, L2, L3 | 350 |
| **A** | The screens of letters and of a hold | `ui/action` | F, L3 | 700 |
| **B** | Whose a paper is | `slice/breach-effects` | P1, and Port B's `substrate/time` (B1) | 130 |

- **Order:** H, F, L1, L2 at once; S takes the first free place; L3 after L1; then J and A beside each other; B whenever `time` has its item. If B1 lands without that item, B falls out and `np7aqkctv` stays open.
- **`edge/words` is apart, a file to each.** F: `words/refusals.ts`, `codes/slice-filings.ts`. S: `words/screens.ts`, `codes/found-rule-questions.ts`. L2: `words/lawyer-page.ts` (new) and its item in the contract. L1: `codes/slice-held-copies.ts` (new). A: `acts.ts`, `items.ts`, `action-screens.ts`, `removing.ts`.
- **The three lists of BUILDERS.md:** no kernel contract gets a branded type, so the first is empty. Whoever adds a type with codes enters it by the second. By the third: A (`slice/held-copies`) and S (`slice/litigation-holds`, in `ui/document`). A sentence with a placeholder also goes into `test/say.test.ts`.
- H opens 29 packages, but in each only the function named and its cases on holds; that keeps it well under 500,000 tokens. Every other unit holds one to three packages.
- Each case stands in a small file of its own. Hold each act against its op's refusals before the first run. No run but by the coordinator's word.
- **Two new packages need an entry of the canon each, and the noble packages a changed lockfile:** both are the coordinator's, before L1 and L2 begin (`pnpm install --frozen-lockfile` can't add one).
- **Not opened:** `kernel/store` (its reader is there: `nameLockedReader`, `lockedRemovals`, `lockedRows`, `OwnerGiven.givenBy`), `members`, `provenance`, `substrate/organisations`, `people` (Port B's).

**Contracts, in bytes (limit 100,000)**

| Contract | Now | After | Shortened first |
|---|---|---|---|
| `slice/filing-facts` | 58,900 after P1 | 59,500 | |
| `slice/filings` | 94,185 | 94,900 at most | the doc of `beforeApproving`, and those of `leftOut` and `renditions`, go with them (some 1,300) |
| `slice/counsel-packets` | 48,000 | 48,800 | |
| `slice/held-copies` | new | 15,000, with L3 | |
| `found/lawyer-file` | new | 6,000 | |
| `app/plane` | 20,236 | 20,700 | |
| `edge/words` | 16,430 | 16,600 | |
| `slice/litigation-holds`, `breach-effects`, and the 14 of the patch | | comments; each fits | `slice/plans`, 6 left: "save a hidden cure" for "but for a cure" |
| `substrate/datasets` (Port B, B2) | 85,448 | +420 | not ours: see F, 2 |

---

## H. A hold is asked with its ground
**Notices:** `nsnxvxy2k`; `nz2qgyrmp` `nwyt7kcwj` `n2jwrdtrq` `nbyssmsw0` `nmhpetam8` `nn8pydjcq` `ndjfacggf` `n5gevjac4` `nj4qdzjjp` `n53mb5f2y` `nj23j4xdy` `nvjcmppzf` `nrw0313j3` `n000ne8jx` `nepm8s8b6` `nmt8535jd` `npkqtg6ta`. Close without building: `nm18gg87b`.

**Rule:** whoever removes something by an act says on what ground: `askHoldOf(store, { over, ground: ground.ground }, work)`, and `askHold` is left to schedules. The judge takes a missing ground for a schedule and asks nobody (slice/litigation-holds judge.ts `heard`). Nothing else of the judging changes, and the shell puts the question by itself where an act is refused as `hold_unknown`.

**First commit, the seven:** following expunging.ts:247 (and 244, which asks before); standing-acts expunge.ts:121 (`take` has the ground), 311; wizard-scripts removing.ts:152; guides expunge.ts:180, 187; import-lens expunge.ts:130; watches flags.ts:156; contradiction expunge.ts:228.
**Second commit, the like, found by the type `ExpungeGround` in an act's arguments and an asking over a bundle:** intake/withholding removing.ts:211, giving-way.ts:38; plans expunge.ts:177, 185; steps expunge.ts:273; citing expunging.ts:88; content expunging.ts:91; escalation expunging.ts:89, 93; action-dates expunging.ts:207, 212, 244; success-records expunging.ts:145, 150; project-journal words.ts:267, 394; project-stances words.ts:179, 220; projects texts.ts:153, 191; review-copies expunge.ts:146; litigation-holds expunging.ts:121; kernel/authority expunge.ts:258, 264. It makes 13 suites more due, and can be left out as a commit; I recommend it, since without it a member's own thing goes into a lawyer's file unasked.
- **Mind:** where a hold is asked twice (first of all, then to remove), both get the ground, or the first passes and the second refuses halfway. An asking over `{ form: "whole" }` is never told as somebody's own: leave it.
- **Not these:** what follows a document (`follows`), consumers that finish what a stop left, filings expunge.ts:481, and every `clear…` on a day: nobody is there to ask.
- An older case that expects a removal to lock, by a member who was told, now meets `hold_unknown`. Search each package's cases for `hold` first.

**Third commit, comments:** `p2/n/comments.patch`, the files of the 14 packages that are P2's (`git apply --include`); never those of `members`, `provenance`, `organisations`, `people`. `contradiction`'s is in already. Then by hand: `plans` contract (above); `citing`: hold its places that cite `5qbxm3` against the entry and change only what is untrue, 15 bytes are left; `inbox` with the giver (`nmt8535jd`); `litigation-holds`, head: "a copy that nobody can open" gets "but a lawyer, by `slice/held-copies`". Old remarks in code: contradiction expunge.ts:314, 339-340.
**Cases (two):** intake/withholding `asked-of-own.cases.ts`: a member told of a dispute removes a paper of a project that was theirs alone: refused as `hold_unknown`, and by "no" it goes for good; slice/following `asked-of-own.cases.ts`, the same of a proposal. The other packages have the same line, read by the reader and not run through: nineteen cases for one line would cost more than they show.

---

## F. Letters and packets
**Notices:** `ng6mjddhk`, `nrg1m2dr1`, `n3qy51qfs`, item 1405, the second half of `n83s5dtva`, and two points of weight 3 (read-five.md, 2a and 2b).

**1. One read for the page and its approval** (`n3qy51qfs`). Today the sentences are checked four times: `readOutgoing`, `beforeApproving`, `approveText`, and its answer. Nothing may be kept between requests (`kr2j97`).
- `readOutgoing` answers `{ text, approving }`; `approving` is what `beforeApproving` answers now with `details` (2), and `null` for a version that isn't the latest, one sent, or a caller with no session of a member, as the assistant. The op `beforeApproving` goes; its type stays, as `BeforeApproving`.
- Both are made of one `sentencesFound`; `approveText` gives its own to the answer while `basisNow` is the same. So: one check as the page is read, one as it is approved. That last one stays, since what it rests on may have moved.
- How much faster it is isn't known; a measurement is Bob's.

**2. An exhibit that lists people by race and the like** (`ng6mjddhk`). `slice/filing-facts` gets `listsPeople(sight, document): boolean | null`, beside `tellsOfFew`. `false` where the document was public (`wasPublic`). Else `true` by either:

| By | Source | Who learns what |
|---|---|---|
| a heading of a table declared from it reads as `fact` or `both` (`personHeading`) | `tableHeadings?: (ctx, document) => readonly string[]` of `FilingFactsStart`, filled in J from a new item of `substrate/datasets`, `headingsOf(datasets, ctx, document)`: the tables that **this call** sees | of a table of another's hidden project nothing is said; the letter goes out, and the exhibit isn't stopped. That is written in the contract |
| a member's mark on a photo (`photoSaid(…).lists === true`) | `slice/renditions`, there now | whoever sees the document sees its marks |

`null` where neither tells it: nothing is refused, and the contract's "Not found" says so. *Tradeoff:* a list that nobody declared, and a scan, go out as before; asking every writer of every paper isn't what was asked. `approving` and `approveText` refuse with **`exhibit_lists_people`**, naming the document (`items`): "An exhibit lists people by race, sex, age or the like, and isn't known to have been public." / "Use a list that was public, or give figures in its place: ten or more, or “fewer than ten”. The exhibit goes once no sentence rests on it." **Ask Port B for the item in B2**; until it is there the slot stays empty in `app/plane`, the first row of the table finds nothing, and the notice stays open.

**3. Each detail is shown before approval** (item 1405), by `detailFinder` of `found/jurisdictions`:
- `approving.details`: each once, `{ is, words, document }`: of the version's words with the blanks filled, and of the stakes printed (`document: null`); and the name whole of each document that the file calls by one with a detail in it (exhibits, and `contestable`).
- `approveText` takes `details: { words, document, stays }[]`. One found and not given back, or one in the words that doesn't stay, is **`detail_unsaid`**, with each in its facts; one that isn't asked about, `detail_unknown`. What is in the words is taken out by `reviseText`: an approval never changes words.
- The approval keeps the **ids** of the documents whose names stay: one column `named` of `approval`, `NULL` for earlier ones. No word of a detail is kept, so an expunging has nothing more to find. `Approval.unnamed` answers the others, worked out at each read: a document that got such a name since is left out too.
- `calledOutside` loses `leftOut` and gives names whole; what protects a source and a private link (`877fx6`) stays. `FilingsStart.renditions` goes. Each approver is asked at each approval.
- **Who sees what:** the words as the call reads them, none where withheld; a document's name by the call's own sight, and of one it may not see nothing, nor that there is one.

**4. A packet's own words** (`nrg1m2dr1`). By Arch's word its documents go whole, and its words by the letter's rule. In `assembleRun`, after the pins and before the transaction, and again in `exportPacket`: the reason, each theory and its remedy, the briefing with its blanks filled, each as one text through `checked` of `filing-facts`, citing every matter of the packet (a determination by itself, a question by its finding) and each finding challenged. One with `smallCount` is refused as `sentence_small_count`, with the field and the number. What the caller doesn't see of it isn't told beyond `withheld`, which the packet says already. *Tradeoff:* a packet names no source for a sentence, so "3 contracts" is stopped too where such a count lies beneath any matter; the way on says so.

**5. An asking isn't a statement of fact.** A sentence that nobody marked and that begins with "We ask", "The team asks", "Please" or the like is told as `own_doing`, and neither `sentence_unsupported` nor `sentence_fact_not_cited` is told of it. A figure in it that stands in nothing is still asked about. In sentences.ts, by one list beside `OUGHT`.

**6. Last, and first to be cut:** a letter's document remade after its short quotation went says so in that place (read-five 2b); a letter that quotes another letter of the team's, whose own words went, is named in `passageElsewhere` (2a).

**Cases:** filing-facts `lists-people.cases.ts` (public; a heading; a photo's mark; a table that the call doesn't see); filings `read-once.cases.ts`, `exhibit-list.cases.ts`, `details-asked.cases.ts` (left in, taken out, unsaid, moved since; a document that the approver may not see), `asks-only.test.ts`; counsel-packets `small-in-words.cases.ts`. Older: every case that calls `beforeApproving` or reads `leftOut` (called-outside, name-left-out, and ui/action's made-up answers, which A mends).

---

## L1. Locked copies: two acts, what goes in, what stays out
**Notices:** `n5bm7znf6`, `nhhs976q8`, `njb2cmjg2` (with L3, J, A). Items 1363, 1366, 1371. `slice/held-copies`, in the scope of meaning, after `slice/litigation-holds`, `intake/sources`, `intake/inbox`. From `tools/template`.

**1. The states of a taking**

| State | From | Who | What moves it on |
|---|---|---|---|
| `asked` | `ask_for_locked_copies` (hold, reason). Rung reasoned | whoever placed the hold; if they are no active member any more, or are the only administrator: a member who can see it and was told of its dispute before (`holdDispute`), and else any who can see it | 14 days: over |
| `agreed` | `agree_to_locked_copies` (taking, lock). Rung terminal, password | an administrator who isn't the asker | fixes what goes in: copies made from the beginning of the day the hold was placed (the team's zone) to this instant |
| `open` | by itself, **24 hours after** the agreement | the asker alone downloads, for 7 days; each download is a row | 7 days: over |
| `stopped` | `stop_locked_copies` (taking). Rung reversible | the asker, whoever placed the hold, any administrator | over |
| over | as above, or the hold released, or the asker or whoever agreed no active member | | both acts anew |

One taking of a hold at a time. A download asks all of it again. A team of one is refused as `takes_two`, with the sentence on the hosting account.

**2. Tables:** `taking` (hold as the bundle; each act a row: who, when, which, until), only added to and exported, since the record stays; `taking_words` (the reason, by act), purged with the hold; `taking_lock`, class `never`. No word, count, id or digest of a copy is kept anywhere, nor logged.

**3. What goes in.** The reader is named once at start, with the tables of class `never` that hold people's words and no secret. **List these by going through every declared table of that class in each package's `tables.ts`, and not by search;** known: `people` `contact`, `case_text`, `lead_words`, `lead_look_words`, `share_reason`. Then `lockedRemovals(from, …)` up to the instant fixed, and `lockedRows` of each. For each row, the first that holds:

| | The row | |
|---|---|---|
| 1 | its class is `leaves_locked` | stays out |
| 2 | `from` or `values` is `null` (class `never`, or no package declares it) | stays out, uncounted; the file says so |
| 3 | any value of it, or a text in it, holds the id of a source (`SRC`) or an inbox item (`INBX`), by the kinds' own readers | stays out |
| 4 | it is of a document that `givenBy` of sources or inbox says a person gave, or that was made from one; or names one | stays out, with its files |
| 5 | else | goes in |

Of a document of which nobody recorded who gave it: it goes in without `arrival`, `noted` and `gone_arrival` of `intake/capture`, `receipts`, `register` and `directions` of `kernel/provenance`, and `brought_by`; counted once. One with every copied `arrival` at `given` = 0 goes in with its address and day.
**Counted** are things, not rows, and the number stands in the sealed last page alone.
**Files** by digest, captured first and then imported; what neither has is named as missing. One over 200 MB isn't in it, and is named with its size and digest. A file holds at most 200 MB of copies; more is "part 2 of 3", each a download.

**4. What it offers:** the ops above; `takingsOf` (hold: who asked, when, why, who agreed, each download), which whoever sees the hold reads; `openTakings`, for administrators: who asks, why, and that it is for a legal dispute, and what it is on only if they see that; internal, `lawyersFile(held, ctx, { taking, part })`, which yields the sealed form's pages for the door.
**Items:** a To-do to administrators ("{by} asks you to agree …"); a Status to every administrator, whoever placed the hold and the asker at the asking, the agreeing and the first download, with "Stop it" while it can be stopped.
**Cases:** `goes-in.cases.ts` (the table, row by row; what was destroyed meanwhile isn't read), `two-members.cases.ts` (one member both; the administrator downloads; before the 24 hours; released; stopped; placer gone; a team of one). A walk of each transition once, by the table.

---

## L2. The lawyer's file
**`found/lawyer-file`**, pure, two halves that share one form, as `found/part-locks` is made.
- **The form, `civicsmith-lawyers-file/1`:** one web page. In the open: the page's own script and style, the form's name, the taking's id and the part's number. Then each sealed page of at most 4 MiB as base64 in a `<script type="application/octet-stream">`, bound to `["civicsmith lawyers-file",1,taking,part,n]`. The last has the number of pages, all counts, and each file's digest: without it, or with one page missing or swapped, "This file isn't whole", and nothing is shown.
- **The writer, in the program:** `writeLawyersFile(shell, seal, pages)`, which yields bytes as they are made. It gets the sealing (`PartLocks.seal` under the lock), and never an opener. It stores nothing.
- **The page, in the lawyer's browser:** asks for the passphrase, makes the opener as `found/part-locks`' form states it (PBKDF2, X25519, HKDF, AES-256-GCM; copy = the taking's id, handle = `lawyer`), opens the pages, and shows the hold, its day, reason and sentence; who asked and agreed; "These are all locked copies of that time. Nobody has read them or chosen among them."; **"{n} things stayed out, because they came from a person, or may tell who a source of the team is, or how something came to the team. Ask the team's members."**; then each copy by day, every column by its own name, and its files with "Save". That who removed a thing isn't told, and that Civicsmith doesn't say a file is safe to open.
- **All by `textContent`, never as markup.** A policy in the page: `default-src 'none'`, the script and the style by their digests. Nothing is sent.
- `opensPage` is the page's own decrypting, apart, so that the case holds it against vectors.

**The library: the three packages of "noble cryptography" by one author, pinned exactly.** They fit the form that the program seals in now, so nothing of the sealing changes. Read on 1 January 2027:

| | `@noble/curves` (X25519) | `@noble/ciphers` (AES-256-GCM) | `@noble/hashes` (PBKDF2, HKDF, SHA-256) | Source |
|---|---|---|---|---|
| Version | **2.5.2**, 22 December 2026 | **2.5.0**, 8 December 2026 | **2.5.1**, 18 December 2026 (the one that curves names) | registry.npmjs.org |
| Licence | MIT | MIT | MIT | the registry; each tarball's `package.json` |
| Needs | `@noble/hashes` alone | nothing | nothing | the registry |
| Audits, as its page says | Trail of Bits, August 2026, at 2.3.0, "everything"; Cure53, September 2024, at 1.6.0, Curve25519 and its base among it; Kudelski 2023, Trail of Bits 2023 | Cure53, September 2024, at 1.0.0 | Cure53, January 2022, at 1.0.0 | each README, "Security", on GitHub |
| Source files that are needed | some 280 KB, comments included | some 185 KB | some 95 KB | counted in the tarballs |

**Not confirmed:** (1) **No version above was itself audited;** each is later than its last audit, and I found no list of what changed since. Pinning the audited ones instead would leave out the mends since; I recommend the newest. (2) The reports themselves weren't read: cure53.de can't be reached from here; the README names copies in the repositories. Of the audit of August 2026 it names no report. (3) The size in the page: no page gives it for these parts. The README says 15 KB, compressed, for another curve whole; my guess is 60 to 100 KB. It is read off the first build.
*Turned down:* `tweetnacl` 1.0.3 (one file, Unlicense, Cure53 2017, "unable to find any security problems"): it has neither AES-GCM nor a key from a passphrase, so the program would need a second form of sealing and a second library all the same. The browser's own cryptography: whether each lets a page from a disk use it isn't known (Arch).
**Cases:** one file, `opens.test.ts`: the vectors of RFC 7748 (5.2), RFC 5869 (A.1), RFC 7914 (11, PBKDF2 with SHA-256) and NIST's AES-256-GCM; a page sealed by `found/part-locks` opens, so the two programs of one form are held together; another passphrase, a page cut, swapped or left out; a hostile web page among the copies stays text.
Words: `words/lawyer-page.ts`, some 30 sentences, given to the page as it is built, as the checker's are.

---

## S. What is left on Matter and on a document
**Notices:** `ncxmcpcwh` (A-3, A-4, B-9, 2-2; the rest is met or signed wording of `slice/case-facts`), `n5q042jw6` (three points). No contract.
- **A-3**, question.ts `questionShown`: a question in which this reader may agree (`laid[].handed.mayAgree`) stands open, with "Another member's look is wanted here" in its title.
- **A-4**, where the reason is `handing_unsaid`: if no word was given (`handed.said === null`), "because nobody has said yet who gave it, and when"; the days only where `handed.cannotBe` stands. Out of answer-shown.ts; the code's own words stay for other pages.
- **B-9**: where `judged.act.withdrawn` is `true`, one sentence at the head ("The event this goes by was withdrawn, as recorded by mistake", with its page), and in place of "Withheld" "since the event was withdrawn": standing.ts:48, 89, rule.ts:81, 176, and the note on an escalation (pursued.ts:335, 389). Alike whether or not a hidden paper holds the event: it goes by `withdrawn` alone.
- **2-2**: beneath a refused `link_cure` with `not_a_cure`, and under "undone" before it is sent, the way to the Timeline of the act's office, with the document given along.
- **Document:** beside an area's four edges the picture's size in pixels, and that they count from its top left corner (keeping.ts `edgeFields`); after `hold_in_place`, links to the holds that the reader sees on the projects to which the paper is limited (`litigation_holds`, asked only then; third list); `cited-by-says`: "Only questions that you can see are listed. An act set beside a rule in Matter, a case or a letter may rest on it too."
- And the sentence of a deletion at screens.ts:12653, as A has it, word for word.
**Cases:** ui/matter `waits-outside.test.ts`, `withdrawn-head.test.ts`, `way-to-timeline.test.ts`; ui/document `way-to-hold.test.ts`.

---

## L3. Whoever may see a source
In `slice/held-copies`, after L1.
- **Who:** at the first download every active member is asked of, as `intake/source-parts` does it: of a document by `bundleHistory`, and that each source behind it is among the rows of `OwnerLocked.seen` for them; of a detail or an item, by `seen`. What can't be told is nobody's. Written as owed before the file is given, and told by the item's own producer.
- **Told:** "A file was made for a lawyer. Something that you may see and others may not stayed out of it. You can hand it to the lawyer yourself." For which hold, only where they may see that.
- **`make_my_lawyers_file`** (taking, lock), password: a file of the same form, for 7 days, **24 hours after** they made it, with "You made a file for a lawyer. Wasn't it you? Stop it." It holds what they may see of what stayed out, and no word of more. That they did so is in a table of class `never`, read by them alone.
- **`expunge_from_taking`**: the reason's words, on the four grounds, `askHoldOf` over the hold, its ground given.
**Cases:** `sources-told.cases.ts` (two members with different sources; one who can't see the hold; the asker isn't told), `own-file.cases.ts`.

---

## J. The joining
- **`app/plane`:** `slice/held-copies` started after filings and holds, in `own.ts`, with its rebuild; the files of `capturing` and `importing` by digest, for a locked one alone, and only to it; `FILE_KINDS` gains `lawyers_file` (`{ taking, part }`) and `my_lawyers_file`, always to save, never to show, with no length said beforehand; `Release` gains `lawyersPageAt`, read as `checkerOf` reads; `filings` without `renditions`; `tableHeadings` if B2's item is in.
- **`dist/bundler`:** the entry `lawyers-page.ts`, built for a browser into one page among the interface's files (`release/lawyers-page.html`), its licences kept in it (`legalComments`).
- **Notices closed then, by reading:** `ngpwsg44a` and the seven on `m99y27`.
**Case:** app/plane `lawyers-file.cases.ts`: the download is the asker's alone, and nothing of it is logged. The bundler's suite, and `dist/installer`'s, are left to `ci`.

## A. The screens of letters and of a hold
**Notices:** `nt8h26t51`, `n8r27qm4s`, what is left of `n5ck463gh`.
- **A letter** (text-seen.ts, text-approve.ts, text-parts.ts, outgoing.ts): `approving` comes with the text, so the second asking goes; the details in the form above the credit, each "Leave it in", or for a document's name "Leave it in" and "Take it out", none chosen; beneath those in the words, that they are taken out by changing the letter; the approval names the documents that the file doesn't call by name (`unnamed`). In a packet names are whole, and its box of names left out goes. `exhibit_lists_people`, `detail_unsaid`. B-6: "Keep these words first." where the words stand in the field already; the language by name, its help without "a short code".
- **A hold** (hold-shown.ts, a new hold-taking.ts): "Take the locked copies out for a lawyer": asking with a reason ("An administrator reads this. Don't say what the hold is on if they can't see it."), agreeing, stopping, downloading, and who did what. In the administrator's browser the passphrase is drawn: 25 letters and digits in five groups, 125 bits; shown once; its last group asked for; then `lockFrom` of `found/part-locks`, and only the lock is sent. Both always read: "It **may** leave out what tells who a source is." and "A document goes in where nobody had recorded that a person gave it." Releasing: "Nothing can be taken out for a lawyer for this hold afterwards."
- **The constant sentence** (removing.ts; also acts.ts:2063 and items.ts:153): "It goes out of sight at once, for everyone, and can't be brought back. If a team has to keep things for a legal dispute, a locked copy may stay until that is over. Nobody can open it in Civicsmith, but a lawyer may be given it to read. This is said at every removal, whether or not there is such a dispute."
**Cases:** `details-shown.test.ts`, `read-with-text.test.ts`, `hold-taking.test.ts` (the passphrase is in no call and in no reading).

## B. Whose a paper is
**Notice:** `np7aqkctv`. `tellsOwn` (undoing.ts:55) also asks, of the participant's attestation, whether the words it cites name the office or its holder: found to lack every word of both, it tells nothing of whose the paper is, and the cure reads `not_the_office`, as the contract has it; where that isn't known, it counts as today. Wanted of `substrate/time`: that answer beside each attestation, three-valued. Look besides whether `readUnder` and `outcomeStands` still differ by a hidden paper on an act's own page, once `n1xy9wm8w` is in (left-u1.md, 3).
**Case:** `named-by-nothing.cases.ts`: a passage that gives only the day; one that names the office; not known.

---

## Locked copies: two members, and a thief

| | Who placed the hold (asks) | An administrator (agrees) | Whoever else sees the hold | A member who may see a source that stayed out | Any other member |
|---|---|---|---|---|---|
| Is asked | | To-do: who asks, why, that it is for a legal dispute | | item: may hand it over themselves | |
| Reads | each step; that it may leave things out | the same; what the hold is on only if they may see it | who asked, when, why; who agreed; each download | that a file was made; for which hold only if they see that | only the constant sentence at every removal |
| Gets | the file, sealed | the passphrase, once | | their own file and its passphrase | |
| Never reads | what is in it, how much, by whom it was removed, that something stayed out | the same | the same | that others were told | that there is a hold |
| **Kept** | the asking, its reason, each download | the agreement, until when, the lock (it only seals) | | that they made one: for themselves alone | nothing |

**Kept of the file itself: nothing.** Its size, seen while it is saved, tells roughly how much there is.

| A thief with one password | Gets | What stands in the way |
|---|---|---|
| a member's with no part in it | nothing, and no word of a hold that the member couldn't see | |
| the placer's | can ask, and gets a sealed file once an administrator agrees. Nothing readable: 125 bits by chance | the administrator; the placer and all administrators are told at the asking, and can stop it |
| an administrator's | the passphrase of a taking that somebody else asked for, without the file | **They can make themselves the second member:** a reset link for a plain member opens in any browser (`rhk8yx`), and a new member can be invited. So nothing comes before 24 hours are over, all administrators and the placer are told at each step, and any of them stops it. A new hold reaches only copies of its own day and later. *If nobody looks for a day, one administrator's password is enough* |
| a source's own member's | after 24 hours, what was removed and only that member may see; file and passphrase both | the member is told and stops it; only while a taking is open. What isn't removed the thief reads at once, as today |
| the file, lost by the lawyer or on its way | nothing readable | the passphrase goes another way, from somebody else; the page says so |
| the hosting account | everything in the storage, as today: a locked copy isn't encrypted there | nothing here. The screen says it |

## What is destroyed
Listed by the type `ExpungeGround` in an act's arguments and by the fields of `HoldAsking`. "Asked": whether a member who was told of a dispute is asked before something goes that only they saw.

| What goes | How it asks | Asked today | After P2 |
|---|---|---|---|
| A document; one that gives way to its redacted copy | `askHold` over it | no: locked | asked |
| Words on something of a project: plans, steps, a question's evidence, escalations, dates, success records, the journal, stances, a project's texts, a draft's copy, an observation, a hold's own words, an exchange on a conflict, a follow, a watch's notes, a standing act, a guide's or a script's proposal, a lens | `askHold` over the thing or its project | no: locked | asked |
| Letters, packets, determinations, aspirations, looks, plan replies, docket entries, notes, chats | `askHoldOf`, with the ground or `own` | yes | the same |
| What belongs to no project: lines, people, a wizard's script, a member's name, the inbox | over the whole team | nobody, rightly: others saw it | the same |
| What follows a document: an AI's words, a letter's passage, evidence, readings | `follows` | nobody: it goes the document's way | the same |
| What is cleared on its day | no ground | nobody is there: locked | the same |
| On the other three grounds | the ground | nobody: it goes for good, hold or none | the same |
| A locked copy | `destroy_locked_copy`; or a day after the last hold | | the same. Every later file lacks it; what the lawyer has can't be called back |
| The reason of a taking | | | `expunge_from_taking` (L3) |
| A purge | `holdCheck` | refused under any hold | the same |

## What leaves the team
By the fields of the types that carry it out; P2's alone.

| Type | Field | Today | After |
|---|---|---|---|
| `OutgoingFile` | `words`, and `says` of the line `stake` | details go unseen; a small count is stopped | each detail is shown, and left in by the approver or the words are changed |
| | `statements`, `lines` `discloses`, `advice`, `may_be_quoted`, `press_terms`, `answer_by` | Civicsmith's own, or a day | the same |
| | `exhibits`, and the line `contestable` | named without a name that holds a phone or a street; a list by race goes | each such name asked about; a known list stops the approval |
| A packet's file | its documents' names, exhibits, chronology, deadlines | names cut | whole |
| | the reason, theories, remedies, briefing | a small count goes | stopped |
| The lawyer's file | copied rows and files | doesn't exist | L1's table |
| A source's member's own file | copied rows that stayed out | doesn't exist | what that member may see |
| The record of a taking, in a team's copy | who, when, why | | goes along; the lock doesn't |

## Who learns of a hidden paper

| Place | Could tell | So |
|---|---|---|
| `exhibit_lists_people` | that a table of an exhibit was declared in a hidden project | only headings of tables that this call sees |
| `approving.details` | a document that the approver may not see | not listed; `text_withheld` says as much as today |
| `Approval.unnamed` | the same | by the reader's own sight |
| `approving` in one answer with the text | nothing new: it is the same call's sight | `null` for the assistant |
| A packet stopped for a count | a calculation that the maker doesn't see | not stopped for that, and said by nothing but `withheld` |
| `hold_unknown` at a removal | a hold | only to who was told of it, or placed it, and only of a thing that is theirs alone |
| The screens of a taking | how many copies, of what, by whom; that a source's were among them | the constant "may"; the count in the sealed page alone; no "0" |
| That nothing was there to take out | that nothing was removed | a file is made all the same, and says so inside |
| The item to a source's members | that a source's thing was removed, to somebody who didn't know it | only who could see it then; those not asked of read nothing |
| A document's link to a hold | a hold on a project the reader doesn't see | `litigation_holds` by their own sight, asked after the refusal, which is given only where everybody who sees the paper may see the hold |
| B-9 on Matter | whether another paper still holds the event | by `withdrawn` of the call alone |

## What becomes due, by reading
Counted from `package.json`; the cache decides.

| | Suites |
|---|---|
| The contracts of F and J | 14 |
| New words | 24, most of the screens; with the contracts 31 |
| `ui/…`, `dist/bundler`, `breach-effects`; the two new | 34 |
| H's first and third commit | 48 |
| H's second commit | **61** |
| `tools/world-stances` (`ne7rw81b2`), if it went here | 71, `case-checks` and `determinations` among them |

Left to `ci`: `dist/bundler`, `dist/installer`, `app/browser-tool`, `ui/shell`. **One list for all of P2, and none before.** The three `L` units with J and A alone would be some 27.

## Decided here (technical)
1. **Locked copies in a package of their own:** in `litigation-holds` some ten packages above it would be due for a contract that they don't use.
2. **The form and its page are a third package,** since the writer and the reader of one form belong together, and the program must not carry the page's cryptography.
3. **Twenty-four hours, every administrator told, and "Stop it":** landing-4-design.md had left out notices and withdrawing. One administrator's password would otherwise be enough within minutes. Some 60 lines. *Tradeoff:* a lawyer waits a day.
4. **The list of noble packages and not one file:** above, L2.
5. **The details are asked at each approval, and nothing is remembered** from one to the next.
6. **A list as an exhibit is found by what the record knows, and nobody is asked:** Arch's word was that it stops as the count does.
7. **`ne7rw81b2` doesn't go here.** One line in the tests' world; P1's list runs nearly all that it makes due. *Recommended: into P1 before its list runs.*
8. **Two cases for the line that 21 packages get.**

**No question for Bob.** Who takes the copies out, sources, a complete copy, and details in a letter are answered by 1363, 1366, 1371, 1349, 973, 1402 and 1405; so there is no question.md.

**For Arch's folds:** `5qbxm3`, `7vkb7r`, `0ww3af`, `m99y27`, `y830vm` lose "(not built yet)"; `y830vm`'s closed list also gets "or stop that"; `0ww3af` also a source's member's own file, with a password; `7vkb7r` the day's wait; `zs1b3b`, last paragraph: by 1405 a letter names a document whole where its approver leaves it, and a packet always; `rh116q` holds for a packet's own words; entries for `slice/held-copies` and `found/lawyer-file`.

**Not verified:** the suites by the cache; that `OwnerLocked.seen` still answers what is needed of a source whose own rows went (L3 looks first; what can't be told is nobody's); the size of the page; whether a browser opens a page of 270 MB (200 MB as base64) well, tried by hand once before A ends; which of the 21 packages' older cases turn by H; whether Port B has drawn `np7aqkctv`'s item.

**L1 as read (2 January, read-l1.md):** in its table of states, either of the two being gone is `suspended`, which can be stopped and goes on once they are back in time; `over` is the time, the release or another asking. Told at each download, not the first.
