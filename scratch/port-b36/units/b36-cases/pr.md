# Published cases for a member's plain question (item 1421; plain.md but part A)

Branch claude/sm-b34-cases. Lands with the AI flow, on S and claude/arch48-ai.

## What is new
- A member's plain question may look through the cases the team has published, and read one by its words (`list_cases` and the new `read_case_words`). Writing a case's account and reading a document for what is in it get `read_case_words` in the place of `read_case`.
- `readCaseWords` of `slice/public-read`: an edition's page above its facts, in parts of at most 3,000 characters under their headings, at most 12,000 an answer. No facts as data, no signatures, no files. With it come, as the public page has them, how the edition stands, what was taken from it, whether something later may be missing, and which lists of questions behind its outcomes were corrected since. `read_case` stays as it was for its page and for strangers, and is no longer given to an AI.
- An answer can quote a case. Beneath it stands "Rests on: Published case, edition 2 · The acts set beside rules", and the edition leads to its public page. What rests on the list alone stands as "A published case", which are words there already, and leads to the case as it stands now. Beside the edition stands what became of it since, asked as the panel is drawn and not as it was when the AI read it: that it was withdrawn, that a document was destroyed, and the newer edition with its link.
- A withdrawn edition is given as a stranger reads it, with that it was withdrawn, and has no words that can be quoted.

## Rulings (technical, by sessions, under Bob's delegation)
1. **A case is told to an AI by its words, a few parts at a time, and never whole** (`g4r999`, for a case as for a document). *Tradeoff:* a long case takes several looks, and one op more stands at the public door.
2. **What an answer takes from the words of a case names its edition,** a figure as well as a quote: the answer of `read_case_words` holds the case's own id in no field, so nothing read there can rest on the case without its edition. *Tradeoff:* `CASE-…/editions/2` is no id of the record's grammar, in the one place where a source is named.
3. **Nothing of a withdrawn edition is told as so.** *Tradeoff:* a member who asks what it said has to open it.
4. **A position names its edition too ("2.5"), and is none of another edition.** So an AI that reads the newest doesn't go on in a newer one published meanwhile. *Tradeoff:* it then begins again.
5. **A part ends before an item or a heading where it can, so that what stands beneath stays with it.** A line longer than 3,000 characters is cut where a sentence ends. *Tradeoff:* an item that is itself longer than a part is cut within, and its second half stands without the item's first line; a part that goes on beneath a smaller heading doesn't repeat that heading.
6. **Parts under one heading are kept apart in what a run keeps,** since a run counts no more pages than there are places: an answer counts by its length, at 3,000 characters a page, so several short sections are one page. *Tradeoff:* none known. A withdrawn edition has no words of its own and counts as no page; each answer of it is a look.
7. **A published case is the team's own word, and no source of a cause.** An answer may quote the case's sentence that one thing caused another, and may not say so itself on it (`8hbfjw`: a cause is stated by a source or a concluded finding). Figures and what a rule says pass from it, with the edition beneath. *Tradeoff:* an answer that could have said a cause by a well-founded case gives the quote instead.
8. **An address in the words of a published case counts as found.** Anybody reads it there, so visiting it tells its owner nothing; before, a member would have read "Only a confidential document shows this address", which is untrue. *Tradeoff:* an AI may read or have captured such an address without asking, as one in an open document; an address in a withdrawn edition is none.
9. **How a quoted edition stands now is shown beneath the quote.** *Tradeoff:* one read more for each edition that an answer names.

## Where the code governed over the paper
- The paper says the words go "through `placed`": that joins all parts of one heading into one, and a 12,000-character answer would have counted as one page (`pagesOf` takes no more pages than places). They don't go through it.
- The paper's `next` was the part's number alone: see ruling 4.
- The paper has commas beneath a sentence; the panel sets " · " between a source and its place, as for a document.
- The paper's words for a case without an edition, "A published case", are there already (`basis`), so "Published case, edition {edition}" is the only new text.
- "At most 3,000 characters, whole lines only" can't both hold, since the text of a case has no bound of its own: ruling 5.

## The room of the looks, counted from their texts and not measured
`ask` at 27 calls has 44,444 characters a call. 634 + 732 = 1,366 more is 3.1 hundredths: from 70 to 73. `case_account` and `extract` change one op for another, 266 characters: 0.4 and 0.5, so at most 74. `check` is as it was, 74. All are under 75, and the comment at `LOOKS_OF` says so. Since then texts of seven packages that several looks tell were made shorter (shorter.md; no fact and no warning went). Joined with B2, whose own looks grew, asking stands at about 76 hundredths, a little over the three quarters, which Arch accepted; the comment in the joint says that.

## For the folds (item 1408)
- `c93069`: the sentence named in pr-1.md is now true of a plain question as well. What the code does NOT do: no mark on a single published case. Still owing: none.
- `rf0e22` ("The address must appear verbatim in a search result or a page the system fetched during the run, or in a document of the record that the assistant read in the run"): to add after it, "or in the words of a case the team has published". Still owing: none.
- `8hbfjw` ("Cause is stated by a source or established by a concluded finding"): to add, "What the team's own published case says of a cause is quoted from it, and is no source of it." What the code does NOT do: it doesn't look whether the finding in the case was concluded. Still owing: none.
- `66req8`: to add, "Beneath an answer of the assistant's that quotes an edition stands that it was withdrawn." What the code does NOT do: an answer isn't made anew, and nobody is notified. Still owing: none.
- `g4r999` ("The assistant reads inside a held document only as extracted text, a few pages at a time"): to add, "A published case is read in the same way, by its page's words, and named with its edition." Still owing: none.
- `t5sg25`: unchanged, and true of the assistant's panel too: a newer edition is shown beside the one quoted. Still owing: none.
- `rk77wf` ("A corrected list marks every determination that rested on it, in every copy alike"): unchanged. What the code does NOT do: beneath a quote in the panel a corrected list isn't told; the AI is told of it, and the edition's page shows it. Still owing: `ui/ai`, should Arch want it there.

## Notices
docs/engineering/slices/port/owed/sm-b34-cases.md: nobody must act.

## Runs
Types: `slice/public-read` and all that uses it (231 tasks), `slice/run-kinds`, `slice/answer-check`, `edge/words`. Tests by `pnpm once`, four new files: `told.test.ts`, `case-named.test.ts`, `case-words.test.ts` passed the first time; `words.test.ts` the second. One needless run: its made-up sentences had figures ("part 1") that the publication's own checks refuse without a source. By the reader: types of `slice/public-read`, `slice/answer-check`, `slice/run-web`, `ui/ai` and `app/plane`; `published-case.test.ts` and `published-shown.test.ts` passed the first time; `case-named.test.ts` has a new case and waits for main to be taken in.
