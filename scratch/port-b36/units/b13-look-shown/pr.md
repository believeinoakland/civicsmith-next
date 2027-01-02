# An AI's own look through limited documents: when it looks, what is kept, and what its holder alone is told and shown; and a counsel packet quotes the team's own letters as nobody else's

Two units that land together, to spare a run: item 1199, pieces 3 and 4, and the counsel packets' side of pull request 1237, at the end. Of 1199 these are the last two pieces; what `bearing.md` still lists as left is Arch's and Bob's. Each piece was read blind by somebody other than its writer, and the readers' mends by the coordinator.

## Piece 3: when it looks, what is kept and what is told

Item 1199, piece 3 of 4 (`look-kept`), for Bob's item 1161. No AI is asked: none was tested for this, and the program says so of every one. So with the real start nothing is asked, laid out or woken, and a case of `app/plane` shows it. Whoever turns that on needs both a test for the job and Bob's approval of the words that the AI is told (`mhtmea`). Its reader mended two things (below).

### What changed

- **`slice/watches`**: once a day the consumer `limited-read` finds which limited documents an AI is to look through and beside which open questions of discoverable projects, and then asks, a few parts of a text at a time. What was judged is kept of the document alone. `limitedLook` answers a document's holder: when it was read, by which AI, whether whole, on which questions it bears with passage and reason, and on which it doesn't. `setLimitedLooks` is the holder's own switch, for all that they hold.
- **The notice to the holder** (`LIMITED_BEARS`) goes by what an AI judged where it judged, and by the names where it didn't.
- **`app/plane`** (`src/limited-looks.ts`): what a look reads and asks, by the slot `registerLimitedLooker`.
- **`edge/words`**: three sentences of the notice, the switch's three states and its act.
- **`slice/following`, `slice/sweeps`**: two comments and two titles of cases, which spoke of a list of work: a request goes to the member's route (`72p2gr`). No code.

### Decisions

Each is a session's reading of items 1161 and 1164, not Bob's words, for him to overturn. Arch agreed to the design they come from.

1. **What was judged is kept of the document alone.** No row names who holds it, a project or who pays, no copy of the team takes one, and the passage is kept as a place, its words being read from the document as they are shown. *Tradeoff:* after a copy is put back all is read, and paid for, again.
2. **Whether it stands is judged each time it is told:** the text and the question's words are as they were read, no project of the document says "no AI", the holder is in one of its projects and wants AI to look. Else it is silent at once and the names decide; but to a holder who is in none of its projects nothing is told at all. Its rows go at the next daily round. *Tradeoff:* a row may stay a day after its cause, told to nobody.
3. **A reason goes with what it may quote:** with the document or a passage taken from it, in that same commit; with a question's words that were changed or expunged, at the next firing; with a question that was purged or that no discoverable project asks any more, at the daily round, since nothing tells of a purge sooner.
4. **A leg decides first, then the AI, then the names.** "It bears" counts from any part. "It doesn't" counts only where the whole text was read: a page or picture that stands unread, a comment, or text kept inside the team that was left out makes the reading a part, and the names decide. A question that the AI left out was not judged. *Tradeoff:* on many documents, such as those with comments or an unread picture, a "no" never quiets a poor match by name.
5. **A new or changed text is read at the next daily round; new or reworded questions wait until the document was last begun seven days before,** and go together. *Tradeoff:* what no name leads to may be told a week late.
6. **Bounds:** 200 pages of a document, 300 questions beside one, 200 documents a day for the whole team, holders taking turns. The design had 200 for each payer, but who pays isn't known here. *Tradeoff:* a team with very many limited documents waits longer.
7. **Before an answer is kept all is judged again,** and what changed meanwhile is thrown away, paid for all the same. A look cut short goes on from its last part; an asking whose answer was lost is asked, and paid for, twice.
8. **The holder may turn it off for all that they hold;** it is on at first. Anybody may set it, so that having set it says nothing of who holds something. After a copy is put back it is off for everybody until they say otherwise, since no copy tells who had turned it off. *Tradeoff:* after that most won't know to turn it on, unless the page says so; it does.
9. **Why nothing was read is told to nobody, the holder included,** since it could tell of a hidden project among those the document is limited to, or of somebody's limit.
10. **What was judged for one holder stands for the next,** as a document is handed on: none of it rests on who held it. While the holder is in none of its projects it is kept and told to nobody. The design's 30 days for that weren't built: it goes at the daily round once no active member holds the document.

### Mended by the reader

- A document with a page or picture that nobody could read was taken for read whole: an AI's "no" would have quieted the names, and the holder would have been told that all of it was read.
- What was judged beside a question purged since, its reason among it, stayed for as long as the holder was in none of the document's projects. Now the daily round takes it then too.

### Contract changes, and who must act

Nobody. The lines stand in `docs/engineering/slices/port/owed/bearing.md` and `b12-asked-again.md`. `canon merged --dry-run` would raise no contract notice.

### For the canon

- `htd9m6`, last paragraph: "Built, but for the list on the material's page. No AI has been tested for it, so none reads anything yet, and the names decide."
- `htd9m6`, new line: "**When:** once a day; a new or changed text at the next round, and new questions once a week."
- `htd9m6`, new line: "**The holder may turn it off** for all that they hold (`sywts2`). After a copy of the team is put back it is off until they turn it on."
- `htd9m6`, to "Without an AI": "A 'no' counts only where the whole of the material was read; else the names decide."

### Checked

