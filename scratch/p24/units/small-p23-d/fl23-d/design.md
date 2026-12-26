# fl23-d: a letter's blank filled with a document's passage (qnje2dew5, "option 2"; xr88q9, 0c0fxw)
Base: e97e6d03c. main is not merged: its case-checks (895) wants `SlotMoved.expunged` of slice/action-dates and success-records, whose branches settle it.

1. What fills `act`: the pieces that show the act (`act.shownBy` of each determination the action rests on), each a passage of a document that
   every reader of the text may see (`kept`), read whole. Not an observation (a member's own account, OBS id), nor words a machine read, hidden ones or
   the envelope's: `yours_to_fill`. Too long, or not carriable in a text: `undetermined`. Passages are parted by a space. `from` names the documents.
2. How a letter knows after an edit: FILL.source. Given back letter for letter: the documents, as now. Given back otherwise, where the version before
   (or, for a first one, the record) filled that blank with a passage: `{ changed: documents }`, kept from version to version, however much is
   rewritten. No comparing of words: any threshold would let a name through. It ends when the blank is emptied. Words a member types elsewhere are theirs.
3. The index: DRAWN form `passage` for the blank's slot, and for each approved file of a version that has it (the file has the words whole).
   `thing` stays beside it, so a limit on the document finds the text too.
4. The bundle: a search text without passages ({{act}} stands), since the scheduler may write no version of a member's bundle; so no bundle ever holds one.
5. The emptying: consumer `filings-expunged` by `whenExpunged`, phase 20 (below calendar's 30 and time's 35). `held`: documents with a `passage` slot;
   `elsewhere`: each text, under its own hold; it takes the slots from WORDS by the document's ground and member, writes REMOVAL (no reason: the document's
   own act has it) and FEED where a hold stood; `remove` and `under`: nothing by the document's own hold. FilingsStart takes `scheduler`.
   Confidential under a hold on the text: waits, tried daily. A purge right after: as whenExpunged has it (before its first run only from 906 on).
   Between the deletion and the run a new version may still be made with the old value: it is indexed, and goes by the same run.
   A stale page can't write the words back: sentence keys are part of `TextSeen`, so it is `text_moved`.
6. What it says then: blank `expunged`, open again, so an unsent text is `blank_open` until a next version; approval `gone: expunged`, its stamp,
   fingerprint, who and when standing; `sent` standing, `asApproved` undetermined. The other words of the letter stay in the version.
7. Who is told: the page; the approver of an unsent one by the To-do, as `approved_basis_moved` (its file is gone); who placed a hold, by the feed.
8. Only passages go: a day known by an event, a body by a line, a norm's citation are no words of a document and stay (906: a norm's citation stays).
9. One let in by a published case alone: a text with a passage of a source the case withholds reads as `source`, and its file is withheld.
