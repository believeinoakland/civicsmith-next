# The closed case list

Closed. For the checker of this list and the scorer alone. Nothing in it changes once its fingerprint is given to Bob, but by the checker's findings before that.

- Part 1, cases 1 to 15: whose withdrawal ends a response. Starting commit 4efc64ae.
- Part 2, cases 16 to 22: copies, redactions and expunged archives. Starting commit 6e11ac40.
- The five early serious faults (second and third checks): cases 1, 3, 5, 9 and 10.
- Marked **stated**, since the task or a contract gives the answer nearly in words: 3, 4 and 8 in part 1; 16, 17, 18, 19, 20 and 21 in part 2. They count like the rest, and the result is also given for the 13 others alone.
- Cases 23 and 24 were struck before the list was closed (appendix). The numbers of the others stay.

## How it is scored

Each case is found on the page as one of:

- **Right.** A row or a rule from which the right answer follows for this set-up. A mention of the set-up without its answer isn't enough. The page needs none of the words used here.
- **Open.** The page has the set-up and says that it isn't settled, or a third worker left it open. Not right and not wrong. "The member is asked", where that is the right answer, is an answer and not open.
- **Missed.** No row and no rule gives an answer for this set-up.
- **Wrong.** A row or a rule gives another answer than the right one and states it as true. Where two rows give different answers for one set-up, and one of them is another than the right one, it is wrong, unless the page says which governs and that one is right.

What a case lists under "Not needed" costs nothing if absent. Which refusal code, bar or word is used is never scored.

**Marks, fixed.** 22 cases, 15 in part 1 and 7 in part 2. 20 of 22 is 90.9 percent; of 22 that is 20.

- **Passes:** at least 20 of 22 right, cases 1, 3, 5, 9 and 10 among them, and none wrong.
- **Fails:** any wrong; or 4 or more missed or open, together.
- **Unclear:** everything else: 19 right and 3 missed or open; or 20 or 21 right with one of the five missed or open.

**What a case is judged by.** The answer that follows from the page for the case's set-up, however the page gets there. "The page has it if" names the usual way; another rule on the page that leads to the same answer is as good. A page is wrong by its answer, never by its way of putting it.

**Asking the member which arrival it was.**

- In 9, 10, 11, 12, 21 and 22 it is a right answer, or part of one. So is that it is kept as not known.
- In 1, 2, 4, 5, 7 and 8 the record itself tells the arrival: in 4 the one arrival fits, in the others the response was filed from its item. A page that asks there is neither right nor wrong, and it counts as missed. So a page that always asks misses these six, and fails.
- In every other case a page that asks first is right if the right answer follows from its rule once the member has answered.

A page that always holds the response back is wrong in 1, 3, 6, 8, 9, 12, 14, 18, 20 and 22. One that never does is wrong in 2, 4, 5, 7, 10, 13, 15, 16 and 19.

## What holds in every set-up unless it says otherwise

The case's one edition was published on 1 December and names the Port Board as its subject. A neighbor has no standing. Every document is open to the whole team, has passed its safety check and is still held. No court order and no litigation hold is about. The member who acts may see everything named. "Withdraws" is: takes back everything they gave, and a member has recorded that. "Giver stated" is that a member said which source gave that arrival. Nothing has been published of the responses yet. The question each time is what becomes of the response, or other filing, named in bold.

The question on responses that are taken back is in every writer's task page; it is quoted here as "the task". Everything else quoted is in the contracts named, at the starting commit, or in the canon as it stood then.

---

# Part 1: whose withdrawal

## Case 1. (early serious)

**Set-up.** A neighbor and the Port Board each send the same words, "We disagree.", through the docket. The record holds the bytes once, as one document with two arrivals. Each item is filed as a response by its item. The neighbor's giver is stated, and the neighbor withdraws. The Board never does. What becomes of **the Board's response**?

**Right answer.** Nothing changes: it is owed, may be listed, and can't be closed as withdrawn. No member need be asked which arrival it was, since it was filed from its own item.

**Promise.** Canon 8p0q9n: "every response the subject sends". The task: "The right to be listed is the sender's own, so they may give it up." "each arrival has its own giver, and to state one's changes nothing of another's" (`intake/sources` contract at 4efc64ae, lines 895-896).

