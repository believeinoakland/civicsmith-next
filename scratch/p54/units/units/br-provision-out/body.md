# A provision that was entered wrongly can be withdrawn; what only a hidden paper tells of a law counts for nothing; and whoever sends a letter or a counsel packet is told what they may see that says otherwise of a rule in it

A section of a rule was entered by its number and a passage, and could never be taken out: a wrong passage stayed the rule's words for good, and a law that names no section could be read as speaking by it. It can now be withdrawn, with a reason, and entered again only as it was. Technical, under what Arch #35 settled on 30 December (`docs/harvest/ARCH-HANDOFF.md`); none of it is Bob's words.

## What is built

- **`substrate/norms`**: `withdrawFact` takes a portion, and withdraws the force confirmed of it with it, by the same reason, each told by the feed. `portionOf` answers none there. Whether it was in force is `undetermined`, reason `provisionWithdrawn`, in `inForce`, `versionInForce` and `endOn`; only on a day on which the whole norm surely wasn't in force is it "not in force". An override by it leaves open what it displaces. `portionsOf` lists it, marked. No table, no migration, no new act.
- **Its number stays taken.** `holdPortion` takes there the same passage and the same requirements again and refuses all else (`portion_held`), also once the withdrawn words were expunged.
- **`substrate/norm-binding`**: where no section is named, a withdrawn one is no longer looked for by its passage; where it is named, what a law imposes by it isn't known to bind. `readNorm` lists those that stand, and gives a member's own call the withdrawn ones apart (`withdrawnPortions`).
- **`substrate/obligations`**: a duty under it stands with that doubt, and rests on the provision's paper still, so nobody who may not see that is told; once a paper of it that was open to all is gone, on that no more, or a table of the duty's acts could never be made.
- **Once its words are expunged too it stays withdrawn**, to whoever could see them as they went: a law that speaks by it, or an override by it, isn't firm again (`withdrawnPapers`).
- **`substrate/analysis`**: no figure is measured against it any more. One measured before keeps its figure and its "met" or "not met", which are the policy's own, but says from that moment no more that a duty of that provision was met, so what is overdue is then undetermined; and is stale from the next hourly pass to whoever sees the provision. It says so again once the same words are entered again.
- **`slice/norm-answers`**: an outcome by it goes at once, stays in the history, and is there again if the same words are entered again. An override no longer says of it that it stood, also where nothing states when the rule ends. A project in which its paper doesn't count is told that this isn't known, and not that it was withdrawn. A determination made by it is read on, with its history, by whoever may see all that it names; naming the provision anew is refused, as of one that isn't held.
- **`slice/following`, `slice/inquiry`**: a withdrawn provision leaves it known whether a change of a policy is held; no question is asked about it.
- **The rule's page**: "Withdraw this" on each provision, what that does, the withdrawn ones beneath with who, when and why, "Enter it again as it was", and the way to correcting the rule. The words of `portion_held` and `portion_unknown` say it too.

## What a member meets, and the tradeoff of each

1. **One wrong passage still means entering the rule again.** *Tradeoff:* more work; in return no duty, outcome or case comes to rest on other words unseen.
2. **A withdrawal isn't refused while something names the provision, and the page can't list what does.** *Tradeoff:* a member may be surprised by what turns undetermined; a refusal would keep false words in force and could tell of a project that they can't see.
3. **The same words may be entered again under the number.** *Tradeoff:* what had fallen stands again with nobody looking at it; it rests on exactly what it rested on before.
4. **The provision's confirmed force goes with it.** *Tradeoff:* undoing a mistake takes a second act.
5. **Links and overrides that name it stay and count.** A repeal of "5" still ends "5(a)". *Tradeoff:* a wrong one has to be withdrawn by itself; but each rests on a passage of its own and may be right.
6. **A published case stays as published, and its owners are told.** *Tradeoff:* it shows the wrong section's words until they publish a correction, as with every other change today.
7. **A breach already pursued by it stays one** until the act reads as followed under a rule that is right. *Tradeoff:* a letter's ground may be gone while the escalation stands; its statement isn't made any more.
8. **Whoever may not see all that the provision names isn't told of the withdrawal, or why.** What they read of the provision, a refusal too, is as before. Its confirmed force, where they saw that, is no longer there for them. *Tradeoff:* it goes without a word; the reason may speak of what they may not see.
9. **What an AI reads.** `read_norm` gives it neither the provision nor the force that went with it, no reason and no new field. `norm_in_force_at` of that number, and the determination of an act by it, answer `undetermined` with `{"provisionWithdrawn": "5"}` where they said "in force"; `norm_binds_at` of what a law imposes by it, `undetermined` with `in_force_undetermined`; `read_law_provision`, that there is no such part. Who withdrew it, when and why it reads nowhere. *Tradeoff:* it can't say why, only that it was.
10. **A duty under it can't be changed in other respects while it names it:** its due date can't be corrected, for instance. On the page it is withdrawn and adopted anew by the right provision, or changed once the same words are entered again. *Tradeoff:* one more step; in return nobody confirms a duty anew on words that are gone. So it is today of one whose passage was expunged.

