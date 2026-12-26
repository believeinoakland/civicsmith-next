A telephone number with something joined to it by a dash or a point ("555-0100.12", "555-0100-0107") is found again, and parcels' numbers still stay. The name of a sheet, and a column's heading, are held without a telephone number or a street address. It closes the flaw notices `n7qrn5h6z`, on `contactFinder` of `found/jurisdictions`, and `n8a1e7ft1`, on `TableSource` of `substrate/datasets`.

## What it does

- **`found/jurisdictions`**: digits that a dash or a point joins are judged as one run. Where all of it is whole numbers, each is found; a parcel's number (3-4-3, 3-4-2 or 3-4-3-2 digits, parted by one sign throughout) is none; any other run that holds a telephone number is found whole. A number that a blank parts from the run's last digits is found too: "555-0100-510 555-0101" gives both.
- **`substrate/datasets`**: the name of a table's sheet is held cut, with the sheet's place in the workbook, by which it is found again in the captured file. A heading is searched as a cell of text is, unless the member says that its column's numbers and addresses are none of a person's; where two are left alike, each has its place after it. The file's own heading row is still recognised.
- **`substrate/analysis`**: the names of sheets, defined names and names of tables are cut wherever they stand: cells, formulas, lint, bindings, recomputes and proposals.
- **`tools/template`**: its consumer sets apart what a litigation hold stops and tries it again a day later. Before, its wake stayed in the past while a hold stood, so its alarm fired without end, and nothing after it was read. No package on `main` had copied that.

## How it was checked

- `pnpm check` of `found/jurisdictions`, `substrate/datasets`, `substrate/analysis` and `tools/template` passed on the branch before `main` was merged in. The merge had no conflict and changed none of the four, so nothing was run again; `ci` runs the rest.
- A blind checker read the unit against its contracts. All it found in these packages is mended; what it found in `slice/renditions` has a notice (below).
- Existing cases changed: "12-555-0100", "225-0110-045-0000" and "024-0481-555-0100" stood among what isn't found, and are found now.
- After the merge, `canon package-keys --check --since origin/main`: the lists are right. `canon merged --dry-run`: the merge would raise no contract notice.

## Contract changes, and who must act

Comments alone; no signature and no code word changes. Nobody must act on any:

- `found/jurisdictions` `contactFinder`: more is found.
- `substrate/datasets` `SourceExtent`, `bindingResolver`, `Column`, `declareTable`: a sheet is told under what is left of its name, and a heading with the mark. A table is declared by the file's own headings as before, so `ui/find` and `ui/subjects` need nothing.
- `substrate/analysis` `addWorkbook`, `bindWorkbookInput`, `proposeToAnalysis`: sheets, and a proposed table's headings, are told under what is left of them.

## Technical decisions, for harvest map §6

**A telephone number is found with what is joined to it, and neither a sheet's name nor a heading holds one** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). For `vkn739`; it ends what item 833 left unsettled. (1) Joined digits are judged as one run, and only a parcel's exact shape is let go. *Tradeoff:* some file numbers ("024-0481-0107") and long identifiers are marked. (2) Ten digits after a point are a decimal's fraction only with nothing joined after them. *Tradeoff:* a rare decimal of eleven digits in a cell of text is marked. (3) *Reading* of `vkn739`, "not into rows, extracted fields": a heading is searched as a cell is, and a member's word on the column keeps it. *Tradeoff:* a recipe names such a column by its marked heading. (4) A sheet whose name was cut is found by its place. *Tradeoff:* its table's passage is the whole document, a less exact place, and the workbook is read whole, within a workbook's bounds. (5) Where the names of several sheets are left alike, a proposed table is taken up with the name edited as the file has it. (6) A defined name or a table's name that is cut is held as `left_out_N`, the same wherever it stands. (7) What a hold stops is tried again a day later, since nobody tells the consumer that the hold has ended. *Tradeoff:* the words may stay up to a day longer than the hold.

## Left open

- The addition to the canon's entry `w57fr8` stands in `docs/engineering/slices/port/owed/ph-1.md`, to be folded once this is on `main`.
- No question was raised for Bob: what happens to a heading that holds a person's number is settled by `vkn739`, which lets none be taken from a source into Civicsmith's own data.

## Known faults

None in what this branch changes.

## Notices

Closed by this pull request once it merges: `n7qrn5h6z` and `n8a1e7ft1`, and no other.

Open, and landed past (item 533), since this branch touches neither; each asks for a new field in a contract:

- `n6pntc9rk`, on `EvaluationSettings` of `substrate/analysis`: a calculation doesn't give the readings of its identifiers. This branch changes nothing of evaluation.
- `nn4vka7ja`, on `InputDocuments` of `substrate/analysis`: `whole: false` doesn't say why. This branch changes nothing of what documents an input rests on.

On a package that this branch doesn't change, and staying with its own job: `nt5r6xn71`, on `printedDetails` of `slice/renditions`. It drops a number written with points where something is joined before it ("2.510.555.0100"). On `main` the finder doesn't find that number at all, so it is left uncovered there too; the branch makes nothing worse, and once this has merged the mend is one line in `slice/renditions`. It must be mended before anything is installed (item 531).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
