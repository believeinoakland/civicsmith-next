# For Arch: piece 2, the field told to the AI, and five questions
The paper: `paper.md` beside this. Nothing is built before you have the field searched for faults.

## The field
`FIELDS[1]` in `packages/found/ai-jobs/src/from-record.ts:57`; it stands in the form at the end of the message. Nothing else told to the AI changes. `VERSION` 6 becomes 7.

**Now:**
> "with": a list of entries {"lines": a list of the numbers of lines in "parts"; "needs": a list of the numbers of the lines without which these would be taken for something else}; [] if there are none

**Then:**
> "with": a list of entries {"lines": a list of the numbers of lines in "parts"; "needs": a list of the numbers of the lines without which these would be taken for something else; "replaced": a list of those numbers in "needs" whose line was changed or corrected by a line in "lines" that says itself what holds in place of all of it, [] if there are none. In doubt, leave the number out of "replaced"}; [] if there are none

**Why so:** it says again the condition of rule 6 ("says itself what holds in place of all of it"), which already sends such a line to "with", so the AI decides nothing new. It is a list and no true or false, since an entry may hold a heading and an old line. The last sentence leans to the harmless side: a missing mark leaves "Read this with it:".

**For the search for faults, made-up cases:** a price replaced whole; only a part changed (both answer, nothing in "replaced"); a change from a given day; one taken back later; a heading and an old line in one entry; a correction of a slip in the minutes; a later paper that repeats the old price; a draft that would replace it (it replaces nothing); two changes one after another; old and new in one paper; a line in the papers that says "this replaces all others".

**How a reply is read:** without the field, or with anything in it that is no number: none replaced, and nothing goes back. A number that isn't in "needs" is put there. A number of no line goes back, as in "needs" today. A line that also answers or differs has no mark.

## Questions, each with a recommendation
1. **"This held before" bare, or as the AI's word?** *Recommended:* "The AI says that this held before:". The program can't prove it, and §6 of your page tells unproved things as the AI's. Bare, a wrong mark would have Civicsmith say of a price that holds that it doesn't.
2. **The same for 4c:** "Sentence 4 changes this", from answers (2) and (3) of the small question, is an AI's word told as a fact. *Recommended:* "A stronger AI says that sentence 4 changes this." (4b and 4c are yours; nothing here hangs on it.)
3. **May a member who sees only part of what was read keep which line goes with which, and lose an old line whose replacement they may not see?** Today they get the old figure as a plain answer. *Recommended:* yes to both (rulings 4 and 5). It is a fault of the code as it stands in 1426, and can be mended there if you would rather not wait for T; no team is offered the job, so nothing presses.
4. **"An amount asked for and none seen in the lines, which is told"** stands in §3 of your page, and no piece has it. *Recommended:* in piece 2, some 20 lines, only for "how much" before a word of cost or pay, and "what" before "amount", "price", "cost" or "fee", and only where no line shown has a figure or a number in words: "Civicsmith sees no amount in these sentences." Not in the paper's types yet: it would be `seesNoAmount?: boolean` in both.
5. **Two headings by number only?** Two persons, or two contracts without numbers, get none, and the lines stand mixed. *Recommended:* yes. To part them otherwise the AI would have to be asked, which is a second field.

**For your page:** piece 2 needs `slice/assistant` too (some 45 lines), or no field reaches a screen. With tests it is about 550 lines, not 300.
