flb2-webin: done, on claude/sm-b4-webin (worktree /home/user/sm-b4-webin), committed. Not pushed, no pull request: the task didn't ask for either. Auto-merge is to stay off until the second blind reading.

DONE (takes notice n7rk0wb7r; nqh5zx0ct, tables of slides, is another's and is left open)
- found/formats, new src/files/: scan.ts goes over a text's characters, kinds.ts judges by first bytes and then declared type, letters.ts reads the heads of a mailbox's parts. At most about 3,000 bytes of a file are decoded, and nothing is unpacked.
- Told as `embedded-file` with its paragraph or row and its element: a `data:` address anywhere (tag, style, script, comment, however spelled); a srcdoc with words; base64 or hexadecimal digits of a file; uuencode, yEnc, BinHex, encrypted messages; parts of a mailbox, of .emlx and of a multipart body without its head. In XML also `object` (a document within) and `macros`.
- `active` is looked for in html, xml, text, json and delimited files. Links and outside addresses of office packages that hold a file are told; an ODS object in its own markup is stated `part-not-opened`.
- Mailboxes and .emlx stay `text`, so their words are still read, with `variant` `mbox` or `emlx`. .msg, .mht and .mhtml were already told as unread types; .eml also where `multipart/` stands on the next line.
- intake/text: files in text, json, xml or delimited read before this are said not to have been looked for (`tellsFiles`). No test of its own: a reading from before can't be made through the contract, as with `tellsHidden`.
- Mended in finishing: a slow scan (a page of 50,002 addresses took 21 s, now 0.9 s) and one whose cost grew with the square of the size.

CHECKED: `pnpm check packages/found/formats packages/intake/text` passes; biome is clean. The rows for yEnc and BinHex came after it, and found/formats passed whole again with them. Dependents' tests were not run. edge/words was not checked: no type of codes was added.

CONTRACT (found/formats; comments alone, no signature): ActivePart, Detection, DocumentStructure, openDocument. Users: found/reading, found/redaction, intake/file-safety, intake/interpretation, intake/acquisition, slice/run-web, edge/words. None must act; the dry run raises no contract notice.

PULL REQUEST 965 MUST (docs/engineering/slices/port/owed/flb2-webin.md): in `holdsFiles` drop the `xml` line and move the `html` line below the `lookedFor` one; take `text`, `json` and `delimited` out of `HOLDS_NO_FILE`; leave `FILES_WITHIN`. claude/sm-b4-heads changes the contract, odf/walk.ts and odt/body.ts too, in other places; git merges the two without a conflict (not type-checked or tested together).

BEYOND REACH, said at ActivePart
- in a web page, digits whose first bytes tell nothing, or that give a plain text, with no address: its program's state looks the same
- in every text, shorter digits of no kind known; digits in lines of fewer than 40
- what a program puts together or decrypts; an address whose letters a style writes by number
- a file inside a picture, a style, or a file that is itself encoded

DECISIONS, each with its tradeoff
- A picture isn't told under 4,096 bytes or with a side under 500 points; SVG, sound and film from 16,384 bytes; fonts, styles and scripts never. An ordinary page asks nobody (four real pages in the tests); a large inline photo does ask.
- Unknown digits of 16 KB or more are `unread` in XML, text and JSON: a big key or state there asks for a look.
- What stands within a told file is told with it: one look, not two.
- An address that never closes ends its search with the stretch in hand (128 K characters), so a very long one may be told more than once.
- A script is told once as `script-event`, so that "none" isn't said of a page that can act.
- At most 50,000 are given at once, and the text is gone over again for the rest: time for memory.
- A mailbox stays `text`, not `email`: called `email`, its words would no longer be read.

QUESTIONS FOR BOB: none. The sizes above are technical (canon 8ghvb1, pkj8qz).