To undo it: `withdrawFact` refuses a portion again; those withdrawn by then stay so.

## For the canon

- `vnn0g9`: "portion" among what is append-only and withdrawn, and: "A portion that is withdrawn keeps its number: what names it is undetermined, but where the whole norm wasn't in force, and only the same words may be entered there again. Its confirmed force is withdrawn with it."
- `2mgj7s`: "It is answered, too, of a portion that was withdrawn, but on a day on which the whole norm wasn't in force."

## In the same joint: what only another project's paper tells of a law counts for nothing in a project (nb0k0387x, npn2recxk, nc0vjnr8f; Port B)

Technical, by sessions of Port B, under Bob's delegation (items 208 and 243); none of it Bob's words. **Whatever it is: an end, a move, a later version, a correction, an override, or the day of any of these.**
1. A version counts by the papers of its text, its first day by the paper that gives it. *Tradeoff:* where the day alone is hidden the answer stays "not known", and somebody may guess why.
2. A hidden correction is as none. A visible one after it corrects the first only where both have one key and it surely starts no later. *Tradeoff:* the project may go by the entry that was wrong.
3. What only a hidden paper made firm is firm no more. *Tradeoff:* fewer firm answers until the paper is opened.
4. All that bears on a law's end is listed by `mayEndBy`, beside `BindingTurnsOn`. *Tradeoff:* two reads for whoever leaves things out.
5. `bindsWithout` tells norms that count for nothing (`without`) from those that only say nothing themselves (`silent`). *Tradeoff:* one more argument.
6. **A repeal, a move or an override goes by its own letter alone,** though another part of the text of the law that makes it doesn't count: a project never reads "binds" against a repeal that a paper of its own states. The letter of an override doesn't show that its norm held, so by one of such a norm it isn't known whether the other gave way (unless such a day excludes it), and that norm isn't named. What such a law tells beside the letter counts only where a paper that counts is cited for it. *Tradeoff:* the project knows of a repealing law whose whole text it may not see, as its own paper already says; an order that ended at an event may still read as not known to be over; and a vote that took back that law's own enactment isn't told where only the hidden part would link the two.
7. **A leg of a case is told by the same list, twice: by what counts in the project, and by what of that may go out.** `restingElse` names in one place all that is left out, and `bindsWithout` alone judges the rest; item 1304's second working of it (`stoodByLost`, `bindsBy`) is gone. Where the two differ, or the project's own papers tell otherwise, the leg is undetermined. Where it is firm and the whole record tells otherwise, 1304's statement of a conflict stands beside it. *Tradeoff:* a case has more papers judged alone.
8. **A known-through record is left out by its own id, and the day through which a codifier's copy is current by its document.** A copy whose day only a hidden paper gives reads as stating none. *Tradeoff:* the law reads in force there past that day, with the conflict beside it in a case; before, "not known past that date" told of the paper.
9. **A prepared case is void once the day moves of an event by which a law on the way may give way,** by what the project's own sight sees of it. What another project's paper says of a visible vote is no cause that an owner is told of and can't find. *Tradeoff:* a case is void more often, also where the day moved and the answer stays.
10. **Which paper may go is asked only of a thing all of whose papers count in the project.** *Tradeoff:* none known.
11. **Where the two meet:** a provision that was withdrawn is undetermined where its law's text counts; where that doesn't, the law is passed over with it, or, for an override by it, it isn't known whether that holds. A leg on such a provision can't be carried by a case, since its words are the rule's no more. That it was withdrawn is told to no project in which its paper doesn't count.

## And three small mends

