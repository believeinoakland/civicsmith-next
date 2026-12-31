Closes the flaw notice `n7x9hdwj5`. A telephone number written just as a figure is ("612 345 678", or "5550142" run together) that only the heading of its column names was not found by whoever looks at a table's cells, so it stayed readable in the copy a case publishes (`vkn739`).

**What it does**
- `found/redaction`: `findPlaces` gives `look`, with each cell, what its table says beside it (`CellBeside`): the headings over it, the first cell of its row, the words before it and the next cell. In the same pass, for delimited files, workbooks, Word and OpenDocument texts, and web pages. A web page's row is now looked at cell by cell and then as a row, and a word-processing document's row is looked at as a row too, as `LookedAt` already promised: an address divided between two cells is found there.
- `found/jurisdictions`: `headingLabel`, new: how a heading is put before a cell for `contactFinder`. No list of words is added.
- `slice/renditions`: asks the finder of the cell alone, under each heading and with its row's words, and joins what it finds; nothing found without a heading is dropped. The second pass over the file for a row's word is gone.
- `substrate/datasets` (what is left out of a declared table) and `slice/register-list` (what a column's first cells read as) had the heading, and use it.

**How it was checked:** `pnpm check` on the five packages, and on `substrate/datasets` again after merging main; biome. New: one test in `found/redaction` with a row for each format that has tables, and one case in `slice/renditions` from the file to its covered copy. The new behavior of `substrate/datasets` and `slice/register-list` has no test of its own.

**Contract changes, and who must act:** `findPlaces`, `LookedAt`, `CellBeside` (`found/redaction`), `headingLabel` (`found/jurisdictions`), the comment of `PrintedDetail` (`slice/renditions`) and the rule on what is left out of a cell (`substrate/datasets`): nobody. The page is `docs/engineering/slices/port/owed/flb2-head.md`.

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **A word in a column's heading counts as beside the number** (26 December 2026). For `vkn739` and items 881 and 883. (1) No format marks headings, so they are told by where words and figures stand: words above the cell in a row with no cell of figures alone, or over the column's first such cell; two rows of headings are told together too, and one over several columns by the empty cells at its right. *Tradeoff:* words among the data may be told as headings. (2) A heading only adds a reason to look; it never clears a number found without it. (3) It is asked as a label, with a colon, since "Home" and "Work" alone over a column say so in any list of telephones. *Tradeoff:* figures of seven digits under "Home" or "Contact" are marked, and under "Phone" any of five or more, amounts and two years among them, until a member says that they are no number. (4) *Reading:* "Number" or "No." alone says nothing of a telephone, since check and permit numbers stand under it. *Tradeoff:* "612 345 678" in a list of "Name, Number" stays readable, as item 881 leaves what nobody names. (5) A number told by such a word is no longer looked for in other cells that have no such word; a copy that covers the first is then refused, and says where the other stands. (6) In a declared table, a cell of text is left out by its heading too; a sum in a column of numbers stays.

**Left open, each a flaw outside what this changes, with its own notice raised now**
- `nqh5zx0ct` (`found/formats`): a slide's table isn't told as cells, nor how many columns a web page's cell is over.
- `ny9y1cxte` (`found/redaction` `findPlaces`): a page of a PDF tells no cells. It can't be met at once: columns must first be told from where letters stand, over several pages. The contract says so meanwhile.
- `n45qf3qcc` (`found/register-files` `rowCutter`) and `nq7gh8sab` (`substrate/analysis` `addWorkbook`): cells searched without their headings.

**Other open notices on these packages or beneath them, not touched here**
- On an expunged document or a kept text, or on another package's own reads: `n3j4w5ps3`, `nnkv475yw`, `nbpt7z43f`, `npgyc4c6c`, `nkx9tt3h6`, `n9451g4j7`. Each is a job of its own.
- `n45k6r0ge` (an archive that travels) and `nnnrew9xp` (closed days of offices): other subjects.
- The changed words of `vkn739` (item 881): `nb021mxsq`, `neh36vsrc`, `n5bvm445r`, `np0cg8nfd`, `n4v1a2xx0`. What is found here goes by them; they are left to their own jobs to close.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
