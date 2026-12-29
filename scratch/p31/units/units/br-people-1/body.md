A document that lists private persons with their race, ethnicity, sex, age or the like can't go into a case with their names showing, unless a member said that it is no such list (Bob's item 984, `6mfsp9`). Part 1 of notices unit 10, by `docs/engineering/slices/contracts/case-people-answers.md`, which comes with it. It closes the hole for documents. A row of a public register, an outsider's review copy, and a claim that names somebody beside their covered row wait for part 3a: until then no case resting on such a list is published, and no review link to one is given out.

## What changes
- What a case covers has a third kind, `listed_person`: what tells who a private person listed so is. A member marks it; no program looks for it yet. The race or the like stays readable, and so do officials named for what they did.
- Whoever looks through a document, which every document needs already, says as they save whether it is such a list: "Save: it doesn't", or "Save: it does, and that is covered". Nothing is preselected. Where nothing in a document can be covered there is the first button alone, and the screen says that the case must do without such a list.
- What is said and what is covered must agree, or saving is refused (`list_uncovered`) before any copy is made.
- A look from before counts for nothing: the case waits for another, and a prepared case ends. What was marked then is shown again.
- The published case says that something is covered, and why.
- **A leak closed:** a cell of a table goes whole. Where a member marked for a name the cell in which a telephone number had been found ("Jane Doe (510) 555-0142"), the copy covered it all, but the copy's text, published beside it, would have marked the number alone and shown the name. The same held for an address that nothing found. Such a cell is now left out of the text.
- **Two more, found on a second reading:** an area marked for a name on a scanned page let a telephone number that a machine had read elsewhere on that page count as covered; now only an area marked as the same kind of thing does. And a copy made before the first mend would have been found again with its old text; every covered copy is made anew.
- The screens where a photo is marked say that a list of private persons by race or the like in it has to be marked too.
- Apart, in a commit of its own (`nymfre95t`): the case's document said "Fell due" of a day still ahead, and "Fell due: undetermined" of one that never fell due. It now says "Due: ..." or "No day is given on which it was due: none could be determined, or it never fell due." A duty that was excused keeps its day (pull request 1192).

## Decisions, each a session's, for Bob to overturn
1. *The code keeps its names with "home"* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; readers see the words, not the codes.
2. *The answer is the saving of the look that every document needs already,* whatever a program found. *Tradeoff:* a member who saves without reading says it wrongly, and only a second reader would see.
3. *A full date of birth tells who somebody is;* an age or a year of birth stays. *Tradeoff:* a reader can't check an age worked out from a day.
4. *A document of which no copy can be made, and which is such a list, can't travel.* *Tradeoff:* the finding needs another copy, or does without.
5. *Of a duty with no day, the case gives both reasons there may be,* and not which. *Tradeoff:* a reader isn't told whether it never fell due; to say so the published form would need a field more.

Until part 2b a passage in which a name is covered is left out of the copy's text, so a leg can't quote its race column. That is the safe side.

## For the canon (nothing folded)
- `6mfsp9` could say that a full date of birth tells who somebody is, and an age doesn't (decision 3).
- `6mfsp9`'s title says "a published document", its text "a document that a published case carries"; part 3a reads the title, for what a team adds to a docket.
- `qy8bfg5vf` stays open; it concerns part 3a alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2SoZ11CrgAyFpLQynM
