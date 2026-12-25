# Findings on claude/tc-restore (b5b899f37)

V1 | defect | packages/app/plane/src/door.ts:58 (PUTTING_BACK), with packages/slice/restore/contract.ts:445
`writeSourcePage` can't be called in the composed Civicsmith. `restorationUnderway` is true at `written` and `rebuilt`, the only step at which `writeSourcePage` is taken; meanwhile door.ts answers `being_put_back` to every call that isn't in its list PUTTING_BACK, which names `writePage` and the rest of restore's ops but neither `writeSourcePage` nor `checkSourcePage`. So no page of the parts is ever kept, `completeRestoration` answers `copy_incomplete` for ever, the rows are written already, the copy takes no other restoration, and the new Civicsmith answers everybody `being_put_back` for good. (Given again after the check, `checkSourcePage` is turned away too, against "one given again is answered alike".) No earlier unit has it: origin/main's door.ts lacks both.
Breaks: slice/restore contract `writeSourcePage`, `completeRestoration`; app/plane contract line 158 ("but the calls of the package that puts it back"); j3d8gp, v0y95w.

V2 | gap | packages/slice/restore/src/fit.ts:53 (lackOf)
A complete copy stating a table of class `leaves_locked` that this Civicsmith doesn't keep (copy of a later release) is told `kept_closed`: closed until the members who may see it open their parts. Nobody gets it: probed with such a table, `readCopy` has no misfit and `kept_closed`, the copy is put back, the member's part opens with `unread: 1`, and the part then counts as open and its pages are let go, so the row is lost for good even after an update. The operator learns before beginning nothing but the opposite; only a remark `table_unexpected` stands in the verdict. A table with rows in the open unknown here stops the copy (`table_unknown`), and `Misfit` says a later release's copy waits for this one to be updated.
Breaks: contract `NotCarried` (`kept_closed`) and `Misfit`; j3d8gp ("each member can open there, later too, what they may see").

Probed and found good: 30 ways of listing the parts wrong give verifyExport's findings; altered, malformed, out of order, other part; refused then another copy; begun again while written; copy of a copy put back, twice, then a reduced one; the asking reads `elsewhere` and stops no new one; parts kept after a further export is completed; reduced copies as before; unknown fingerprint says signer_unknown.

From the account: nothing further. It names V1 itself and leaves it to a later unit; it stays a fault, since a promise of the contract fails until door.ts lists both ops.