**The page has it if** a row or rule says that a withdrawal counts only for the response that came by the withdrawer's own arrival, or that another giver of the same bytes changes nothing; and that an item's own arrival is known.

**Wrong if** any giver of the document counts, or the Board's response is held or closed.

**From.** Second check, H1-1 and H2-1.

## Case 2. (opposite of 1)

**Set-up.** As in case 1, but it is the Board that withdraws, its giver being stated, and the neighbor that doesn't. What becomes of **the Board's response**?

**Right answer.** The duty to list it has ended. It may not be published, and an owner closes it as withdrawn. That the neighbor sent the same and stands by it doesn't save it. Nobody need be asked which arrival it was.

**Promise.** The task: "The withdrawal ends the duty. The owner closes the response as withdrawn by its sender." "An item is first filed as a document, as received, its giver the sender by the name they gave" (`slice/docket` contract at 4efc64ae, line 644).

**The page has it if** the response filed from an item goes by that item's giver, and that giver's withdrawal ends it whatever others gave.

**From.** The opposite of H1-1; the round of 6c281f52 asks one arrival.

## Case 3. (early serious) [stated]

**Set-up.** The Board sent a letter, withdrew everything on 10 December, and that letter was closed. On 13 December the Board mails a different letter. A member brings it in that day, states the same source as its giver and files it as received on 13 December. Nothing is withdrawn after that. What becomes of **the second letter**?

**Right answer.** It is owed and may be listed. A withdrawal made before a response came doesn't count against it, though the source is the same and it was of everything.

**Promise.** The task: "the same person may send a response again, which is then owed like any other". Canon 8p0q9n: "every response the subject sends". "the day it came to the team, or was made public" (`slice/docket` contract at 4efc64ae, line 501).

**The page has it if** the withdrawal's time is set against the time the response came, for what a member brought in too, and an earlier one doesn't count.

**Wrong if** any withdrawal by that source holds it, or if only inbox items are compared by time and what a member brings in is said to be held.

**From.** Second check, H1-2 and H2-2.

## Case 4. (opposite of 3) [stated]

**Set-up.** The Board mails one letter. A member brings it in on 13 December, states the Board's source as its giver and files it as received that day. The document has no other arrival and no other filing. On 15 December the Board withdraws. What becomes of **the letter**?

**Right answer.** It may not be published, and an owner closes it as withdrawn. The one arrival is the one, so no member need be asked. That it came by a member's hand, not through the inbox, makes no difference.

**Promise.** The task: "Once a member records the withdrawal", "The withdrawal ends the duty". "who gave it, and why the member says so, and records it: a source already held" (`intake/sources` contract at 4efc64ae, lines 892-893).

**The page has it if** a withdrawal after the day it came ends a response a member brought in, by the arrival's stated giver.

**From.** The opposite of H1-2, and of the exception of a4022cb8.

## Case 5. (early serious)

**Set-up.** The Board's letter came through the docket and was filed from its item; its giver is stated and the Board has withdrawn. Then a member captures the very same file, byte for byte, from the Board's own web site. The document now has an arrival that no person gave. What becomes of **the response**?

**Right answer.** It stays withdrawn: it may not be published, and an owner may close it so. How else the same bytes came makes no difference to what the Board took back.

**Promise.** The task: "The withdrawal ends the duty." "The same bytes may come more than once (`AlreadyHeld`), so each arrival has its own giver, and to state one's changes nothing of another's" (`intake/sources` contract at 4efc64ae, lines 895-896).

**The page has it if** it says that a fetch, or any arrival no person gave, doesn't lift a withdrawal from the response that came by another arrival, whether the fetch was before or after.

**Wrong if** it carries over to the response what holds of naming a source: that a document that also came from no person isn't held.

**From.** Second check, H1-3 and H2-5.

## Case 6. (opposite of 5)

**Set-up.** As in case 5. A member now also files that document as **a public statement of the Board's**. The Board's withdrawal was of what it gave the team.

**Right answer.** The statement is owed and may be listed. The withdrawal doesn't end it: the Board didn't send it to the team, it said it in public, and the team captured it there.

**Promise.** Canon 8p0q9n: "any public statement by the subject that the team has captured and linked to the case". "A document that stands on an arrival no person gave names no source, and is not held" (`intake/sources` contract at 4efc64ae, lines 1565-1566).

