A redacted copy of a web page, a plain text, JSON, XML or a delimited file holds only what its reader reached and judged; what can't be told is refused. It mends the reports on web pages and on texts that stand in njx2k57rv, and nqse7dp1s and n0gnfpsww. It closes no notice.

**Rulings**

1. A web page's copy is made by what it may hold, and not by what is found in it. Kept are the text, the known elements, and the attributes and styles known to say how it is shown. Scripts, templates, comments, `<! >`, event handlers, `srcdoc`, `data:` addresses (pictures too), hidden fields, unknown attributes and the descriptions made for programs go whole, whatever they say. Reason: a script can put a name together in ways no search undoes, and a list of places to search is never complete. The copy tells it in codes that were there: `active_content`, `program_data`, `attached_files`.
2. What is kept is searched as what it says decoded: references, `%` codes, escapes of scripts and styles, an XML's own entities, quoted-printable, digits to the base 64, CDATA, and names broken by tags, one within another up to six deep. Past that it counts as not told: an attribute goes, a text is refused.
3. A text, JSON, XML and a delimited file are shown whole, so nothing is left out of them. A removed passage written in another way refuses the copy (`still_hidden`); a file within the text, or a `data:` address that holds no text, refuses it too (`part_unread`).
4. A mailbox, a letter with few of the usual lines and the body of one in parts are refused as letters are (`kind_not_redacted`). Reason: each part is written in its own way, and one form of a letter repeats another. A memorandum's To, From and Subject are still text.
5. The proof reads the bytes written, apart from the finding. A page's copy asked again must have nothing to leave out; and the whole of it, read as one text whatever its markup makes of it, must hold a removed passage no more often than its passages show it.
6. A page's `noscript` in its body is text of the page: `found/formats` reads it so, and a name in it broken by a tag was refused before.
7. `cleanDocument` takes out of a web page its comments, an office program's properties, its JSON-LD record and every description but those by which it is shown or found; its other bytes stay as they are. In a PDF a comment named by `IRT` or `Popup` alone, and every widget, are taken as annotations.
8. `stripMetadata` ends a PNG's data where its deflated stream ends. One whose stream says more than its rows, or is none, is refused (`image-data-corrupt`), since the call can't write the picture afresh.

9. Digits to the base 64 that stand behind a path or a name (`/u/TWFy…`) are read apart from it, since `/`, `-` and `_` are such digits too; `=20` and `%u0020` are undone where no text says that it uses them; and an XML is also read as its reader gives it, without the remarks, instructions and tags between its words.
10. An XML whose declaration names any encoding (`utf-8`, `iso-8859-1`) gets its copy, which names UTF-8. Until now each that didn't write exactly `UTF-8` was refused as `copy_differs`.
11. A value without quotes goes with its attribute, or it would take the next one for its value. A template ends at the first end tag of its name, as `found/formats` reads it; a script, a style and, in `cleanDocument`, a comment end where a browser ends them.
12. The words that tell of `attached_files` name a saved web page's pictures, in `edge/words` and `slice/case-document`. A picture whose address holds many digits of which it can't be told what they say is told by the same code.
13. Not looked for, and the contract says so: a name in the code of a site's address (`xn--`), letters written in another order than they are read in, and a name with its sounds between (ruby).

**Old against new**: About 1,100 files of both repositories that the tests use or keep (pages, CSV, JSON, XML, text), up to three passages of each, and 13 made pages (saved by Word, by a site's program, by ASP.NET, with drawings, stray tags or scripts). The one file with another outcome is a JSON of test pictures in base64, now refused as `part_unread`. In every made page the copy is given as before, less what ruling 1 names.

**Time**: a page of 6 MB takes 1 to 7 seconds, most of it as before; a delimited file of 6 MB, which its proof now reads once more, takes 6 seconds and not 3. The places of one text are now found by their paragraph and row, not by going over it for each: a JSON of 1.5 MB with thousands of places took 50 seconds and takes under 2. Memory is held to the same bound. `findPlaces` took more than 100 seconds for 1.2 MB of comments that never end, and takes under one.

`canon merged --dry-run`: nobody must act.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcediBXqcp8mCLnGqNv5