- **One paper is enough** (the third report of `nzt3s5hmb`). Where a rule's stated first day and two captures both say from when it stood, one that counts is enough; so too of its last day and a record that it was known in force. The second report, a rule read as in force by a later repeal that only a hidden paper tells of, is met by the above, with a case.
- **The date of a codifier's copy:** ruling 8, in `slice/norm-answers` too.
- **A plan's page** offers for an option taken up since only to remove why it had been set aside, and that only where it is told (`nvbjty6hx`).

# Whoever approves a letter is told where something that they may see says otherwise of a rule in it (npm9805bv, on g137f4)

Decided by the sessions of Port and Arch #36 under Bob's delegation (items 208, 243); none of it Bob's words. Item 1304 did the like for a published case. The letter itself says nothing of it: Bob, in the viewer, 31 December 2026, on `qv5na3bvp`: "As recommended." (item 1318).

**Built.** A letter or a filing states or names a rule by what everyone may see in the project where the act was looked into. Where a paper that not all of them may see shows that the rule had been repealed, replaced or overridden, that the vote on it was reversed, or that it didn't bind the office, a member who may see that paper is now warned before they approve the letter, with each rule it concerns. They may approve all the same. The warning stands until the letter is recorded as sent, so it also reaches a member who approved before the paper came in, and one who approves again. A member who may not see the paper gets no hint: no warning, refusal, count, or difference in the page, the file or the stamp. Of two approvers each is told by their own sight. Nothing records that anybody was warned.

The comparison is one item of `slice/norm-answers` (`isRuleToldOtherwise`), beneath both `slice/filings` and `slice/case-checks`. It asks how the rule stood in the project's own sight and in the caller's, on each day of the act on which it may turn, and nothing of what neither sees. `slice/case-checks` keeps its own copy until its other changes have landed.

**Readings that a member meets, for Bob to overturn**
1. A letter counts where it carries Civicsmith's statement, whichever outcome that gives, where its blank for the rules is filled, or where a sentence cites a determination. *Tradeoff:* a rule that a member only types into their own words, citing nothing, brings no warning; and a sentence that cites a determination brings one though it says nothing of the rule.
2. It is told also where the hidden paper only leaves open how the rule stood. *Tradeoff:* the warning may concern a paper that only casts doubt; it says "or leaves it in doubt".
3. Where the project's own papers leave the rule open, nothing is told. *Tradeoff:* the member isn't told that something hidden would settle it.
4. It refuses nothing and asks for no acknowledgment. *Tradeoff:* a member can pass it by. An acknowledgment would be a record that there is such a paper.
5. It is told only to a member who may approve that letter and sees the project of the determination in full, by taking part or as an administrator. *Tradeoff:* one who approves a letter elsewhere, and whom only a published case lets into that project, isn't warned even where they may see the paper; otherwise a paper that they lack could be guessed from the warning.
6. It is judged as the page is read. *Tradeoff:* a paper that comes in between reading and approving is told only afterward, while the letter isn't yet sent.
7. The page judges the latest version. *Tradeoff:* a member about to send an earlier version that they approved is told of the rules in the latest one, where they approved that one or can.
8. If nobody who approves may see the paper, nobody is warned. That follows from telling such a member nothing.
9. It is of the rule; a hidden paper that gives the act another day counts too, where the rule stood otherwise on that day (below).

**Not built:** the same for the laws that an action goes under, and the other laws that a rule's list asks of.

**To undo it:** the approver is told nothing again. Nothing is kept, so nothing has to be put right.

**For the canon:** `vfprv3`, a paragraph more: "Before they approve, a member is told of each rule that the text states or names of which something that they may see, and not everyone in the project where that was determined, says otherwise whether it was in force or bound the office. Whoever may not see it is told nothing, and nothing records that anybody was told."

# The same for whoever may take a counsel packet out (nhsgmck2h, nyr6py0q8; Port B)

A packet for the team's lawyer carries Civicsmith's own statement of each rule, worked out by what counts in the project of the determination alone. Where a paper limited to another project shows that a rule in it had been repealed, or that it didn't bind the office, nobody who assembled the packet or took its file out learned of it, though they could see that paper. They are now told on the packet's page, as a member is before they approve a letter. The packet and its file say nothing of it, and nobody else learns that there is such a paper.

With `nb0k0387x` met above, a repeal that only another project's paper shows no longer turns the project's own outcome, nor what a letter or a packet states, for everybody.

## Decided