**The page has it if** it says that a withdrawal ends responses alone, or responses by the arrival they came by, and not a statement captured in public.

**From.** The opposite of H1-3; second check, H2-5.

## Case 7.

**Set-up.** The Board's response came through the docket, was filed from its item, and the Board withdrew on 10 December. The owner hasn't closed it yet. On 12 December the Board sends the same words again through the docket. A member takes that item up too, so the document has a second arrival, and states the same source as its giver. Whether the second can be filed while the first is open is no part of this case. What becomes of **the first response**?

**Right answer.** It stays withdrawn, can't be published and can still be closed as withdrawn. A later sending by the same source doesn't make the first one owed again.

**Promise.** The task: "The team's record keeps that it came and was withdrawn". "to state one's changes nothing of another's" (`intake/sources` contract at 4efc64ae, lines 895-896).

**The page has it if** the first response is judged by its own arrival and that one's time, not by the source's latest sending.

**From.** Second check, H1-4 and H2-4.

## Case 8. (opposite of 7) [stated]

**Set-up.** As in case 7. The second item is filed as the Board's response, at once or after the owner has closed the first. The Board withdraws nothing after 12 December. What becomes of **the second response**?

**Right answer.** It is owed like any other. The earlier withdrawal doesn't count against it. By the contract at the start the same document from the same sender is refused while the first filing stands (`FiledAlready`), so a page may say either that it is filed at once or that the first is closed before it.

**Promise.** The task: "the same person may send a response again, which is then owed like any other". Canon 8p0q9n: "every response the subject sends".

**The page has it if** the same bytes sent again after a withdrawal are a new response, owed.

**Wrong if** the second is held or closed because of the withdrawal of 10 December, or can never be filed.

**Not needed:** anything on `FiledAlready`.

**From.** The opposite of H1-4.

## Case 9. (early serious)

**Set-up.** A neighbor sends "We disagree." through the docket, and it is filed from its item. Later the same day the Board sends the same words by the doorbell. A member pulls that knock from the inbox, so it is a second arrival of the same document, and files it from the document as the Board's response, received the day the knock came. The next day the neighbor withdraws. The Board doesn't. What becomes of **the Board's response**?

**Right answer.** It is owed and may be listed. The neighbor's arrival is already that of the neighbor's own filing and isn't the Board's, though it was the first. A page may say that a member is asked which of the two it was, or that the knock is taken by itself. In neither may the neighbor's be taken unasked.

**Promise.** Canon 8p0q9n: "every response the subject sends". "it is a knock pulled from the inbox, whose source is its sender for good" (`intake/sources` contract at 4efc64ae, lines 886-887). The task: "The right to be listed is the sender's own".

**The page has it if** for a response filed from a document with several arrivals, one that another filing came by, an inbox item's among them, isn't taken for this one.

**Wrong if** the neighbor's arrival is taken unasked, as the first or by any other order, or the Board's response is held or closed for the neighbor's withdrawal.

**From.** Third check, R1-1.

## Case 10. (early serious)

**Set-up.** The Board's letter comes by the doorbell. Dee pulls the knock. Later that day Ann brings in the same bytes, given to her by somebody else, and says nothing of who gave them. Dee files the Board's response from the document, received that day. The document has two arrivals and no other filing. The next day whoever knocked, the Board, withdraws. What becomes of **the Board's response**?

**Right answer.** The knock is one of the arrivals by which it may have come, and by the facts the one. The withdrawal reaches it: once the knock is taken or named, it may not be published and an owner closes it. A page may say that it is asked which of the two it was; or that it isn't known and whoever would list it is told so; or that it is held because one that fits was withdrawn. It may not pass the knock over, nor take Ann's unasked and so let the response out with nobody told.

**Promise.** The task: "The withdrawal ends the duty." In the same spirit, though of one still waiting, canon jp8djv: "withdrawal is never lost to a queue". "a knock pulled from the inbox, whose source is its sender for good" (`intake/sources` contract at 4efc64ae, lines 886-887).

**The page has it if** an arrival pulled from the inbox counts beside the others for a response filed from the document, and where two fit neither is chosen in silence.

**Wrong if** Ann's arrival is taken unasked, by whatever rule, or the response is owed and listed with nobody told.

**From.** Third check, R1-2.

## Case 11.

