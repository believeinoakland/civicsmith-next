# A passage can be removed from a sent letter: app/plane registers the letters

**The program says which documents are letters that the team sent.** `app/plane` registers `sentLetters` of `slice/filings` with `intake/withholding`, once both have started. From then on, when a document is expunged, its passage also goes from the team's own copy of a letter it was sent in. Until now `removePassage` refused every document.

**What the assistant read in such a letter goes too.** `slice/assistant` came onto `main` after the list in `n3127b7gv` was made, and kept what its runs had read in a letter's old file. It is mended here, since it stood in this call's way (item 533). Once a passage was taken out of a letter:

- what the runs read in the letter before that instant is answered to nobody and given to no AI, a run under way included, which begins its step anew without it;
- then it is removed, on the ground and in the name of the member of the act that this followed, and the litigation holds are asked as for a document expunged. With it go the answers and turns that quote it, how a find was judged, what those runs had of the web, and what their AI had asked of its tools since, which may quote it;
- what was read in the letter since stays, and so do the answers and finds made of that, told whole.

It covers every tool of a run's, `proposeToAnalysis` among them, because it goes by what each use says it read. The table at the head of the contract says it.

**What an AI suggested of such a letter goes too.** `slice/docket-inbox` keeps what an assistant took to be a response to a published case, with why it thinks so, a summary and a name, each of which may quote the letter. It is mended here for the same reason (item 533). Once a passage was taken out of the letter, a suggestion that an AI made before is answered to nobody and can't be taken up or set aside. Then it is removed, on the ground and in the name of the member of that act, the holds asked as for a document expunged. Of one decided on already those words go, and that it was decided stays, with why a member set it aside. What was suggested since stays, and so does what a member suggested. A rule at the head of the contract says it.

Every other package that `n3127b7gv` names has its own notice on the removed passage closed, and its code hands the note on.

What `removePassage` takes out can't be brought back. The rules it follows are built and unchanged: item 1105 (`1kgn89`) for a passage under 16 letters, item 1027 for scans.

### Decided, for a ruling
In `app/plane`:
- The reader is registered as the last of what `slice/filings` gives to the packages beneath it (`filingsReaders`), right after filings has started. *Why:* it needs both handles, and nothing is expunged before the whole program has started.
- `compose` now also returns the withholding handle and the context that sees the whole record. *Why:* the test takes a passage out through the real program. The whole way there, by a determination, needs a finding of a prepared case, and is far longer than what it would prove. *Tradeoff:* two more fields that only the test reads; `compose` is in no contract.

In `slice/assistant`:
- What was read is told apart by when it was asked for (a new column of `rests`), and not by its words. *Why:* the new copy may say the same at the same place, and the record tells only when a file gave way. A reading that was under way at that instant counts as one of the old file.
- How many looks and pages a run made is still told in full. *Why:* the letter stays and may be seen, so the count tells nothing of the passage.
- Why a member set a find aside stays; only how the AI judged it goes. *Why:* the member's words are their own, as in a contradiction (`slice/contradiction`). With a document expunged whole both go, as before.
- An AI's use of a tool, and a proposal about to go out, are now each asked first whether the AI may still have all that it was given; before, only a call of the AI was. It holds for a document limited, kept from AI or expunged as well. *Why:* what it asks for may quote the passage, and an owner that still holds the letter would take a proposal that does. A proposal that a stop had left half sent isn't sent again; it is told as not known to be held.
- What a letter showed a run of the web goes as a whole, and the addresses in what was read since are then shown to a run at work again. *Why:* `slice/run-web` keeps no instant with an address, as it can't tell which search came from what. *Tradeoff:* an address that the run had already tried from the letter's new copy leaves its list of addresses tried, and the words of all searches of a run that had read the old file go, later ones too. Until that is done, which a hold can put off, the member is shown none of the addresses which that run made from others.
- What an AI asked of its tools after it was given what went is no longer shown to it, nor kept; what the tools answered is. It holds for a document limited, kept from AI or expunged too, and for a turn taken away. *Why:* a search or a capture that it asked for may quote the passage, and which one does can't be told. *Tradeoff:* it no longer sees at which address it had asked for a capture, only the document that came of it, and may ask again.
- In a later run, the assistant's turns of a conversation are left out for good where the run that said them had ever read the letter's old file, though it answered from the new copy. *Why:* once a device has an answer, nothing here tells of what it was made. *Tradeoff:* the member's own turns stay, and the AI may have to look again.
- The consumer `assistant-forgetting` is now asked at every firing. *Why:* the record's cascades, which tell that a file gave way, can't be read without a call's context; `whenExpunged` does the same.

In `slice/docket-inbox`:
- What went is told apart by when it was suggested (`readBefore` of `kernel/passages`), as in `slice/assistant`. A suggestion in the same millisecond counts as one of the old file.
- Whoever may see the letter can still expunge such a suggestion by its id until the consumer has. *Why:* a litigation hold may keep it, and whoever finds its words unlawful to hold must be able to remove them, as with a document that is gone.
- What a filing states stays, a summary that a member took up from the AI among it. *Why:* it is the member's own statement by then, and a member expunges it on the docket, as when a document is expunged whole.
- Where a member's reason stays, the row of words is written again without the rest, so that the reason can still be expunged later by an act of its own. *Tradeoff:* under a hold such a suggestion can be told of twice to who placed it, once for each act.
- The consumer `docket-expunged` is asked at every firing too, for the same reason as the assistant's.

### Tested
- `app/plane`: by the program's own ops a member brings in a source and a letter, prepares, approves and records the sending, and expunges the source. The case then asks `removePassage` for the passage itself, as `slice/filings` does, and it goes; without the call the contract refuses it (`not_a_sent_letter`).
- `slice/assistant`: one new case. An answer, a turn given back, a run at work, a search and a find each hold a letter's passage. It is told to nobody once the passage went, before anything is removed; then it is gone from the assistant and from the web's rows, in the name of the member who expunged the source and not of whoever took the passage out; and a reading and a find made since stay, with the step they are in, and the answer made after is told whole. The run at work had also asked something in the passage's words, which its AI isn't given again. That a hold stops it is proved by the case beside it, whose code this shares.
- `slice/docket-inbox`: one new case. Of one letter an AI's suggestions stand open, set aside and taken up, and a member's stands open. Once the passage went, the open one is answered to nobody and refused, before anything is removed; then the words of all three are gone, in the name of the member who expunged the source, with the hold told of. The member's suggestion, their reason and a suggestion made since stay, and the reason goes later by an act of its own.

`pnpm check` of `slice/assistant`, `slice/docket-inbox`, `app/plane` and `edge/words` is green.

### For the canon
Nothing to fold.

### Who must act
Nobody, and no known fault stands in the way:
- `AssistantStart` has one field more (`record`), and `app/plane`, the only one that starts it, gives it here.
- `slice/docket-inbox` changed no type and has no new code.

Closes the notices `n3127b7gv`, `nwx14fh45`, `naawrv7c0`, `nc2qhkg7v` and `nr5xm2ncx`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
