# Fourth blind reading of 951: a96a844ae alone

"Run" is by scripts in p19/b5-heads: the branch's and main's own finder, `Table`, `findPlaces`, `Unheaded`, `headed`, `besideCells` and `Contacts`, with the marking rules of `covering.ts` copied into the script. No suite was run and the whole judging of a proposal was read, not run. The worktree is clean.

## Must be mended

1. **A member's proposed table is refused for a figure that its own words name.** `packages/intake/interpretation/src/beside.ts`, `leadsOf`, last line: `before: beside.before` has no tab after it, so `Told.#ownIn` puts it right against the cell and asks of "TelephoneAccount ", which is no word of another thing. A row "Telephone | Account 1354679 | 120.50" (also "Invoice 1354680, May", "Phone | Permit No. 1354681") is refused with `phone_in_text`; main takes it, and the member can't say no. It breaks the table's own rule ("Account", "Permit" always, whatever stands above), and is what is left of finding 2 of read951c. The other caller, `underAny`, does put the tab. Sure (run on the functions). Mend: `` before: `${beside.before}\t` ``. Tried on what `besideCells` gives: the three are taken, and "Ann Lee 5550142" after "Telephone" is still refused.

2. **A number that main finds by the word after it is no longer found below a row with words before a figure.** `packages/found/redaction/src/beside.ts`, `Table.next`: the names carried over blank cells also become the `after` of a figure at their left. In a CSV or workbook "Number,Name,Employee ID,Type / 612345678,Ann Lee,1002345,Mobile / 612345679,,,Mobile" main finds 612345679 by "Mobile"; the branch asks of "Ann Lee" and leaves it readable. The same for "5550143,,,Cell phone". The contract of `CellBeside.after` says "the next filled cell of its row". Sure (run). 16 of 28,838 finds of main in 12,000 random CSV tables are lost, all of this kind. It was so before this commit too. Not common, as the word must stand after the number, blanks between, below a row with a figure further right. Mend: a carried name gives `row` and `before` only: `said.set(at, { ...beside, after: said.get(at)?.after ?? "" })`. With `after` taken from the row's own cells the same 12,000 tables lose none.

## Worse than main in effect, but by a row of the table: the coordinator's to say

3. **"Work Type", "Home Type", "Contact Type", "Title Text" head telephone numbers.** `packages/found/jurisdictions/src/heading-lines.ts`, `inLine`, `isOfNext`. A page "Permit No. Address Work Type Status / 2401234 100 Main St Reroof Issued" loses 2401234 from the kept text, though no column there is a telephone's. (With a letter, "B2401234", or as "24-01234", it stays, and so does a thing's key.) "Name Work Order No." and "Name Home Loan No." take the order's and the loan's number too. The table lets "work" count beside an address and excludes only what stands right before a name or an address, so the code does what it says; the case of a side word that begins another heading falls between its rows. Sure (run). Rare: every word of the line must be in the list, so "Issued", "Description" or "Valuation" ends it. Mend, if wanted, in doubt keeping as the table's rule for the kept use says: `isOfNext` also where the next is `fact` and close. Cost: "Name Home City" and "Name Office District" then head nothing, as on main.

## Not worse than main, or the table's stated cost

4. A list after another thing's word goes by it only over ", " and a small word of two or three letters. "Permits Nos. 1354672 & 1354671" loses both and "Permits 1354695 1354696" the second, under a contacts heading. "Permit Nos." is read, "Permits Nos." isn't. Run. Rare; no mend needed to land.
5. A figure with words that no list has, "Fund 7001002", "Requisition 5550199", "PO 5550198", "Budget 4500000", still goes within 12 lines under "Name Phone" or a lone "Contact". The table's rule ("seven or more"). Run.
6. A line that is just "Member" (also "File", "Page") above a number alone on its line keeps that number and all others with its digits. As on main. Run.
7. A web page's cell over two rows between a number and "Cell phone" hides the word (main finds it, since it doesn't see such a cell). By the contract, a cell over several rows is of each of them. Run.

## Findings 1 to 3 of read951c

- 1 mended: "Subtotal", "Grand total", "Benefits", "Permit no." under a telephone's line are left; a figure over blank cells alone is still found. Its opposite is item 2 above.
- 2 mended for pages, slides, Word cells and web rows ("Permit", "Account", "Case No.", "Case File", "Parcel", lists with commas); not for a proposed table (item 1).
- 3 mended: "Oakland Mobile Crisis Team", "IT Phone System", "New City Phone Contract", "Comcast Business Phone", "Program Name Home Loans", "Vendor Name Office Supplies" head nothing. "Name Phone Email", "Phone Number", "Name and Phone", "Name Phone Term of Office" do (4 to 6).

## Looked at and right

- Finding 7: "5550142/5550143", " - ", "/43", "x12", "5550142H", " ext 4" are all told.
- The rows of a text read as they are asked for (`rowsIn`): the elements come in order, none is skipped, two delimiters in one text both work; nothing lost against main in 4,000 random texts.
- Time: 100,000 lines under a heading 4.7 s; 25,000 numbers on one line 1.1 s; 100,000 headings, dots, blanks or words under 0.2 s. No runaway.
