# A property covered by one name goes from the copy under every name the file has it by

Meets the flaw nv39mc0m0 on `found/redaction`. A PDF whose `creator` was covered kept `Author`: the name was only looked for in the text of the second record (XMP), which never stays, and nothing was taken from the file's own list. An OpenDocument file had the like: `creator` took out who saved it last and left its author, whom the reading calls `creator`.

What holds now: a property is found by a name the file itself gives it, as the contract says, and is then taken out wherever the file has it, under each name it goes by. Otherwise there is no copy. The names stand in one table, `src/called.ts`.

Rulings, each with its tradeoff:

- **A name still has to be one the file gives.** `creator` of a PDF without a second record is refused as `place_absent`, as before, though its reading calls the author so. Taking `Author` there would be kinder, but would widen what the contract's `metadata` place takes.
- **In a PDF, `creator` is the author and `Creator` the program that made it.** Every other name is matched whatever its case.
- **A name is one of the second record's elements or attributes, not any words in it.** `Creator` where only `CreatorTool` stands, and a name written with its prefix (`dc:creator`), are now refused where a copy was given before.
- **`subject` and `date` of a PDF's second record are refused where the file's own list has what they may mean** (`Subject` or `Keywords`; `CreationDate` or `ModDate`). A member names the one meant by the list's own name.
- **`creator` of an OpenDocument file takes out both the author and who saved it last.** The reading calls the first so and the file the second; keeping either would tell what was named. `initial-creator` takes the author alone.
- **An office file's author goes from its core properties and from a member's own property `Author` together,** whichever of the two is named.
- **Properties are looked for where the package's relationships say they stand,** and in what an embedded OpenDocument object states of itself.
- **Two places that name one property (`Author` and `creator`) are both met.** Before, the second was refused as absent.

The language of a document's text (a PDF's `/Lang`, a style's language) is no property of the file and stays where `language` is named.

New cases stand in `test/called.test.ts`, a file of their own, so that they ran alone.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emLqXA4pxo2NbwYpqX
