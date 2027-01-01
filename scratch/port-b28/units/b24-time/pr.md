# A day that a member read counts as read, a link rests on the passage that says so, and the warning that always came is none

Four notices of the second internal walk on `substrate/time` and its screens. No migration, no new operation. Contract: 99,787 bytes, no duty taken out.

## What changes
- **A day that a member reads in a document, and that its passage gives, is C**, as a person's fact read from one passage is. Every such event read "Undetermined, because it can't be told yet how this was established", for good. What was recorded before reads alike. (`DatedFact.grade`, and wherever a grade that rests on one is read: an event, a part, a link and its ends, Explore, a search.)
- **Where there is no letter, the reason is true:** "because this day wasn't found in the words cited"; "because it can't be told from the words cited whether they give this day"; and the old sentence only where neither is so. It is said once, and not a second time beside the grade.
- **A link between two events rests on the passage that states it.** The form asks no day, neither beside a passage nor beside one's own word, and says "The passage that says so is enough. A link has no day of its own." A whole document isn't enough there. A cause asks for the passage at once, since there is nothing to choose between.
- **After a correction** the page says: "Whatever in a project rests on this is marked there too, a little later. This is said after every such change, whether or not there is anything."
- **A link that the caller can't see can't be withdrawn** by an id they have from somewhere: `part_unknown`, as one never held.
- **Explore tells a link only to who sees both its events**, as the list of links and a search do already. It asked only for what the link rests on, so an open paper or a member's word gave away the id of an event that a limited letter alone attests.

## Decided, as rulings (sessions, under Bob's delegation of technical questions; none of it his words)
1. **A member's own reading of a day, given no letter, is C where its passage gives the day** (`inText` is `true`), by whichever act it came: `askForDate`, "Find in this" (`recordDatedFacts`) or `holdEventFound`. Otherwise it stays undetermined. *Tradeoff:* what rests on such events may read otherwise in questions and in cases not yet published, and nobody is told. Nothing held gets stronger by itself but what is worked out as it is read: an event, a link's ends, a step of a progression, a path in Explore. A part of a finding that rests on an occurrence set running by such an event can read weaker, B to C: an undetermined grade of the day was passed over there (`slice/question-reading` earns.ts, `textEarns`), and a C counts. What is frozen keeps the grades it had: a published case, and a frozen table of acts; frozen anew, it is another table.
2. **It goes by the fact's own row alone:** who wrote it, how, and whether the passage gives the day; never by whom it was drawn for, which is told only to who may see that. *Tradeoff:* a day that a program gave first with no letter, or that a member took up from a proposal, stays undetermined though a member reads the same day afterward. To raise it would tell everybody that somebody asked.
3. **The C is read and never written** (`gradeRead`). What is held is no letter still, so a letter given later takes its place, and a text read anew that no longer gives the day takes the C back. A statement that reads a grade without what this needs throws.
4. **Who is a member is told by the form of the name:** a machine's holds ":", "@" or "/", which no handle does. Two names have none, "install" and "installer"; they are written by the install itself and call no operation here. (The paper had it that the scheduler writes as `@civicsmith/kernel-scheduler`. It writes as `class:scheduler`, `kernel/credentials` names.ts:16; by the paper's rule a program's day would have been C.)
5. **A passage alone is what a relation may rest on, and nothing else:** every other act refuses it. Read once, it is C. A stated cause rests on a document, by a dated fact or a passage, and never on testimony. Links made by a day stay as they are. *Tradeoff:* the operation takes the whole of a document as a passage, as `holdEventFound` does, since of a picture or a recording there is no smaller place to cite, and what it cites is shown as the whole; the screen doesn't.
6. **Who sees an attestation is told in one place** (`documentsNamed`) by the documents its row names. Two forms are open to every member by name, a testimony and a source's row; any other, one that no code knows among them, is seen only by who sees each document it names, and by nobody where one is missing. So a place forgotten hides and never opens.
7. **The passage of a link is judged as every other:** in use, inside its document, or marked that this can't be told; and asked again where the document has another version by then. Its document is kept with it (`fact_from`), so that who saw a letter is told once it is gone, and nobody else.
8. **A link's own word has no day either.** The form asked "When it was" there too, which nothing ever read.
9. **The notice after a correction tells nothing of whether anything rests on it** (8vc2p7). By words alone: what the cascade does is unchanged, and the contract says outright that `other_scope` comes of every such change.

## Canon texts asked of Arch
- Beside a864g2 (which is of events): "A relation between events, which has no day, may rest on the passage that states it alone. Read once, it is C."
- Beside s9p9w3: "A member's own reading of a day, found in the words cited, is a single reading, C. One not found there, or where that can't be told, is undetermined and says which."
- Nothing of withdrawing an event: nb4fhdsha stays open, as do its five questions in paper-read.md §4.

## Notices met
nzpp82m2f, nxs9vwebt, n1sw3n99y (the second part, on the choice of a cause, too), new2bnqev.

## Old cases changed
- `ui/subjects` test/dates-and-links.test.ts: a cause with nothing chosen says that the passage is missing, and no longer that one has to say who says so.
- `substrate/time` test/workers: the made-up scheduler is named as the real one, `class:scheduler` (support.ts), and so in import.cases.ts.
- The cases that read the sentence of `screen.timeline.unmarked` go by its key and stand.

New: `substrate/time` grade-read, passage-links, link-withdrawn; `ui/subjects` day-grades, link-by-passage.

## Commits, each able to land without the others (the screens of a notice after its time)
1. nxs9vwebt, time. 2. nzpp82m2f, words. 3. nxs9vwebt, screens. 4. n1sw3n99y, time. 5. new2bnqev, time. 6. n1sw3n99y, screens. 7. Explore's sight of a link, time (needs none of the others; its case stands in link-withdrawn, which comes with 5).
Commits 1, 4 and 5 touch events.ts, relations.ts and CLAUDE.md after one another, and 6 the word list that 3 begins: picked alone, one needs its few lines set by hand.
