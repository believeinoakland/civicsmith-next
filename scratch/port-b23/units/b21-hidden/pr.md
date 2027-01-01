# A property covered by one name goes from the copy under every name the file has it by

Meets the flaw nv39mc0m0 on `found/redaction`. A PDF whose `creator` was covered kept `Author`: the name was only looked for in the text of the second record (XMP), which never stays, and nothing was taken from the file's own list. An OpenDocument file had the like: `creator` took out who saved it last and left its author, whom the reading calls `creator`.

What holds now: a property is found by any name it goes by, the file's own or its reading's, and is taken out wherever the file has it. Otherwise there is no copy. The names stand in one table, `src/called.ts`.

Rulings, each with its tradeoff:

- **The reading's name counts as well as the file's own.** `creator` of a PDF that has `Author` alone takes out `Author`. Refusing it would leave a member who confirms a flag of the assistant's with no way to cover the author, since the page of a document lets them mark passages and pages alone. The contract's words for a `metadata` place and for `hidden_words` say so now; no type changed.
- **In a PDF, `creator` is the author and `Creator` the program that made it.** Every other name is matched whatever its case.
- **A name is one of the second record's elements or attributes, not any words in it.** `owner`, where the word merely stands there, and a name written with its prefix (`dc:creator`) are refused now where a copy was given before. No reading and no list of ours gives a prefix.
- **`subject` and `date` of a PDF's second record are refused where the file's own list has what they may mean** (`Subject` or `Keywords`; `CreationDate` or `ModDate`). The list's own name takes the one meant.
- **What the second record says is looked for in the rest of the copy too,** since it may write the name otherwise than the list does.
- **`creator` of an OpenDocument file takes out both the author and who saved it last.** The reading calls the first so and the file the second; keeping either would tell what was named. `initial-creator` takes the author alone, `lastModifiedBy` the other.
- **Where more than one property goes for one name, the copy tells it** (`hidden_words`, "Words the document hides").
- **An office file's author goes from its core properties and from a member's own property `Author` together,** whichever of the two is named.
- **Properties are looked for where the package's relationships say they stand,** and in what an embedded OpenDocument object states of itself.
- **Two places that name one property (`Author` and `creator`) are both met.** Before, the second was refused as absent.

A covered property's value is looked for where no reader sees it. The same name on a page, or as the author shown on a PDF's comment, stays, as before.

The language of a document's text (a PDF's `/Lang`, a style's language) is no property of the file and stays where `language` is named.

New cases stand in `test/called.test.ts`, a file of their own, so that they ran alone. The package's suite passed after the reader's changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