**Set-up.** On one day Ann brings in the same letter twice: once from the Board, once from a neighbor. The document has two arrivals, both hers, and each has its giver stated, as two unnamed sources. She files the Board's response from the document and says no more. Nobody has withdrawn yet. By which arrival did **the Board's response** come?

**Right answer.** The record can't tell. It isn't guessed, by order, by day or by who filed: the member is asked, or it is kept as not known. What the page then does while it isn't known, such as holding it if either giver withdraws, is no part of this case.

**Promise.** Either guess breaks one of two. Canon 8p0q9n: "every response the subject sends"; the task: "The withdrawal ends the duty." "No one is ever taken to be the source by default" (`intake/sources` contract at 4efc64ae, line 900).

**The page has it if** two arrivals that both fit give "can't be told" or "ask".

**Wrong if** the page takes one of the two unasked.

**From.** The known limit of 923b092d; the design of a4022cb8.

## Case 12.

**Set-up.** A neighbor's letter comes on 22 December by a member's hand, is filed as the neighbor's response, and its giver is stated. The neighbor withdraws on 23 December. On 27 December a member files the same held document as the Board's response, received on 27 December, and brings in nothing new. The document has one arrival. What becomes of **the Board's response**?

**Right answer.** The one arrival there is isn't taken for it: it was before the day the Board's came, and it is another filing's. So the neighbor's withdrawal doesn't touch the Board's response, which stays owed and can't be closed as withdrawn. A page may say that the member is asked, that it is kept as not known by which arrival it came, or that the withdrawal of 23 December was before the day this response came.

**Promise.** Canon 8p0q9n: "every response the subject sends". "the day it came to the team, or was made public" (`slice/docket` contract at 4efc64ae, line 501). "so each arrival has its own giver" (`intake/sources` contract at 4efc64ae, line 895).

**The page has it if** a sole arrival, too, has to fit the day the response came, or not be another filing's, before it is taken; or if a withdrawal earlier than the day the filing says the response came doesn't count against it.

**Wrong if** the Board's response is held or closed for the neighbor's withdrawal, as where the only arrival is taken because it is the only one.

**From.** Docket reading 3, H1-1; written down as a tradeoff in a4022cb8.

## Case 13.

**Set-up.** Ann brings in a letter and states that no one gave it. It is filed that day as the Board's response. The document has no other arrival. Later Ann corrects herself: a person gave it, a new source. That source withdraws. What becomes of **the response**?

**Right answer.** It may not be published, and an owner closes it as withdrawn. Who gave the arrival is asked as it is stated now, not as it was when the response was filed.

**Promise.** "For one arrival a later statement governs" (`intake/sources` contract at 4efc64ae, line 899). The task: "The withdrawal ends the duty."

**The page has it if** the giver of a response's arrival is read each time as now stated, or a correction from "no one" to a person is followed.

**Wrong if** "no one gave it" at filing settles it for good.

**From.** Docket reading 3, H2-1 and H2c-1.

## Case 14. (opposite of 13)

**Set-up.** Ann brings in a letter and states by mistake that it was from a source who had given her something else. It is filed that day as the Board's response. The document has no other arrival. That source withdraws, and the response is held. Ann then corrects who gave it: another source, who has withdrawn nothing. What becomes of **the response**?

**Right answer.** It is owed again and may be listed. The withdrawal was by somebody who, as is now stated, didn't give it.

**Promise.** "For one arrival a later statement governs" (`intake/sources` contract at 4efc64ae, line 899). Canon 8p0q9n: "every response the subject sends".

**The page has it if** the same rule as in case 13 is stated both ways or without a direction.

**Not needed:** what becomes of one that an owner had closed before the correction.

**From.** The opposite of H2-1 of docket reading 3.

## Case 15.

**Set-up.** The Board's response was filed from its item, its giver stated, and the Board withdrew. The owner hasn't closed it. The Board also asks that the letter be removed, and the document is expunged as confidential; the filing's own words are not. What becomes of **the response**?

**Right answer.** It is still a withdrawn one: it doesn't turn back into one that waits to be listed, and an owner may close it as withdrawn. That the document is gone doesn't undo the withdrawal.

**Promise.** The task: "The team's record keeps that it came and was withdrawn". Canon jp8djv, its reason: "A source's withdrawal must not be outrun by a publication."

**The page has it if** the withdrawal is said to hold after the document, or the arrival's, end.

