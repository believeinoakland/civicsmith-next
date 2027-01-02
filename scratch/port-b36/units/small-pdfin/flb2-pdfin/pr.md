A file attached to a PDF was told only where the catalog's list of files or an attachment annotation named it. One named by `/AF`, by an action or by nothing at all, or a ZIP archive after the PDF's end, went by without a word. So a whole copy of a standard that is sold could go out in a case or on a docket, and nobody was asked to look.

## What it does

All of it is in `found/formats-pdf`. It closes the flaw notice `n5ebpyxhx`.

- **Every file is told, wherever its specification stands**, as a link with its hash and as an active part `embedded-file`: `/AF` of any object, an action, rich media, a movie, a rendition, an attachment on no page, or an object that nothing leads to. So is each stream of `/EF` beside the first, each that goes with it (`/RF`), and a stream that calls itself an embedded file.
- **So is every earlier version**, which a later saving replaced or took away: its bytes still go out with the file.
- **Bytes that are no part of the PDF** are told as the new active part `joined-bytes`: those before its header (`where.key` `%PDF-`) and those after any end of it (`%%EOF`), a second PDF among them.
- **An encrypted PDF gives no links from `readPdf`**, as its contract says and as the reading by ranges does. It gave locked text as addresses, and the hash of a file's locked bytes.
- **Mended on the way:**
  - a 3D model's script is told as `javascript`;
  - values nested too deep to be walked are told as `unread`, `over-bound`;
  - a link on a page that can't be decoded says that its words weren't read, where it said that none stand there;
  - an object that is never closed is read no further than the next one: `readActive` took 10.6 s for a hostile file of 51 KB, and now takes 12 ms.

## How it was checked

- `pnpm check packages/found/formats-pdf` passed on the final code. After it, `main` was merged in without a conflict and without a change to this package, and four comments were wrapped; Biome passed on that.
- `edge/words` and the dependents' types passed at the first commit, and the contract's types haven't changed since. The dependents' own tests weren't run: `ci` runs them.
- A blind verifier read the unit and found 12 faults, all real. Eleven are mended here. The twelfth is in `intake/file-safety` and is the notice `ns3nzkw7x`, below. The mends of those eleven had no blind check of their own; the lander read them against the contract and found no fault.
- `readActive` was run over about 28 PDFs that programs had written: none shows `joined-bytes`.
- Two older tests held the contrary of the contract or of the notice, and were changed: that an encrypted PDF's links are read, and that a specification which nothing names is untold.
- *No test of their own:* a link's words on a page read in part; a PDF attached unfiltered with its length in another object; the ceiling on replaced definitions, which was run once by hand with 2.1 million.

## Contract changes, and who must act

- `ActiveItem`: the new kind `joined-bytes`, and its comment names what isn't looked for.
  - `slice/case-checks` must act: count `joined-bytes` and `xfa` as a file within, in `FILES_WITHIN` of `src/unfree.ts`, once #965 has brought `holdsFiles` to `main`. The merge raises its notice.
  - `found/reading`: nothing, since it passes the kind on by its type.
  - `intake/file-safety`: nothing for this change. `ns3nzkw7x` asks it to take the new kind.
- `ActiveWhere`, `IntraLink`, `LinkSource`, `LinkWhy`, `PageRange`, `PdfRangeReading`, `PdfReading`, `UnreadPart`: their comments alone, which say which files are told and where. Nobody must act.

## Decisions, as the text of a harvest map §6 item

> **Every file that a PDF holds is told, and so are bytes joined to it** (26 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).
>
> (1) *Reading* of `pkj8qz`: an embedded file is any stream that a file specification embeds, wherever that stands, or that calls itself one, and every earlier version of it. It is found by the keys of dictionaries; nothing is opened to find one. (2) Bytes that are no part of the PDF are a kind of their own, `joined-bytes`. *Tradeoff:* `unread` would have needed nothing new, but every PDF with a stray byte would be graded as not examined. (3) Any byte but white space counts, except a comment of at most 255 bytes, since what it is isn't looked at. *Tradeoff:* a member may be asked to look at a PDF with a few stray bytes, only where the team holds a standard that is sold. (4) A file that neither the list nor a page's annotation tells has no page in its link, and comes with the range that reads the first page. (5) Where a specification and the stream it named were both replaced, the one that stands is `embedded-filespec-unresolved` unless it calls itself a file, and the earlier one is told by its hash. (6) Replaced definitions are kept, 24 bytes each, and count toward the ceiling of objects; past it the answer says so. *Tradeoff:* about 50 MB for two million.

## What is left open

- **Not looked for, as the contract now says on `ActiveItem`:** a program's private data (`/PieceInfo`), metadata, a signature's bytes, a script's own text, comments, bytes between two objects of one saving or after a stream's data, and a stream that neither calls itself a file nor is named as one. An XFA form is told as `xfa` alone.
- **`ns3nzkw7x`** (flaw, `intake/file-safety`): a PDF with bytes joined to it is graded as checked unless they are a ZIP near its end. It was so before this change, which doesn't touch that package. It can be mended only once this is on `main`, since it needs the new kind.

## Known faults

None known in what this changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
