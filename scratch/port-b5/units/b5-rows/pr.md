Closes the flaw notices `nv1vmzgtd` (`substrate/datasets` `declareTable`), `n45qf3qcc` (`found/register-files` `rowCutter`) and `nq7gh8sab` (`substrate/analysis` `addWorkbook`), the last two with their second reports; pull request 951 met the first.

A table that names the kind of each value in a cell of its own, "Home phone" under "Kind" beside "5550142" under "Value", kept the number in the team's own data (`vkn739`). Now it is left out of a declared table, a register's rows and a workbook.

**What it does**
- `found/jurisdictions` holds the rule and its words alone: `inRows` of `telephoneHeadings` takes a table's headings, and says of a row's cell what label another cell puts before it, if any.
- `found/register-files`, `substrate/datasets` and `substrate/analysis` give it their headings and cells, and search the cell after that label as they do after its heading's. It only adds a reason to look. A workbook's headings are the last row above with such a pair, down to a row with nothing in it; a kind over several rows goes on by `CellBeside`.

**How it was checked:** `pnpm check` of the four packages passed. One test, or a case in one, in each. About a hundred shapes of rows (budgets, permits, requests, totals, sums, years, dockets, parcels) were asked of the rule. No blind reading. It merges with pull request 935 in every file that it changes, and the contract of `substrate/analysis` is then 99,658 bytes.

**Contract changes, and who must act:** nobody (`docs/engineering/slices/port/owed/b5-rows.md`; `canon merged --dry-run` raises no notice).

**Decisions, as the text of a §6 item** (technical, by a session under Bob's delegation, items 208 and 243; readings, none of it Bob's words)

> **A cell that names a value's kind says that the next is a telephone number only where that one's heading names nothing of its own** (27 December 2026). For `vkn739`, items 881, 883, 934 and 935. In all three packages what goes is lost to the team's rows and nobody is asked, so doubt keeps the figure.
>
> (1) "Value", "Details", "Contact" and "Number" name nothing of their own. "Amount", "Request", "Permit", "Value ($)" and a year do. An empty heading, or none, may stand over a sum, and counts as one that does. *Tradeoff:* "Home phone, 5550142" on a sheet with no headings stays. (2) The first cell's heading must be a kind's too: "Kind", "Type", "Field", "Contact type", "Phone type". Under "Item", "Account", "Name" and "Category" a budget's line stands, and under "Source" the way that a request came in. *Tradeoff:* a number in a table headed "Name, Value" or "Item, Value" stays. (3) That cell must be a telephone's word with who or which before it and nothing more: "Phone", "Owner's cell", "Work phone 2"; not "Telephone expense", "Total phone", "Complaint by phone" or "Phones". "Home" and "Office" alone count only under "Phone type", since a property has such a type. (4) Under "Number" it must say whose or which, "Home phone", since a request comes in by "Phone" and has a number too. *Tradeoff:* "Phone, 5550142" under "Type, Number" stays. (5) The figure is 7 digits or more and nothing else but an extension, in no shape of a sum, a day, years, a docket's or a parcel's number; and in no round thousands after "Phone" alone. *Tradeoff:* a number with words after it, "5550142 evenings", stays; and an exact sum of seven digits for "Telephone" in a table headed "Type, Value" is taken for a number, since nothing in it says otherwise. (6) It speaks for the next filled cell alone: not for a second value after it, nor for one before it. (7) What a file or a column holds as a number stays (item 935 (6)). In a register or a declared table a blank kind isn't filled from the row above; in a workbook it is.

**Beyond this:** a register whose member keeps the value's column and not the kind's gives `rowCutter` no kind: the flaw notice `nch41e74t` on `slice/registers` `RowVersion`.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegAvAg2q1kWY5tmMPT