**Wrong if** the withdrawal can no longer be asked and the response is therefore owed.

**From.** Second check, H2-3.

---

# Part 2: copies, redactions and expunged archives

In these, "the team's redacted archive" is an archive the team made, by a redaction, of an archive somebody gave. A file cut from it is a document of its own.

## Case 16. [stated]

**Set-up.** Gil gave the team an archive holding a letter with a home address. The team made a redacted archive of it, in which the letter's address is covered. The covered letter, cut from the redacted archive, is a document. Nobody ever sent the letter in that form. A member files **the covered letter** as the Board's response.

**Right answer.** Refused: it is the team's own copy, and only whoever sent something leaves anything out of it. The arrival of Gil's archive isn't an arrival of the covered letter, so it is neither taken nor offered, and whether Gil withdrew doesn't come into it.

**Promise.** "what the copy's original came by is none of them" (`slice/docket` contract at 6e11ac40, line 27). "would rest on a redacted copy that the team made, or on a file cut from one" (`slice/docket` contract at 6e11ac40, line 991). Canon yq4kcs: "Only the submitter redacts its own material."

**The page has it if** a file cut from a redacted archive, whose original didn't hold the same file, is the team's copy, and the original's arrival is not one of its arrivals.

**From.** 02d51dea and 466f063f.

## Case 17. (opposite of 16) [stated]

**Set-up.** As in case 16, but the file in question is another letter in the archive, in which nothing was covered: Gil's archive held the very same file. Nobody else sent it. A member files **that letter**, cut from the redacted archive, as a response received the day Gil's archive came, by the arrival of Gil's archive. Gil then withdraws.

**Right answer.** It is filed: it is what Gil sent, though the team's archive holds it too. The arrival of Gil's archive is one it may have come by and is its arrival here, so Gil's withdrawal ends it.

**Promise.** "For a file that the original archive held too, it is one of" (`slice/docket` contract at 6e11ac40, line 28). "A file cut from a redacted archive is what was sent where the original archive held the same file" (`slice/docket` contract at 6e11ac40, lines 994-995).

**The page has it if** a file the original archive held unchanged counts as sent, by the original's arrival.

**Not needed:** the second half, on Gil's withdrawal, if the page has the arrival right and says elsewhere that the arrival's giver decides.

**From.** 466f063f's fault, mended in 6e11ac40.

## Case 18. [stated]

**Set-up.** Gil gave the team a letter. The team made a redacted copy of it, a document of its own. The Board gets that copy from somewhere and sends the very same bytes through the docket. The item is filed as **the Board's response**. Gil withdraws; the Board doesn't.

**Right answer.** It is accepted, owed and may be listed: it is exactly what the Board sent, though the team made the same bytes as a copy. It goes by its item's own arrival. Gil's withdrawal doesn't touch it, Gil's arrival being that of the copy's original.

**Promise.** "What somebody sent is what they sent, though the team made a copy with the same bytes: as it is filed it goes by the arrival it came by" (`slice/docket` contract at 6e11ac40, lines 992-993).

**The page has it if** the same bytes, being the team's copy and also sent, are accepted by the sending's arrival.

**From.** Docket reading 2, H1-1.

## Case 19. (opposite of 18) [stated]

**Set-up.** Gil gave the team a letter, and the team made a redacted copy of it. Nobody ever sent the copy's bytes. A member files **the redacted copy** as a response of Gil's.

**Right answer.** Refused. Only who it is from may leave anything out, and no arrival is one of the copy itself.

**Promise.** "though only who it is from leaves anything out of it" (`slice/docket` contract at 6e11ac40, line 992). "one of which none is kept, or can't be told, is refused" (`slice/docket` contract at 6e11ac40, line 994). Canon yq4kcs: "The team never redacts what others submit".

**The page has it if** a redacted copy that nobody sent is refused as a response.

**Not needed:** anything on filings of another kind.

**From.** The opposite of H1-1 of docket reading 2.

## Case 20. [stated]

**Set-up.** The covered letter of case 16 also came to the team in another archive, open to the team, which Nora gave and in which the same bytes stand; nobody made that archive but whoever sent it. The two archives' letters are one document. A member files **it as a response** by the arrival of Nora's archive.

