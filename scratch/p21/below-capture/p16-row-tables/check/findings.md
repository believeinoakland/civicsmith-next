Probe: check/probe.ts (run on e5759e39a; counts quoted below).

V1 defect. packages/found/row-changes/src/open.ts:143-147 (isOneTable), promised at contract.ts:122-125.
Where the headings of the two read tables differ and neither stands on the other page, the loop breaks before the titles are looked at, and place alone "shows" the table is the same. So a table whose headings AND title/caption are both others is told as the same list, even where its title is, on the other page, that of another table.
- Only table replaced: `<h2>Permits</h2>` (id,name; ids 1-3) -> `<h2>Staff</h2>` (id,person; ids 1-5): added 2, changed 3. Expected undetermined 8.
- Two tables: Permits(id,name) 5 rows, Staff(id,person) 3 rows -> Staff(id,person,phone) 6 rows, Permits(id,name,fee) 5 rows: added 1, changed 5, though the titles on both pages say that Permits was read before and Staff now.
- Permits(5), Staff(3) -> Staff with a new column (3), News(3): removed 2, changed 3; Staff stood second, and its title says so.
Breaks: 8ghvb1; the task (where it can't be shown to be the one read before, undetermined); the notice nj52xy9r5.

V2 gap. src/open.ts:146 (`return false` before the title is asked) and :147-149 (counts of all tables must be equal).
A real change of headings on the same table is hidden although its title and its place say it is the same:
- Open(id,name) 5 rows + Closed(id,name) 3 rows -> Open(id,title) + Closed(id,name), titles and places unchanged: undetermined 10, expected changed 5.
- Open(id,name) alone -> a small Notices table before it, and Open(id,title): undetermined 10, expected changed 5.
Breaks: the task ("A real change of headings on the same table must not be hidden by it").

V3 gap. src/open.ts:149. Several untitled tables with the same headings, as many as before: place alone shows the table. Two such tables (5 rows, 3 rows), the first taken away and a new one put after the second -> the second is compared with the first: removed 2, changed 3, though the table read now stands unchanged as the second on the earlier page. The contract states this rule (contract.ts:123-124), so the promise itself claims more than place can show. Breaks: 8ghvb1.