`pnpm check packages/slice/watches packages/edge/words` passed after main (57276b9c8) was merged in and the reader's mends; `pnpm once` passed for `program.test.ts` and `assistant.test.ts` of `app/plane`. Types, biome and `canon package-keys --check`: clean. The new cases are in `test/workers/judged.cases.ts` of `slice/watches`, with stand-ins for the AI. Not run by any test: what `src/limited-looks.ts` reads of a text, of the questions and of their changes, since with no AI tested nothing asks for it; it was read in the code. `slice/following` and `slice/sweeps` were not run here.

### Notices closed

- `n6t9q5qzj` (`173kb6`): a leg, else an AI, else the names, a government's name only where the question is about nothing narrower: `wayOf` and `tellingOf` of `src/bearing.ts`, with the first case of `judged.cases.ts`.
- `n9m0sache` (`x39jdq`): the notice goes by the names or by what an AI read; the same.
- `nhh7ff29p` (`AssistantStart` of `slice/assistant`): it also reads limited material by itself, for the holder alone: `limitedLooker` (pull request 1238), which `app/plane` now gives to `slice/watches`.
- `n7qxb2j4h`, `nq3djhj9d` (`72p2gr`, `slice/following` and `slice/sweeps`): who sees a request is the route's, and the two contracts say so now in place of a list of all members' work. Neither package starts a run.


## Piece 4: the holder's page

Under "This copy" on a document's page, whoever holds a document kept to certain projects now sees which AI read it, when and how much; the questions of other projects that it bears on, each with the passage and the reason, marked "Hint · machine work"; those it was judged not to bear on; and a switch that keeps AI from looking through anything they hold. `limitedLook` and `setLimitedLooks` of `slice/watches` answer and take it. Nobody else is shown any of it.

No AI is asked anything: `looksTested` of `app/plane` stays false.

### Decisions (technical, a session's)

1. **The look is asked for only where the member could share the document now** (`mayOpen`), and drawn only for its holder. So another reader's page neither asks for it nor tells of a failure to read it. An answer that still stands in the browser as the document is handed on isn't drawn either.
2. **Where nothing was read, or what was judged counts no more (the switch turned off since, say), one sentence says so whatever the cause:** "There is no look by an AI through this document that counts now. The names in it decide." A cause could tell of a hidden project or of somebody's limit (`yw3b6b`).
3. **The switch stays while no AI is tested, with the plain word beside it** that nothing is looked through now, whatever is chosen, and that the choice holds once one is. A holder may say no before anything is ever read. The sentence is a fixed one, as that of `ui/ai` is, and goes with the test (job 42; stated in `bearing.md`).
4. **A passage that a machine read, or that the file hides, is marked so** (`0xnnfv`), as marked passages are, and where a machine read one, a line says to check it against the page. `limitedLook` tells both (`machineRead`, `hidden`), read from the text with the words as they are shown and kept nowhere, so that they are true of the text as it stands.
5. **That a "no" can be wrong is said above the list,** and beside each question whose name is in the document, that this name could have brought a notice had no AI judged it. The list is folded, since it can hold hundreds.
6. **It isn't shown while a form for sharing or handing on is open,** where sharing lists the questions itself (`sywts2`: never during a heavy act).

The approved drawings show nothing of this; `ui-drawings.md` says what was added.

### Texts the canon needs

None beyond those that the earlier pieces ask for.

### Notices closed

None.

### Checks

`pnpm check packages/slice/watches packages/ui/document packages/edge/words` passed, and `app/plane` typechecks; its tests don't reach the marks, since no AI is tested there. One case is new: both lists, the switch, the untested sentence, and that a reader who isn't the holder is shown none of it.

## Counsel packets: whose words a passage holds

Settles `nbe4qx0x0` and `nmqpcgr8j` of `slice/counsel-packets`, with what #1237 made for them in `slice/filings` (`c02xkd`).

A member's words in a packet may say that a rule was broken only as a quotation of a document that a determination of the packet was made on. Two ways round that were left: a copy of the team's letter in a file with other bytes, and a reply that holds the letter beneath it. Both are refused now, as in a letter. The office's own words in the same reply are quoted as before.

**What changed.** `src/accusing.ts` gives `wordsAccusing` each passage with its document, and the packet's action, or `null`. Its own judgment of whose words a document holds is gone, since `slice/filings` judges the same and more: `sentLetters` there is the very function that `wordsAccusing` asks (`isOwnLetter`), and a member's own account, whose id isn't a document's, is quoted as nobody's. Nothing in a packet is given as a text alone: the statement that a defense answers isn't looked through at all, as before.

**Decided here, to be overturned if wrong:**

- A theory is proposed for no action, so a copy of a letter that an action recorded with no text isn't known as one there. The packet that takes the theory judges its words anew, by its own action.
- Where the words of a letter that a reply answers are kept from the member, a quotation of that reply that accuses is refused as accusing, whatever the letter says. A letter of an action that they may not see refuses nothing (`ba1qzw`).
- The refusal says the same in every case, so that it tells nobody which one is theirs, nor that a letter is kept from them. It now says what to do about a document recorded as sent by mistake and about a reply that repeats the letter, as it does for a letter; and last, if a quotation is still refused, to leave it out and name the document for the lawyer to read.

**Tests.** The case in `packets` on a member's own words has three more packets: one quoting a copy with other bytes, one quoting the letter's words out of a reply, both refused, and one quoting the reply's own words, accepted. That a letter is kept from a member is judged in `slice/filings` and has no case here.

