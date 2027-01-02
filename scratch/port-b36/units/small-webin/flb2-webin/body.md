Takes the flaw notice `n7rk0wb7r` (`found/formats`, `ActivePart`), and closes it. A web page can hold a whole file in an address of its own, and an office document written as one XML file holds its objects in its characters; nothing told of either. Two more forms of the same flaw were found in a blind reading of pull request 965, and are mended here: a file attached to a letter in a mailbox (`.mbox`, `.mbx`), and in a letter of Apple's Mail (`.emlx`).

**What it does**
- `found/formats` tells each such file as an active part `embedded-file`, with its paragraph or row and the element or name it stands in: a `data:` address wherever it is written; a page within a page that has words; base64 or hexadecimal digits of a file; uuencode, yEnc, BinHex and encrypted messages; and the parts of a mailbox, of an `.emlx` and of a letter's body whose head is gone. In XML, a document within the document is an `object`, and its macros are `macros`. A script in a page or an XML file is told once, as `script-event`. Nothing is unpacked or run: a file is told by its first bytes, then by its declared type.
- `active` is now looked for in web pages, XML, plain text, JSON and delimited files.
- A mailbox and an `.emlx` are told from their first lines and stay `text`, with `variant` `mbox` or `emlx`. A text that only quotes a letter's head is neither.
- Each picture whose bytes stand in a text, JSON, XML or delimited file is stated as `picture-unread`, as web pages and packaged office files already did. So a flat OpenDocument file, an SVG, a mailbox or a Markdown file with a picture in it is now said to be read in part.
- `intake/text` says of a document read before this that its files weren't looked for (`tellsFiles`).

**How it was checked**
- `pnpm check packages/found/formats packages/intake/text` passed before `origin/main` was merged in. The merge had no conflict and changed neither package, so it wasn't run again. The tests of the packages that use these two were not run here; `ci` runs them.
- A blind reading gave 15 findings, and 14 are settled, one of them (that a TIFF is told at any size) by saying in the contract that it is meant. One was rejected: that `script-event` should go for web pages. Without it the list of parts that can act would be empty for a page that can. **The mends made after that reading have not themselves been read blind.**
- After the merge, by a script that isn't kept as a test, the other forms of mail were tried. `.mht`/`.mhtml` and letters without a suffix are the unread type `email`, whatever type is declared. A letter with too few headers to be known as one, a body in parts, base64 of a whole file, Babyl and MMDF mailboxes, and a calendar's or an address card's attachment are texts whose file is told. A `.msg` wasn't tried: by the code it is a compound file, held whole as the unread type `legacy-office`.
- Measured, not a test: a made-up 2 MB page of addresses takes 2.2 s, an ordinary 19 MB page 2.5 s.

**Contract changes, and who must act:** nobody. In `found/formats` the comments of `ActivePart`, `Detection`, `DocumentStructure`, `openDocument` and `UnreadCode` changed, and no signature. Why no user must act is in `docs/engineering/slices/port/owed/flb2-webin.md`; `canon merged --dry-run` says that no notice would be raised.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation; readings, none of it Bob's words)

> **A file written in a document's own characters is told by its first bytes, and never opened** (27 December 2026). For `pkj8qz` and `8ghvb1`, notice `n7rk0wb7r`. (1) What a page is dressed with is no file: fonts, styles, scripts, small pictures. A picture is one from 1,024 bytes with both sides of 500 points or more, or from 4,096 where its sides can't be read; a drawing, sound or film from 16,384; a TIFF always, since pages are scanned and faxed so. *Tradeoff:* a large photo in a page is told as a file, and a strip cut from a page isn't, but is stated as a picture not read. (2) Digits that nothing declares and that tell no known kind are stated as unread from 16,384 bytes. *Tradeoff:* a long list of equally long mixed-case codes in a plain text looks the same and is stated so too. (3) A mailbox stays a text. *Tradeoff:* called `email`, its files would need no telling, but its words would no longer be read. (4) `script-event` is told of a web page, once; which scripts it loads stays `found/html-capture`'s. (5) An address that never closes is followed to the end of the stretch in hand, so a very long one may be told more than once. (6) *Reading:* a document read before this isn't read again; it says that its files weren't looked for.

**Left open**
- What stays beyond reach is said at `ActivePart`: among others, in a web page undeclared digits of no known kind, what a program puts together or decrypts as it runs, and a file inside a picture or an encoded file.
- Pull request 965 must adapt `holdsFiles` and `HOLDS_NO_FILE` of `slice/case-checks` once it takes this in; the lines are in the unit's page.
- Pull request 951 changes four of the same files (`contract.ts`, `src/odf/walk.ts`, `src/odt/body.ts`, `test/docx.test.ts`), and 956 `packages/intake/text/CLAUDE.md`. Git merges each with this branch without a conflict; they weren't tested together. Whichever merges second takes the other in.

**Open notices this lands past**, by item 533
- `nqh5zx0ct` (`found/formats` `Unit`): the cells of a slide's or a page's table. Not touched here; 951 mends it.
- `nzyzy66w2` (`intake/text` `keptFrom`): copies made from a kept standard. Not touched here; it is a unit of its own (956).
- `nfrv3a7h8` (`kernel/store`, `5871np`): a changed requirement on the keys in a team's copy, on a package this doesn't change.

No known fault. No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
