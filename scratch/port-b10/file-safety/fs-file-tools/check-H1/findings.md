# H1 (blind)

H1-1 defect. packages/intake/file-safety/src/scan.ts:318-327 with src/addresses.ts:94-102.
A lookup of a document's addresses that outlasts its 8 s wait goes on, with the tools read once at its start. If a reputation tool is turned on then, `lookUpAgain` sets look_due = now. The next firing takes the row, sets look_due = now + 20 min, and `within("addresses N")` joins the OLD lookup, not a new one. As that ends, `look_due > now` is true (the joining run moved it), so it writes now + a WEEK. The new tool is never asked of these addresses for a week; the file reads `address_waiting`, so high, all that time. The guard only holds where nothing has taken the row up meanwhile.
Source: `lookUpAgain` (every address looked up again, with that tool too, from the next firing); canon ggtd9f.

H1-2 gap. packages/intake/file-tools/src/lists.ts:28.
`list_due` is set a full 6 h on before the list is fetched, and success writes nothing. A run stopped mid-fetch, or a fetch that throws after its wait, leaves the row as a completed one: no list for 6 h, and for a tool just turned on every address is not scanned (`list-absent`) meanwhile. `file-forward` does it right (5 min, then sent_to last). (On main before; moved.)
Source: startFileTools ("writes what completes a piece of work last"); canon p5p0rd, 18rb1g.

H1-3 gap. packages/intake/file-tools/src/tools.ts:483 (and 517).
Where the catalog can't be had, `not_ready` is answered at once, without asking again what may have changed in that wait. A tool removed or switched off, a budget spent, a document limited or expunged meanwhile is answered `not_ready`, though the other `not_ready` (489) comes after `isOff`. So a weekly scan notes "not scanned" by a tool the team no longer has, and a deeper check ends `incomplete` with a note rather than passing it over as `no_longer_on` or `limited_since`. Nothing leaves the team by it.
Source: `NotSent`, `OutsideTools`, and "When a tool was sent nothing" of intake/file-safety's contract.