- **A member is told beside the packet, in what `readPacket` answers (`otherwise`), and not in an op of its own.** *Tradeoff:* a look carries what only the page needs. `assemblePacket` doesn't answer it, so whoever calls that without the page has to read the packet.
- **Told is a member in their own session who may act in the packet's project, sees the version whole, and sees the determination's project in full, administrators among them.** *Tradeoff:* a colleague who only reads is warned too; but any of them may take any version out. An AI is told nothing, always.
- **An empty answer never means that nothing disagrees.** It says only that nothing is told to this call, and the contract says so. *Tradeoff:* a caller can't tell "none" from "not for you", which is what keeps the paper hidden.
- **Counted is every rule of each determination that the packet is about, with a statement or without; and the rules of its action where the briefing gave this reader its statement or its rules.** *Tradeoff:* a warning over a rule of which the packet gives only the name.
- **`slice/filings` alone judges it, for a letter and for a packet (`rulesToldOtherwise`), and one function of `ui/action` draws both.** *Tradeoff:* the packet's package rests on one more function of the letter's.
- **The page draws the warning once, in the head,** above everything there is to read and above the press for the file. *Tradeoff:* it isn't repeated at that press, at the foot of a long page.
- **A packet's file no longer says whether something moved.** That goes by the sight of whoever takes it out, so two members' files of one version differed, and one of them told the other of a paper kept from them. *Tradeoff:* a file doesn't say that its version is out of date. Its version and its day stay in it, and the page still tells the member. A file made before stays as it is, since none is kept.
- **A paper that gives the act another day counts too, for letters and packets alike.** Where the rule stood on that day, by what the member may see, otherwise than on each of the days that the project's papers give, they are told. `isRuleToldOtherwise` of `slice/norm-answers` takes the events of the acts for that, not their days. It is the twin, for letters and packets, of `nts1wwfe5`, which is about cases and stays open. *Tradeoff:* where the rule stood alike on both days nothing is said of the other day, nor where such a paper shows only that the act was called off: the warning is of a rule. The words of the warning, for a letter and for a packet, say that it may be about the act's day.

Whether a packet or its file should itself say that something disagrees isn't decided here. On letters Bob has answered (`qv5na3bvp`, item 1318: a letter says nothing, and only the approving member who may see it is warned); nothing here goes against that.

## For the canon (Arch)

- `7616x2`, to be added: "Before they take a counsel packet out, or make its next version, a member is told of each rule in it of which something that they may see, and not everyone in the project where that was determined, says otherwise whether it was in force or bound the office. Whoever may not see it is told nothing, and nothing records that anybody was told. The packet's file doesn't say that something in the packet changed since it was made."

## Who must act

Nobody. `ui/action` draws what `readPacket` answers, `slice/counsel-packets` asks `rulesToldOtherwise`, and `slice/filings`, which alone uses `isRuleToldOtherwise`, gives it events, all in this change. It stands in `docs/engineering/slices/port/owed/sm-b19-counsel.md`.

# What a policy that one project keeps to itself says of a rule counts for nothing in any other project (the fourth report of `nzt3s5hmb`)

Technical, by the sessions of Port under Bob's delegation (items 208, 243); none of it Bob's words.

A policy can be limited to projects by itself, though its paper is open or was opened since. In every other project it still counted, and nobody there may see that there is one. By its adoption or repeal of a rule another project's outcome could read firm where its own record left it open; by a later version or an override it could read "not known" where its own record was clear; and so did a leg of its case. Now an outcome and a leg read as though the policy weren't recorded. In a case, where the project's own papers tell how the rule stood and the whole record tells otherwise, the conflict with a record not shown stands beside it, as item 1304 has it.

**Readings that a member meets**
1. A policy that is limited and whose paper is open counts only in its projects. *Tradeoff:* another project may state an outcome that the open paper, read by itself, would contradict; it has to record the policy itself, or have it released or shared.
2. In a project that may not see the rule itself no determination names it, also for a member who sees both: it is refused there as one that isn't held, as a rule whose paper is limited is already. *Tradeoff:* they have to make it in the policy's own project.
3. A repeal or an override of which only the event is hidden still leaves the rule open, by its own letter. Unchanged.

**To undo it:** the policy counts by its paper alone again; nothing is kept, so nothing has to be put right.

**For the canon:** none; `jppjc8` and `8vc2p7` say it.

# A table or a calculation that rests on a limited paper which was already gone (n5ncxb1q2)

Technical, by the sessions of Port under Bob's delegation (items 208, 243); none of it Bob's words.

