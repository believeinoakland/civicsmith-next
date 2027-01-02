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

**Old against new**: About 1,100 files of both repositories that the tests use or keep (pages, CSV, JSON, XML, text), up to three passages of each, and 13 made pages (saved by Word, by a site's program, by ASP.NET, with drawings, stray tags or scripts). The one file with another outcome is a JSON of test pictures in base64, now refused as `part_unread`. In every made page the copy is given as before, less what ruling 1 names.

**Time**: a page of 6 MB takes 1 to 7 seconds, most of it as before; a delimited file of 6 MB, which its proof now reads once more, takes 6 seconds and not 3. The places of one text are now found by their paragraph and row, not by going over it for each: a JSON of 1.5 MB with thousands of places took 50 seconds and takes under 2. Memory is held to the same bound.

`canon merged --dry-run`: nobody must act.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