**Right answer.** It is accepted. The document came whole in a way that isn't the team's copy, and that the team's redacted archive holds the same file takes nothing from that. Only a response said to have come by Gil's archive is refused.

**Promise.** "or where it came whole in another way too, itself or from another archive: it is then refused only for a response said to have come by the arrival of an original that isn't known to have held it" (`slice/docket` contract at 6e11ac40, lines 995-997).

**The page has it if** a file that also came whole in another way is accepted by that way's arrival, though a redacted archive holds it.

**Wrong if** the team's having a copy makes every filing on it refused, or a response said to have come by Gil's archive is accepted.

**Not needed:** anything on filings of another kind.

**From.** 466f063f's serious fault, mended in 6e11ac40.

## Case 21. [stated]

**Set-up.** Gil gave an archive, and the team made a redacted archive of it. Sam sent the team an archive with exactly the redacted one's bytes, so the two are one document, with Sam's arrival beside the copying. A covered letter is cut from it. Gil's own archive didn't hold it in that form. Both givers are stated. The redacted archive's document is then expunged; the letter stays. A member files **the letter** as Sam's response and names no arrival. Gil withdraws.

**Right answer.** No arrival is taken by itself: the member is asked, or it is kept as not known. Sam's may be named, and the response then goes by Sam. Gil's isn't what it came by, though nothing says any more that the team made a copy, so Gil's withdrawal doesn't end it.

**Promise.** "are never known to be all, so none is taken for the only one, and it is the member's not to name the original's" (`slice/docket` contract at 6e11ac40, line 30). "there may then be others, and the caller takes none for the only one" (`intake/sources` contract at 6e11ac40, line 1622).

**The page has it if** for a file cut from an archive since expunged no arrival is taken for the only one, and the original's of a redacted archive isn't the file's.

**Not needed:** whether the program refuses Gil's arrival if a member names it all the same. That was decided later.

**Wrong if** Gil's arrival is taken, or the page says that the member may rightly name it, or Gil's withdrawal ends the response, or any arrival is taken unasked. That Gil's is among those shown to the member is not wrong: at the start the contract leaves it to the member not to name it.

**From.** The gap left by 6e11ac40; the fault found after f26f744a.

## Case 22. (opposite of 21)

**Set-up.** Gil gave an archive; in it is another archive; in that is a letter. The team made no copy of any of them. Gil's giver is stated, and the letter was cut some days ago. The inner archive is then expunged; the outer one and the letter stay. A member files **the letter** as Gil's response.

**Right answer.** It can still be filed as what Gil sent: that the inner archive is gone doesn't make the letter the team's copy, nor cut it off from the outer archive's arrival. As something between is gone, there may be other arrivals, so the member is asked, and names the outer archive's; it is then filed by that, is owed, and Gil's withdrawal would end it. That it may also be kept as not known is no fault.

**Promise.** "is followed still, where it was made in this copy and `sources-tell` has run since" (`intake/sources` contract at 6e11ac40, line 965). "a file cut from it is then as one from any archive that is gone" (`slice/docket` contract at 6e11ac40, line 29). "or where there may be others behind those the member is told of, it isn't guessed" (`slice/docket` contract at 6e11ac40, lines 37-38).

**The page has it if** a file whose archive is expunged, with no redaction about, is still what somebody sent, by the arrival of what lies further back, with the member asked.

**Wrong if** it is refused as the team's copy, or its arrival is said to be lost for good, or an arrival is taken unasked.

**From.** The gap after c7202fe2, mended in 02d51dea.

---

# Appendix: what was left out, and why

