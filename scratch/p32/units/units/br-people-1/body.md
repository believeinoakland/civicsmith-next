A document that lists private persons with their race, ethnicity, sex, age or the like can't go into a case with their names showing, unless a member said that it is no such list (Bob's item 984, `6mfsp9`). Part 1 of notices unit 10, by `docs/engineering/slices/contracts/case-people-answers.md`, which comes with it. It closes the hole for documents. A row of a public register, an outsider's review copy, and a claim that names somebody beside their covered row wait for part 3a, and so does a photo of such a list that was marked before members were asked about lists (a notice on `slice/renditions`): until then no case resting on such a list is published, and no review link to one is given out.

## What changes
- What a case covers has a third kind, `listed_person`: what tells who a private person listed so is. A member marks it; no program looks for it yet. The race or the like stays readable, and so do officials named for what they did. (Bob's item 1180 came after this was built: a race that isn't material to the case is covered too. That is a unit of its own, `material-trait`, before any case is published.)
- Whoever looks through a document, which every document needs already, says as they save whether it is such a list: "Save: it doesn't", or "Save: it does, and that is covered". Nothing is preselected. Where nothing in a document can be covered there is the first button alone, and the screen says that the case must do without such a list.
- What is said and what is covered must agree, or saving is refused (`list_uncovered`) before any copy is made.
- A look from before counts for nothing: the case waits for another, and a prepared case ends. What was marked then is shown again.
- The published case says that something is covered, and why.
- **The copy's text is read from the copy's own file.** A covered copy goes out as a file and, beside it, as text. The file was made by one program and the text by another, which worked out from places and letters what the first had taken out; three readings in turn found eight places where the text told more than the file: a name marked in the cell of a number, a second number there, an old copy's text, another case's text for the same file, words struck out with changes tracked, a slide's notes, a chart that repeats covered cells, a range of cells past the rows read together. Now the text is read from the file as that is made, and kept with it. So it can tell nothing that the file doesn't, whatever was marked, and one file has one text. A race that stands beside a covered name can be quoted, with a mark in the name's place, also on a page of a PDF.
- Where that can't be told, a passage is left out of the text: a page of a PDF of which half a word was covered, or whose remaining words are read in another order; a page so long that it is read in parts; and a page that shows a picture and on which a member marked an area, since a scan may have words beneath it that nobody sees.
- **A name covered by eye on a scan leaves the file whole.** A scan's page often holds its words again as text that nobody sees, set off from the picture or beneath it. An area covered the picture, and left the name there for a search or a copy-and-paste to find. Now, where a member marked a place by eye that lies on a picture, or on no letter that shows, every letter of that page that shows nothing goes from the file, wherever it stands, and the copy says that hidden words were left out. What shows stays. Where it can't be told whether a letter shows (white on a picture, for one) no copy is made, and the member can cover the whole page. The copy is read back and asked the same again.
- **A PDF's copy no longer tells how wide a covered name was, where nothing follows it.** In place of the letters taken out the file kept how far they had reached, to a hundredth, by which a name can be found from a known list by trying. Now the copy says how and where letters are written only before letters that stay. Where words follow a covered name on its own line, the gap can still be measured on the page.
- The one thing not read in the copy's file is a page that no program can read there, a scan above all: its words are those a machine read of the original, given only where nothing on that page is covered, and where they hold no number or address covered elsewhere.
- An area marked for a name on a scanned page let a telephone number that a machine had read elsewhere on that page count as covered, and one area counted for several numbers; now each needs an area of its own, marked as what it is, or the whole page. A copy is made anew once the document was read anew, so that a number a machine reads there now is known as covered. No copy kept from before is found again, and none is deleted.
- What a member typed of a passage is quoted from a covered copy only where all of it stands there still, since the case also publishes a fingerprint of what was typed, by which a covered name could be found by trying. Words cited at a covered place are not quoted because the same words stand elsewhere beside it, as a short number does. The table of a calculation read from a copy that covers listed persons isn't carried until part 3b, but named by its document.
- The screens where a photo is marked say that a list of private persons by race or the like in it has to be marked too.
- Apart, in a commit of its own (`nymfre95t`): the case's document said "Fell due" of a day still ahead, and "Fell due: undetermined" of one that never fell due. It now says "Due: ..." or "No day is given on which it was due: none could be determined, or it never fell due." A duty that was excused keeps its day (pull request 1192).

## Decisions, each a session's, for Bob to overturn
1. *The code keeps its names with "home"* (`HomeDetail`, `checkHomeDetails`, `home_details_check`). *Tradeoff:* they say less than they mean; readers see the words, not the codes.
2. *The answer is the saving of the look that every document needs already,* whatever a program found. *Tradeoff:* a member who saves without reading says it wrongly, and only a second reader would see.
3. *A full date of birth tells who somebody is;* an age or a year of birth stays. *Tradeoff:* a reader can't check an age worked out from a day.
4. *A document of which no copy can be made, and which is such a list, can't travel.* *Tradeoff:* the finding needs another copy, or does without.
5. *Of a duty with no day, the case gives both reasons there may be,* and not which. *Tradeoff:* a reader isn't told whether it never fell due; to say so the published form would need a field more.

6. *Each number or address that a machine read in a picture needs an area of its own, or the whole page.* *Tradeoff:* a scanned page with many takes long; whether each area lies where the number stands, only the member sees.
7. *The text of a covered copy is made once, with its file, and never anew,* also when the program that reads files changes. *Tradeoff:* a better reader later doesn't better the text of an old copy; a case that is held doesn't change under its owners.
8. *A page that shows a picture, or letters no program can read, and on which a member marked an area, is not in the copy's text at all.* *Tradeoff:* a leg can't quote a letterhead page with a name covered by hand; the finding rests on another page, or the member covers what the program found.
9. *In a gap that the copy's file has without a mark (a page of a PDF, a chart) the mark is put by setting the words that are left against the original's.* *Tradeoff:* where the same words stand before and after what is covered, the mark may stand a word off; no word is told that isn't in the file.

10. *A cell goes whole from the copy, so it goes whole from its text.* *Tradeoff:* the town beside a covered address in one cell is told no more, and the table of a calculation that kept that town isn't carried, but named by its document, until part 3b carries it covered.

11. *On a page marked by eye, all letters that show nothing go,* and not only those near the mark. *Tradeoff:* such a page can be searched only by what it shows; but nobody can tell how far a hidden layer is set off.

## Known, and not closed here
In a line of running text on a page of a PDF the words after a covered name stay where they stood, so whoever sees the page can measure how wide the name was, and try names of a known list against that. Only covering the rest of the line too takes that away; no screen says so yet.

Of letters that a PDF page holds unseen, three kinds aren't told, and would stay in the file: dark letters painted on a part of a picture that is as dark, since no picture's points are looked at; letters whose glyph has no outline in a Type 1 or CFF font; and a font that calls its letters by others. None is a way in which scanning programs write their layer of words. An office file can hide words as well; they are read as the document's own, and are found by their words once part 2b looks for names. Until then a member who marks a picture in such a file isn't told of them.

Part 2b is to find names and columns by itself; what it covers will show in the text with no work of its own.

## For the canon (nothing folded)
- `6mfsp9` could say that a full date of birth tells who somebody is, and an age doesn't (decision 3).
- `6mfsp9`'s title says "a published document", its text "a document that a published case carries"; part 3a reads the title, for what a team adds to a docket.
- `qy8bfg5vf` stays open; it concerns part 3a alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2U9quhnYXN5Hy7uDbu