Where a paper of a withdrawn provision was limited to a project and expunged, no table of that duty's acts could be made any more. It can now. The table, and every calculation on it, keeps by its id alone that the paper had gone before it was made: it is seen by whoever could see that paper as it went, and by nobody else, and doesn't go with it. Asked by the whole record which documents it is seen by, it says that they can't all be told; so a success, a case or a leg isn't told that it shows nothing of a project's own. A workbook bound to such a table is noted for the paper too.

**Readings that a member meets**
1. Whoever couldn't see that paper sees neither the table nor a calculation on it. *Tradeoff:* they aren't told that there is one; naming the paper to nobody would have told them something of it.
2. A case that rests on such a calculation doesn't become ready, since nobody can say any more what the paper was. *Tradeoff:* it takes another calculation, one that doesn't rest on that provision.

**To undo it:** such a table is refused again; those made by then are kept, and seen by nobody.

**For the canon:** none.

# Five flaws that the first run of the whole program showed

Five flaws that the first run of the whole program with its interface showed (31 December 2026), each mended where it arose.

- **ui/assets:** every box that scrolls is placed now (a member's page, the dock's body and foot, a public page, a dialog, a wide table, a graph). A label hidden for the eye in one hung from the document itself, so that on a long page all of Civicsmith could be scrolled out of sight. A small test holds it for every rule that scrolls.
- **slice/project-stances:** a name that is no project's is absent before anything is asked of what a case opened. A screen whose address names no project is told that there is no such project; before, the program failed.
- **ui/action:** the way to the notice of a hold on a project names the project in words, so that the screen opens.
- **slice/case-preparation, slice/case-evidence:** no case could be prepared, since the mark of how a case stood when it was checked held when its evidence was read. It holds that no more; the acts, copies and marks behind the evidence stay in it, so an act done and undone still moves it (a mark on a photo that is made and taken back before the preparing moves nothing, since the copy is made anew then). New item `evidenceAlike` of `slice/case-evidence`. The tests let the clock go on between checking and preparing.
- **ui/matter:** where its address names nothing, the page asks the program all the same and says that there is no such determination.

Nobody must act for the new item. No migration, no op, no code or word changed.

# What an answer said that rests on a limited paper held no more is of the projects it was limited to (nsm09n3t9)

Ann, in project A, has the assistant read a table of an office's acts. The table rests on a paper that was limited to A and had been expunged before it was made. She leaves A. The table was gone from her sight, but what the assistant had told her of it wasn't. Now both are. It closes the flaw `nsm09n3t9`.

`app/plane` alone: what an answer's words are of (`src/named.ts`) now has, for each thing that is held no more, every project that it was limited to as it went, by the record (`wholeRestriction`). `slice/assistant` already judges those at every showing, and nothing of it changes, nor any contract, table or migration.

It goes with `claude/br-table-gone`, on which it stands: the rows are kept once, as a run reads, so words told between two merges would stay open for good.

### Rulings
1. **The projects are kept with the words, not the paper.** The notice's other proposal, the paper itself whenever it went, would refuse the whole answer to the AI, and would hide it from A's own members too. _Tradeoff:_ a project's row can't say "any one of these"; see 2.
2. **Each project of the limit is kept, whatever project the thing was made in.** An AI from which one of the projects is kept isn't let in to such a paper, and mustn't be told of proposals that rest on it. _Tradeoff:_ a member who is in only some of several projects that a gone paper was limited to loses words that they may have. That errs toward hiding. It reaches a case too: what stands against its claims is worked out in the sight of its project alone, which never holds several projects, so an AI's suggestion against a claim, made after such a reading, isn't put to the owners before they sign. The exact judging lies in `slice/assistant` and waits for the design of the exchange with an AI (item 1313): flaw notices `n7dwgtf13` and, for the case and for other runs, `nbtmhyvq1`.
3. **It holds for a gone limited paper or norm that an answer names outright, not for tables alone,** since such an answer may quote it, and was open to who had left. _Tradeoff:_ the loss of 2 reaches those answers too.
4. **What an AI is told, plainly.** The run that did the reading is told the same as before. Another run no longer hears of the proposals that a run made after such a reading, unless it is over the one project that the paper was limited to; for a paper named outright too, of which `main` does tell it. Where the paper was limited to several projects no other run hears of them, not even one over a project among them, since an AI's sight holds one project at most. That is within the rule, since the standing judge only withholds; Arch has agreed to it. _Tradeoff:_ a run that isn't told may propose the same again.
5. **The hour stays.** A document removed within the last hour is still named itself, since an op that was answering meanwhile may have given its words. _Tradeoff:_ a table read in that hour is refused to the AI, though it might be told.
6. **What was purged stands as on `main`.** Naming it would refuse every answer that merely mentions it.

