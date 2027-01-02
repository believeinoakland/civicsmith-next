# The description of S held against the code (read at cd088e6cfd, the mends of part 8 up to 2f790394c1 by their lines of src alone, not their new cases)

Weight 1 to 5. Nothing of the code was changed. "pr-n" is the builder's paper; landing.md has each put right.

## Faults of the code, or of words on a page

1. **(3) "You see all of it." is told to administrators and the founder of every listed project they haven't joined, and isn't true any more.** ui/projects projects.ts:341 (`seesListed`, :113) -> edge/words screens.ts:5721 `screen.projects.listed-whole`. No part named it. *Mend:* "You can read its work. Its owners decide who joins." No test holds the sentence; projects.test.ts:167 cites the rule only.
2. **(3) A run's page can say "It proposed nothing." to somebody from whom its proposals are kept.** slice/assistant read.ts:350-371 (`counted`) leaves them out, shown.ts:132 gives `made` from that, ui/ai conversation.ts:680 then says `screen.assistant.proposed-none` (screens.ts:246). Its own member meets that once a paper is limited away from them or they left the project. Before S it came only where the words were the proposal. Nothing on that page says that something was left out: `hidden` of `Counted` is read by shown.ts:27 alone, to leave out which bound ended the run. So pr-5 ("says as before that something was left out", and ruling 7) is **wrong**. *Mend:* the words alone, for everybody alike, as the To-do has it already (items.ts:1307): "It made no proposal that you can see."
3. **(2) The limited paper's page promises more than holds.** `screen.document.limited-says` (screens.ts:3232): "Where something they can see rests on it, they are told only that something is withheld", administrators now included. But an open project's own work that quotes or names it is read by them whole: breach-effects bundles.ts:142-163 ("## Affected", and edges to the papers), and letters, by filing-facts sight.ts:143-155, which counts a paper limited to the text's own project as seen by all its readers. Arch's answer 4 leaves the closing to T; the sentence is told today. *Mend:* "..., they are told only that something is withheld. What a member wrote of it in a project's own work stays for whoever reads that work." Arch's to say, since the sentence is a promise.
4. **(1) Two comments of kernel/authority say "in full"**: contract.ts:672 (`ProjectDiscoverable`, "so administrators outside it see it in full"; its words were mended, this wasn't) and :772. *Mend:* "see its work". A comment only, but the contract opens what stands above it: with the next change of that contract, or now, before any suite runs.
5. **(2, older than S) Two packages answer one question differently: a question in an AI's words, named as a matter of a hypothesis.**
   - *While it stands:* understanding named.ts:98-104 and :149 ask the record alone (`heldAndVisible`), so a hypothesis that names it is told, with its id, to somebody who isn't told of that question. project-stances seen.ts:45 says `withheld` of the same (`isKeptQuestion`), and the contract of `questionSeen` (slice/inquiry) says that a package asks it and not the record.
   - *Once it went with the AI's words:* named.ts:150-158 takes it as seen by everybody (no limit is held), where project-stances says `untold` since part 4 and the assistant keeps it from all but the run's own member since part 5. It can go although a hypothesis names it, since only the question that a hypothesis is *on* is kept (hypotheses.ts:272).
   - *Mend:* there call `questionWorkedOn` for each question named too, and let `#held` and `#judged` ask `questionSeen` of a question that is held. Not a must for S: a notice on slice/understanding, or T.
6. **Mended by part 8 while I read (weight 3, read-7.md finding 3):** case-drafts free-words.ts, flags of a case. By its lines right: `taken` is never `null` for a flag, so an owner who is kept from the reads is told it without why.

## Where a part's paper is wrong and the code is right (put right in landing.md)

1. **(4) pr-3: a duty "can't come out firmer about a government than that reading is".** True of the outsider's reading, and hides what changes: an administrator who read "met" by an event or payment that only a limited paper shows reads **"overdue"** now. obligations occurrences.ts:625 (`matchSeen`: a match by an unseen event is none), :973 (overdue where nothing is unread). Every other member outside reads so already, by `8vc2p7`. So "nothing turns firmer" holds of the record and of what is published, and not of this one reader. It is told under "What never turns firmer". If Arch doesn't want it, the only other answer is an "undetermined" that tells of something hidden.
2. **(3) pr-2: "Nobody tells an administrator that such a paper is there."** They are told in three ways, each as before S: the member's page counts what that member alone can share or open, with no sight asked (withholding confiding.ts:80 `heldInConfidence`; ui/settings one-member.ts:376); own work may quote or name one; the whole copy holds them. Said now.
3. **(2) pr-6: an address is "listed, and withdrawn, only by whoever may see the run and all that it had read".** Withdrawn only by the run's own member (gathering told.ts:142-146, `member === ctx.caller`).
4. **(2) pr-5 and pr-6: "whoever set one aside keeps it".** Only while they see the run's project and what the proposal names: contradiction candidate.ts:287-301 (`isOpenTo && isOwnAside`), time proposals.ts `toldTo` (after `seen`), review suggesting.ts (`isOfSeen`), ties placed.ts `telling`.
5. **(2) pr-5 doesn't say that a run's own member loses its open proposals too,** once something it had read is kept from them (carried.ts:127: only the run itself is excepted). Said now.
6. **(1) pr-6 and the owed page b34-sight-told.md differ on `jxjkb9`:** "holds as it stands" against a changed text. Its text says nothing of who is told, so I ask for the addition.
7. **(1) The papers name no canon entry for three changes:** `y0cd3w` (to whom the task goes), `gkb9v6` (the exception for letters and cases: its text says that nobody is told who doesn't see every input), and that exception in the new rule itself. All three under "For the folds".

## Across the parts: one question, one answer?

| Question | Answers | |
|---|---|---|
| Does a limit in confidence open to who only reads? | No: record rows.ts:419, find gate.ts:111, network reads.ts:65, time events.ts:1353, docket held.ts:27, follow-readings state.ts:183, docket-inbox suggestions.ts:42, question-keeping targets.ts:62, understanding named.ts:150, withholding items.ts:58, provenance kernel.ts:191, ui/feed state.ts:99, watches links.ts:147 | one |
| Does that hold for what a run had read (parts 5 to 7)? | Yes: assistant read.ts:206 asks `thingsSeen`, which asks `limitLetsIn`. So an administrator who hasn't joined isn't told what a run proposed that had read the limited paper, and is told what one proposed from the project's own work | one |
| A question that is gone | stances `untold`; assistant: gone to the run's member, kept from others; understanding: seen by all | **differ: fault 5** |
| A row that is gone | assistant: the run's member alone; stances: `untold`; understanding and time: by the limit that they kept | differ rightly: only the last two kept who could see it (rulings 9, 14) |
| A hidden proposal that a member set aside: does it stop the next run? | ties, review, contradiction: no. withholding: yes | differ with a reason (rulings 22, 23); no paper had said so |
| An AI's flag: told, or not, to whoever is kept from why? | letters, cases: yes, without why. Places to cover: no | differ with a reason (rulings 20, 21): only the first two are waited for (redacting.ts:492 asks for no flag) |
| May who hasn't joined limit to, or share with, an open project? | limiting: no (limiting.ts:161, record write.ts:1205). Sharing: yes (confiding.ts:237, `projectFence` says open) | differ with a reason (ruling 6) |
| A taken-up proposal whose edit the reader may not see | bare, everywhere, once part 8 is in | one |

## Each ruling, by its lines
1: authority sight.ts:22-36, record rows.ts:419-426. 2, 3: ops sight.ts, kernel.ts:214-225. 4, 5: record-declared declared.ts:49, types.ts:99, the thirteen declarations. 6: as the table. 7: write.ts:1121-1123, 1205-1209. 8: restrict.ts:126-132, write.ts:1169. 9: understanding named.ts:150, time events.ts:1353. 10: assistant read.ts:409-418, contradiction-acts judging.ts:139, app/plane assisting.ts:459. 11: ui/feed tasks.ts:276-283. 12: watches links.ts:138-165. 13: work told.ts:88-99, assistant read.ts:279. 14: read.ts:163-170, 218. 15: stances seen.ts:22, read.ts:171. 16: told.ts:95. 17: told.ts:96, ties removed.ts:33-50, 138. 18: review suggesting.ts:24, office-acts told.ts:61, sweeps free-words.ts:99, part 8. 19: read.ts:338-372. 20: filings eyes.ts, case-drafts free-words.ts (part 8). 21, 22: withholding redacting.ts:86-111, 131-191, confiding.ts:383. 23: ties themes.ts:323, review suggesting.ts:96, contradiction recommendations.ts:155. 24: contradiction candidate.ts:287. 25: gathering told.ts:45-53. 26 to 30: content making.ts:206-220, 385, proposed.ts, attesting.ts:76, tables.ts:66. 31: understanding named.ts:83, steps finds.ts:404 (by read-7.md).

## For the coordinator
- **The branch carries the AI part of B3 (item 1426), which isn't on main** (f123c615a0 looked at). The description says nothing of it, and is true of S alone. S lands after it, or needs its text too.
- nbdjf6v51 is left out of ids.txt: its first half is met whole, and it asks "besides" for what rests on such a paper, which own work still shows. Closing it, naming T, is yours to choose.
- No owed page that I saw speaks of contradiction-acts' changed contract (part 8): `merged --dry-run` after its last commit will say.
- PART 8 stands in landing.md in four places: the sentence pointed out, after ruling 31, under "Places that say it otherwise", and under "What was tested". Faults 1 to 4 belong there once decided.

## Not checked
- Test cases line by line, and the claims on how many runs there were (taken from left-1.md to left-7.md and the readers' papers).
- The 86 places of `2x4bv8` and `jgrw4q`: the list from the canon's own answer, ten read by me, the rest as read-7.md has them.
- Each caller of `proposalsTold` that the readers call sound: interpretation, money, following, docket-inbox read by me; the others not.
- steps finds.ts:404; export's treatment of `proposed`; litigation holds reaching limited papers; the new test files of part 8.