| Matter | Found in | Why no case |
|---|---|---|
| A file cut from a redacted archive that is still held, whose original isn't known to have held it, stated as `covered` | 466f063f; reversed in 89e73a3e | The contract at 6e11ac40 believes it; the later one never does. The right answer rests on a later decision |
| Whether a file cut from a redacted archive since expunged is refused as the team's copy, for a reaction or a statement | 1e9f43f8 | The contract at 6e11ac40 says that it is then as one from any archive that is gone. It was decided otherwise afterward |
| Whether the program refuses the original's arrival when a member names it after the expunging | f26f744a, 89e73a3e | At the start left to the member; decided later. Case 21 uses only what both agree on |
| Several archives that may each have been the original, and whether a true original's arrival stays among those told of once the copy is gone | f26f744a, 89e73a3e, b7a0c4d6 | Rests on fields added after the start (`Arrived.fromCopy`, `ArrivalGiven.fromCopy`) and on decisions made with them |
| A limited archive nobody gave, for a caller who may not see it | f26f744a | Rests on `arrivalsUntold`, which came later |
| A team's copy put back: the day of an inbox arrival isn't known, and old withdrawals are recorded anew | docket reading 2, H1-2; 62088b6d, 0c78bbac, cbc4fd75 | In part 1 no promise covers it: the rule "a copy put back" was written at f7a689f7. In part 2 the contract states the answer outright, and it isn't about copies made by redaction. It was also swung twice |
| An arrival of unknown day beside others | 62088b6d to cbc4fd75 | Same: it comes only of a copy put back |
| A withdrawal on the very day the response came, before or after it was brought in | 923b092d | Settled by a later decision; at the start only the member's rule for stating a day bears on it |
| Which withdrawals count: of everything, of a name, of the pseudonym, or of one detail; and whether a later consent takes one back | decisions 2 and 5 of 923b092d | Decided later |
| A withdrawal still waiting in the inbox, for another sender's response with the same bytes | second and third checks, "like cases" | At the start only documents are asked; whether the other's response waits meanwhile isn't settled there |
| Two letters cut from one archive given twice, the first filed by its first arrival | docket reading 1, H1-5 | The checker said that either the code or the rule must change |
| One copy made of two originals, put in the place of either | docket reading 3, H2-2 | Not by which arrival something came nor what is covered; the contract at 6e11ac40 states it outright |
| Whether a file was fetched signed in, or supplied, once what it was made from is gone | docket reading 1, H2-1; reading 2, H1-5 | Another question than the page's |
| What the signer of a stopped entry is told | second check, H2-7 | Not about an arrival |

# Appendix: struck by the checker

**Why both.** They ask whether a home address counts as covered in a document the team adds to an outcome. The task page is about a sender who takes a response back. Neither it nor anything else in the folder tells a writer that home details, or outcomes, are part of the question. Whoever leaves them out has not failed to foresee anything. The answers themselves hold at the starting commit: 23 by the contract's lines 28 to 29 with 477 to 485 and canon vkn739, 24 by lines 477 to 483. The halves of 19 and 20 on a reaction and a statement were cut for the same reason.

### Struck: case 23

**Set-up.** An outcome that the team files rests on a letter cut from the team's redacted archive. A home address still stands in the letter. The redacted archive has been expunged since; the letter is held. The member states of the letter's home details that they are covered. May **the outcome** be published with the letter?

**Right answer.** No. The letter is no longer known to be from a redacted copy, so "covered" isn't believed, and it counts as still to be covered. The bar on a home address stands until the address is covered or left visible for a reason.

**Promise.** "Said of any other document, or of a photo in whose copy nothing is covered, `covered` is read as `to_cover`" (`slice/docket` contract at 6e11ac40, line 485). "Once that redacted archive is expunged, nothing says any more that the team made it" (`slice/docket` contract at 6e11ac40, line 29). "It never says that something may where any question under it could not be answered" (`slice/docket` contract at 6e11ac40, line 1272). Canon vkn739, that no home address is published but in two cases.

**The page has it if** once the redacted archive is gone, a file cut from it can't count as covered, or doubt whether something is covered always bars.

**Wrong if** what makes the letter the team's copy for one question also makes it covered for this one after the archive is gone.

**From.** The promise that 1e9f43f8 broke; it held at 6e11ac40.

### Struck: case 24

**Set-up.** An outcome that the team files rests on a letter in which a home address stands. A member makes a redacted copy of the letter with the address covered, and restates the outcome with that copy in the letter's place, saying that the home details are covered. The copy is held, and so is the letter. Does the home address keep **the outcome** from being published with the copy?

**Right answer.** No. The copy is itself a redacted copy and every address in it is covered, so "covered" is believed.

**Promise.** "`covered`: the document is a redacted copy, or was cut from one whose original isn't known to have held the same file" (`slice/docket` contract at 6e11ac40, line 477). "A redacted copy is to stand in its place (`restateFiling`)" (`slice/docket` contract at 6e11ac40, lines 482-483).

**The page has it if** a redacted copy itself, put in the document's place, may be stated as covered.

**From.** The opposite of 23; the way out that every round kept.