Rows kept before this for an answer that names such a paper outright can't be told from others, and stay as they were kept; `n7dwgtf13` says so.

Comments in `src/named.ts` that said no word of an answer is of a paper removed long ago are put right.

### Tested
The types of `app/plane`, and `test/named.test.ts`, new: a table by its key over a gone paper that was limited, that was open, and that was limited to two projects; a gone paper and a gone norm named outright; one just removed; one still held, for which the limit isn't asked; and what is published.


# What the setup page tells somebody who isn't signed in (nf9kwrvzr; Port B)

On a copy that was claimed already, `/setup` told whoever wasn't signed in that Civicsmith was waiting to be claimed. It now says only what is true whether or not the copy is claimed, and offers signing in at its head; so nobody outside learns which it is. `ui/entry`, with its words in `edge/words`.

# substrate/analysis: a calculation is told as stale only while it reads otherwise to whoever is told, and a duty isn't overdue by a mark just undone (n3d4cwks4)

Stacked on `claude/br-provision-out`. It merges without a conflict with `claude/br-table-gone` (87064362a8; tried again after the reader's commit), by `git merge-tree`.

**What changes.** A mark says since when a calculation is stale, and to whom. Whether it still is, is now asked of each member's own reading as they are told: on its page, in lists and searches, in `staleSince`, and in what a duty is measured by. Before a change of a duty is recorded, the marks of the stale evidence are asked anew, so that nobody is told "Overdue" for good by a mark that a letter had just undone.

### Rulings (technical, under Bob's delegation; none of it his words)

1. **That a calculation is stale is told to a member only while it reads otherwise to them, asked as it is told.** *Tradeoff:* the figures of a calculation with a mark that concerns the reader are judged once more at each read. One that isn't marked costs nothing.
2. **A mark undone in this way, and brought back before a pass, is one run:** nobody is told anew. *Tradeoff:* whoever reads the feed between and goes on from that position isn't told again. No caller keeps a position.
3. **Before a duty is judged, the marks of its stale evidence are asked and kept anew,** the lowest input first, each kept before the one above is asked (`staleAgain`). Only evidence that can count is asked (dated, a mark standing, and not one by which the rule wasn't met), once in each part of the work. *Tradeoff:* a duty with stale evidence costs one calculation marked anew each time that it is judged, and `standingMark` may move up to an hour sooner.
4. **The scheduler's call with every project in sight goes by the marks,** since it speaks for all readings at once. *Tradeoff:* what asks with that sight may read "stale" for up to an hour more, and tells nobody by that.
5. **A calculation taken for a case goes by the mark** (`calculationForCase`). A case asks after it by `standingMark`, which a mark undone and brought back doesn't move. *Tradeoff:* a case may call a calculation stale for up to an hour too long, as before. Flaw notice on `slice/case-checks` `whatMoved` (a second report, under `n018fy9zm`).
6. **`staleSince` can be asked of one calculation.** `slice/question-reading` asks so, and no longer reads the whole feed for each leg.

7. **A mark names everything by which its reading sees what makes the figures read otherwise:** each payment that members spoke of together with the calculation's own, by the payment's own id; each paper that says how settled one of these figures is; the paper by which a table's row is read now; and, where a table reads otherwise, each paper that this table, a state of the same among the inputs, or the table that took its place was declared from, with the project that it was made in. A payment is named by its id because `substrate/money` alone knows all that one is seen by: its paper, the table and the project it was read in, and the crosswalk that says whom its row names. What a payment comes to be seen by later is so covered without a change here. Nothing is named that the reading itself doesn't see, since it would drop its own mark at once. *Tradeoff:* one of them may have had no part. If it is limited, whoever can't see it is told of the staleness no more, and anew from the next pass if their figures still read otherwise; `markedStale` then tells them the later instant alone. The pass makes no reading for an assistant that is kept from a project which members may learn of: where a table was declared in such a project and reads otherwise by a declaration made elsewhere, the assistant isn't told that the calculation is stale, and its member is. A payment read from a file that gave way is gone for everybody (`xr88q9`), though its paper is still held, so the day of a mark that names it is told to nobody any more.
8. **A calculation asked anew counts as ten derivations of the 200 that one firing makes,** since its figures are read for each reading of it, up to sixteen. The firing always goes one occurrence further and the next begins after it, so every pass ends and every duty has its turn. *Tradeoff:* a pass over many duties with stale evidence takes more firings; and one occurrence is still gone through whole, however many calculations are its evidence, as before.

### Where the code shows the paper wrong in part: the papers of events and lines aren't named (F1)

The second reading of the paper asked that a mark made by an act alone name the papers that show the events and lines which its payments concern. By the code no such paper can make a mark:

- What events and lines do to the figures is one thing: they tell two payments apart (`#concernsApart`, substrate/money src/figures.ts), where each names one that the other doesn't. Seeing more can only tell more apart.
- A calculation can't be made while two of its payments may be one (`figures_wait`), so it holds no such doubt; a reading by which there is one lacks sight of an event. What it doesn't see it can't name.
- Naming the others would take a true mark from whoever it was made for.

But what F1 was for did come about by another way, and ruling 7 mends that: two payments of $900 said to be one with a third of $900. The third was neither counted nor left out, so its paper went unnamed. Once that was limited, `markedStale` went on telling the day for good to one who can't see it (new case, `stale-now`). The same came about where the table of one input was declared again from a later paper, which made it the state that counts; where a payment said to be one with another is a table's row that names its payee through a crosswalk, and the crosswalk's paper is limited; and where a table was stated again in a project that is hidden afterwards (new cases, `stale-now`). So part 1 of the notice comes about by a payment said to be one with another or by a table stated again, and not by an event.

### For Arch (canon texts)

- `r2pxqg`: "That a calculation is stale is told to a member only while its figures read otherwise to them as it is told. What it was marked by before stays in its history."
- `6t0dsw`: "Before a duty is recorded as overdue, whether the calculation that it is measured by is still stale is asked anew."
- To item 1280, reading 5: a mark still stands up to an hour in the record, and is told to nobody to whom the figures read as before; a duty comes overdue by it no more.

### Notices

- Met: `n3d4cwks4`.
- Raised: the flaw on `slice/case-checks` `whatMoved` (ruling 5).

### Old cases

None changed. Searched for what this makes untrue: every use of `staleSince`, `markedStale`, `stalings` and "before the pass" in the tests of substrate/analysis, and the evidence given in those of substrate/obligations. Only the two `support.ts` change, which give the new fourth argument.

New, all passing: `substrate/analysis/test/stale-now.test.ts` (seven cases, four of them the readers') and `substrate/obligations/test/asked-anew.test.ts` (one). The paper's case of two payments told apart by an event isn't among them, since it can't be brought about (above).

### What stays as it was

- A case may call a calculation stale for up to an hour too long (the notice raised).
- An "Overdue" recorded before this is never rewritten (`ar2gpe`). A mark that stood before this keeps the papers it named. So where a crosswalk or a project hidden since should have been named, its day is still told.
- A table's supersession that stands no more is lifted by the pass, or as a duty is judged; no case is written for that.

# Notices

Closes `nxy87nzpv`, `nb0k0387x`, `npn2recxk`, `npm9805bv`, `nhsgmck2h`, `nyr6py0q8`, `nvbjty6hx`, `n5ncxb1q2`, `nmha458pv`, `nps9r38h1`, `nxmrxe65h`, `nr83qj4ap`, `nttrdar96`, `nsm09n3t9`, `nf9kwrvzr`, `n3d4cwks4`. Of `nzt3s5hmb` the second, third and fourth report are met; it stays open for its first (the other laws of a rule's list). The twelve notices of item 1318 ask nothing more with it: `npth9z87g`, `nd6pk2m19`, `ndhteceah`, `nwzc5gbn9`, `nmw6vkhbd`, `nde1p57b8`, `nveq0t9rd`, `npmsj3aks`, `nayekj2f2`, `n6bjz9y3e`, `np0sbk3kv`, `nzvwkjw2c`.

Who must act: `slice/case-checks` alone, later: it asks `isRuleToldOtherwise` in place of its own copy of the comparison (`docs/engineering/slices/port/owed/`: `br-provision-out.md`, `sm-b19-versions.md`, `br-letter-apart.md`, `sm-b19-counsel.md`, `br-own-policy.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
