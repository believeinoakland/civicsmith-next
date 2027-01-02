# P2, unit L2: the second reading, and the hidden sizes (claude/br-p2-l2 up to ec5b3436ad, 2 January 2027)
**No test was run.** Type check of found/lawyer-file, biome and Node's reader of `src` pass. Nothing was opened in a browser. I judged the four commits before I opened read-l2.md; left-l2.md and account-l2.md I had seen before.

**Nothing of weight 1 to 3 in the four commits.** They are now read by two: 91262c799d, 02cf467b3d, 238a729e0f, b02be3cde3.
**Read by nobody but me: ec5b3436ad**, which changes the form.

## The four commits
- **91262c799d, sound.** The public half is drawn anew for each page, so that of page 1 names one writing. Page 1 of one writing with later pages of another, or the reverse, doesn't open. Its bound text has five values and every other six, so neither passes for the other. A bit changed in page 1's half changes the key too. A first page too short to have a half opens nothing ("passphrase").
- **02cf467b3d, sound:** a request to the browser, and the contract says "asks".
- **238a729e0f:** its rule on sizes was true, and is replaced by the one below. That whoever gives a file's bytes has held them to the digest stands.
- **b02be3cde3:** the sentences hold, at a count of 0 and in one of several parts too; read against the lists of words that are avoided in say.test.ts, none matches; no placeholder changed.

## Built: ec5b3436ad
- **The pages between hold one run of bytes:** copies and files in the order given, cut only where a page is full. The sealed last page says how the bytes are shared out (`held`: a digest and a size, `null` for copies). `copies` and `file` pages are gone.
- **Every page is filled with zeros before it is sealed:** to 64 KiB, or that doubled until it fits. Once one page between is full, the last between is 4 MiB too. There is always one, so that an empty file looks like a small one.
- **Cost:** at most 4 MiB more in a file (5.6 MB as base64), at least 192 KiB sealed (256 KB as base64). While it opens, the page holds the copies' bytes once more than before, until they are read.
- **What can still be seen, said in the contract:** the whole's size rounded so; past some hundreds of files, roughly how long the list is; that a document larger than the whole isn't in there; and where a file holds one document and little else, that one's size as roughly as the whole's.
- More than the 20 lines drawn, since filling up came with it. No export of the contract changed: L1, L3, J and A are untouched.
- **design.md's L2** is behind in two places: the bound text (since 91262c799d) and how files are cut.
- **Not looked at:** whether the pace of a download, seen on the network, tells where one file ends. That isn't in the file.

## test/opens.test.ts, traced by hand against ec5b3436ad
| Call | What it refuses | Why this passes, or what comes |
|---|---|---|
| `lockFrom` | under 12 characters | 24 |
| `seal` | what is no lock | `lockFrom`'s own |
| `lawyersShell` | `</script`, `<!--`, a carriage return in the script | `void 0;` |
| `writeLawyersFile` | no one mark; id not `[\w-]+`; part under 1; a file twice; no `left` last | one mark; `TAKING-1`, 1 and 2; each digest once; `left` last, in both givers |
| `openerOf` | nothing | another passphrase gives another opener |
| the five vectors | wrong lengths, `c` or `dkLen` under 1 | lengths counted: 32-byte keys, nonce 12, proof 16, text 51, answers 64, 64, 32, 42, 51. Their values I took from the first reader, who fetched them |

- **Pages: 4, no longer 5.** The copy's line and the 5 MiB pass one page's 4,194,290 bytes and not two. Sizes 65,536, 4,194,304, 4,194,304, 65,536. The file lies over both pages between: 2 pieces, so `saved` is `[[HOSTILE, 2]]`.
- **Not whole:** without the end (a page between stands last); the end cut (65,585 bytes are 87,448 characters; 8 fewer are still base64, and the proof fails); two swapped, one left out (bound to another number); page 3 of part 2 (bound to the part); **page 3 of the same part written again** (same lock, number and contents: nothing but the writing tells them apart, so the assertion fails without 91262c799d).
- **Another passphrase:** page 1 doesn't open: `passphrase`.
- **`<script`:** the script, what stands in the open, 4 pages: 6, as `2 + pages.length`; `<noscript` doesn't count. The hostile text 3 times: team, value, the button's name.
- **The new case** (one lock more, some tenths of a second): the sizes above; then two copies, a file of 3 bytes, an empty one and a copy: three pages of 65,536, the copies in their order, the files as `0a007b` and empty. The file begins with a line's end, so that a wrong cut shows.
