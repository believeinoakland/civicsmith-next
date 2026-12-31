On a public docket, a document that only a member calls public goes with its home addresses and private phone numbers covered (Bob, item 1300)

- **`slice/docket-documents`**, new, beneath `slice/docket` (item 528): the one judge of whether a document may go out on a docket, and in which copy. `slice/docket`'s contract goes from 99 KB to about 85 KB.
- Beside "anybody can get it, and where" it is now asked what stands in it of anyone's home. Unanswered, it waits; so does an answer from before this was asked. A list of private persons goes by that word, its addresses covered. What Civicsmith itself found to be public goes as it is.
- **A photo that a member's mark calls public** goes on a docket in a copy of its own, with the areas marked as home details covered and nothing else; in a case it stays as it is (`carry(..., "docket")`). An area may be marked after the word stands.
- **An entry says where anybody can get the original** (`EntryCapture.original`), in the signed text, and never who said so. An entry without it is byte for byte as before.
- Whoever signs is told who said it, where, and what was said of homes; a number or address in the office's name is told too.
- Who first said it is kept over a later look and over a redacted copy put in the document's place.

Must act (all done here): `slice/case-checks` (`registerSoldTexts` moved, `docketDocuments` in place of `filings`), `slice/docket-signing` (`HomeDetailsPrinted`, `PublicBySaid` moved; `home`), `ui/case` and `edge/words` (`HomeDetailsPrinted`, `LookTold`), `app/plane` (the start). Others: none.

For Arch: canon.md beside this (the new package's entry, to be folded first).

Not built, one line for Bob if wanted: Civicsmith has a finder of printed addresses that a case's look uses and the docket doesn't.
