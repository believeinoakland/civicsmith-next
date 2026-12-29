A document that lists private persons with their race, ethnicity, sex, age or the like can't go into a case with their names showing, unless a member said that it is no such list (Bob's item 984, `6mfsp9`). Part 1 of notices unit 10, by `docs/engineering/slices/contracts/case-people-answers.md`, which comes with it. It closes the hole for documents. A row of a public register, an outsider's review copy, and a claim that names somebody beside their covered row wait for part 3a, and so does a photo of such a list that was marked before members were asked about lists (a notice on `slice/renditions`): until then no case resting on such a list is published, and no review link to one is given out.

## What changes
- What a case covers has a third kind, `listed_person`: what tells who a private person listed so is. A member marks it; no program looks for it yet. The race or the like stays readable, and so do officials named for what they did.
- Whoever looks through a document, which every document needs already, says as they save whether it is such a list: "Save: it doesn't", or "Save: it does, and that is covered". Nothing is preselected. Where nothing in a document can be covered there is the first button alone, and the screen says that the case must do without such a list.
- What is said and what is covered must agree, or saving is refused (`list_uncovered`) before any copy is made.
- A look from before counts for nothing: the case waits for another, and a prepared case ends. What was marked then is shown again.
- The published case says that something is covered, and why.
- **A leak closed:** a cell of a table goes whole. Where a member marked for a name the cell in which a telephone number had been found ("Jane Doe (510) 555-0142"), the copy covered it all, but the copy's text, published beside it, would have marked the number alone and shown the name. The same held for an address that nothing found. Such a cell is now left out of the text.
- **More, found on two further readings:** an area marked for a name on a scanned page let a telephone number that a machine had read elsewhere on that page count as covered, and one area counted for several numbers; now each needs an area of its own, marked as what it is, or the whole page. A second number that a member marked in a cell where another had been found stood in the copy's text as well. And two cases that covered different things in one document could have the same file, and one could then get the text made for the other, by which less was covered; each now gets its own. No copy kept from before is found again, and none is deleted.
- **And on a third:** the copy's text, published beside its file, still told what the file had lost in four cases: words struck out with changes tracked in a paragraph marked by hand, the notes of a slide marked whole, the names a chart repeats from cells marked, and a marked range of cells that ran past the rows read together. The text now holds the document's own words alone, and no chart where something was marked by hand. A copy is made anew once the document was read anew, so that a number a machine reads there now is known as covered.
- The screens where a photo is marked say that a list of private persons by race or the like in it has to be marked too.
- Apart, in a commit of its own (`nymfre95t`): the case's document said "Fell due" of a day still ahead, and "Fell due: undetermined" of one that never fell due. It now says "Due: ..." or "No day is given on which it was due: none could be determined, or it never fell due." A duty that was excused keeps its day (pull request 1192).

## Decisions, each a session's, for Bob to overturn
1. *The code keeps its names with "home"* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; readers see the words, not the codes.
2. *The answer is the saving of the look that every document needs already,* whatever a program found. *Tradeoff:* a member who saves without reading says it wrongly, and only a second reader would see.
3. *A full date of birth tells who somebody is;* an age or a year of birth stays. *Tradeoff:* a reader can't check an age worked out from a day.
4. *A document of which no copy can be made, and which is such a list, can't travel.* *Tradeoff:* the finding needs another copy, or does without.
5. *Of a duty with no day, the case gives both reasons there may be,* and not which. *Tradeoff:* a reader isn't told whether it never fell due; to say so the published form would need a field more.

6. *Each number or address that a machine read in a picture needs an area of its own, or the whole page.* *Tradeoff:* a scanned page with many takes long; whether each area lies where the number stands, only the member sees.
7. *Where a member marks a passage, a cell or a slide by hand, no chart's words are in the copy's text.* *Tradeoff:* a leg can't quote a chart of that document, also one that repeats nothing covered.

Until part 2b a passage in which a name is covered is left out of the copy's text, so a leg can't quote its race column. That is the safe side. Part 2b should begin by reading a copy's text from its own file, so that the text can tell nothing the file doesn't (§13 of the paper).

## For the canon (nothing folded)
- `6mfsp9` could say that a full date of birth tells who somebody is, and an age doesn't (decision 3).
- `6mfsp9`'s title says "a published document", its text "a document that a published case carries"; part 3a reads the title, for what a team adds to a docket.
- `qy8bfg5vf` stays open; it concerns part 3a alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2SoZ11CrgAyFpLQynM
