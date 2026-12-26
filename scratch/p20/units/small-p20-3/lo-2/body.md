A table that a member declares from a file, and a workbook that a member adds, no longer take telephone numbers and street addresses into the team's data. In the place of each stands a mark that says what was left out. The second of two units (the first is #830); it closes the flaw notice `ntrh36ef9` on `declareTable` of `substrate/datasets`.

**It doesn't merge yet:** see "Known faults", `nsfdy7sjw`.

## What it does

- **`substrate/datasets`**: which cells are kept, replaced whole or searched is judged in one place, `src/leaving.ts`, before the table's canonical bytes and its key are made. Under a heading that names a street address, and in a column of text under one that names a telephone number, the whole cell goes. A cell that reads as its column's type (number, day, yes-or-no) is kept under any other heading. Every other cell is searched. A member may say of a column that none of its numbers and addresses is a person's (`Column.contacts: "not_personal"`), and they are then kept. `Table.leftOut` tells how many cells of each column hold a mark, and whether streets could be looked for at all. A cell with a mark is a value to nothing that counts, matches or adds.
- **`substrate/analysis`**: the texts of a workbook's cells, and those quoted in its formulas and defined names, are cut as it is added, after lint. A range that takes in a marked cell can't be bound. A recompute reads the file's own values again and compares them uncut; only the texts it lists as differing are cut.
- **`edge/words`, `ui/subjects`**: the choice at each column as a table is read in, and what the table's page tells of what was left out.

## How it was checked

- `pnpm check` of `substrate/datasets`, `substrate/analysis` and `ui/subjects` passed on d906aec82. `main` was then merged in without a conflict; of the packages changed here it changes `edge/words` alone, whose check passed after the merge. `ci` runs the rest, `ui/find`, `app/plane` and the slices that use a table among them.
- A blind checker read the unit against its contracts. All it found is mended, but for `nsfdy7sjw` below.
- `canon package-keys --check --since origin/main` after the merge: the four lists are right. `canon merged --dry-run`: the merge would raise no contract notice.

## Contract changes, and who must act

Nobody must act on any of them.

- `substrate/datasets`: `TableLeftOut` is new; `Column` has `contacts`, and `Table` has `leftOut`; the comments of `TableKey`, `CellWhy`, `declareTable` and `TableTaking` say more. `substrate/analysis` and `ui/subjects` are in step here. `ui/find` and `slice/question-reading` need nothing: a mark reads as any text.
- `substrate/analysis`, comments alone: `addWorkbook`, `RangeRefused`, `Recompute`. `edge/words` has the words here.

## Technical decisions, for harvest map §6

**A declared table and a member's workbook hold no telephone number and no street address, unless a member says of a column that they are nobody's own** (26 December 2026, decided by the sessions that built it and their coordinator, under Bob's delegation; readings, and none of it Bob's words). (1) They are left out before the table's key is made, so that whoever holds its rows has the same key. *Tradeoff:* a table read in again after a profile's words change may have another key. (2) A column of numbers keeps its numbers, but not under a heading that names an address, since a house number is one. (3) A member's word on a column goes with its name, not its place. *Reading:* `vkn739` speaks of a person's, and only a member can know whose a number is. (4) `TableLeftOut` counts the cells that hold a mark. *Tradeoff:* a mark that already stood in the file is counted too. (5) A recompute goes by the file's own values, so nothing left out makes a workbook seem to differ or agree. *Tradeoff:* the file is parsed once more, and two texts listed as differing may read alike. (6) The names of a workbook's sheets are held as written, since bindings go by them. (7) A column of the role `standing` goes to `substrate/money` as held, mark included: an empty one would say that the source says nothing.

The addition to the canon's entry `w57fr8` stands in `docs/engineering/slices/port/owed/lo-2.md`; the discussion session folds it once this is on `main`.

## Left open

- A telephone number or street that a formula puts together from pieces ("12 Oak" and " Street") isn't found in the formula. What the formula gives is a cell's text, and is cut. The contract promises this of each quoted text.
- A table declared before `left_out` was held tells `null` until it is read in again.

No question was raised for Bob.

## Known faults

- **`nsfdy7sjw`** (`headingReads` of `found/register-files`, with the words of `found/jurisdictions`): a heading that counts addresses ("Number of addresses", "Addresses inspected") is taken for a column of them. With this branch, a count of 412 under one becomes "[street address left out]", which is untrue and loses the number, unless the member says that the column's addresses are nobody's own. On `main` no declared table meets it, so this branch would bring it to members. The mend belongs in those two packages, which this branch doesn't change. This pull request waits for it.

## Notices

Closed by this pull request once it merges: `ntrh36ef9`, and no other.

It waits for `nsfdy7sjw`, above. The others that `canon notices --below` names are all on packages that this branch only uses, and none asks anything of what it changes. Each stays with its own job (item 533):

- What a published case or docket carries, or how a court order is told in it: `tool/case-checker` `nht6agymd`; `slice/case-facts` `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging` `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/publication` `nh4r66rgp`, `nn0bvdwv0`; `slice/network` `nhznt452y`.
- `slice/docket`, being written anew: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`.
- `slice/filings`, whose code isn't written yet: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- `slice/registers`, being written anew; it has its own reading of a file, which this branch doesn't touch: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`.
- Findings, questions, determinations and cases in preparation, none of which reads a table's cells here: `slice/content` `n344h1a9j`; `slice/contradiction` `njjmwtr9r`, `nwkk2zgnv`; `slice/determinations` `np71q4whx`; `slice/inquiry` `nt8wx8g3m`; `slice/question-keeping` `nhz76abt1`; `slice/case-preparation` `n6h98r47s`, `n1psj4xka`.
- An administrator's powers: `slice/public-read` `nkj0kn8ec`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
