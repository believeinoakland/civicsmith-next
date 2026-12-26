Telephone numbers and street addresses are now taken out of a text in one place, `found/jurisdictions`, and a cell from which one was taken holds no value in any calculation. This is the first of two units that mend the flaw `ntrh36ef9` on `declareTable` of `substrate/datasets` (harvest map §6 items 531 and 533). `claude/lo-2`, the second, uses what this one gives and closes that notice; this pull request changes nothing in `substrate/datasets`, so the flaw stands on `main` until then.

## What it does

- **`found/jurisdictions`** has the two marks, `PHONE_LEFT_OUT` and `ADDRESS_LEFT_OUT`; `contactCutter`, which puts them in place of what `contactFinder` finds; and `hasLeftOut`, which says whether a text has one.
- **`contactFinder`** no longer takes a parcel's number for a telephone number: `024-0481-012`, `024-0481-12` and `024-0481-012-00`, as the assessor of Alameda County writes them, stay as they are. Whole numbers joined by a dash or a point ("555-0100-555-0101") are each found.
- **`found/register-files`** takes the marks and the cutting from there, and keeps no copy of its own.
- **`found/calc`**: a cell with a mark is set aside as `cell_mistyped` wherever a recipe would read or match it (cells, periods, the axes of a sum, a join's key), and a pair of a crosswalk with one pairs nothing. `sameCell` answers `false` for one, even where both cells are written alike.
- **`tool/case-checker`**: the specification says so for both versions of the grammar and for a workbook.
- **`fleet/ai-tester`**: its image copies `found/jurisdictions`, which `found/calc` now needs.
- **`slice/review-copies`**: the comment of `compose` and the titles of `vkn739` say what item 756 rules, and one test has telephone numbers that can be such.

## How it was checked

- `pnpm check` of the six packages passed once, after the last change of code (114 tasks). `main` was merged in after that without a conflict and changes none of the six, so nothing was run again. `ci` runs the rest, the other users of `contactFinder` among them.
- A blind checker read the branch against its contracts. All it found is mended, but for the range of numbers named under the decisions. The mends (349c446ab) came after it; the worker that landed the branch read them and found nothing.
- `canon package-keys --check` after the merge: every list is right. `canon merged --dry-run`: the merge raises no contract notice.

## Contract changes, and who must act

Nobody must act on any of them.

- `found/jurisdictions`: additions, and the comment of `contactFinder`, which says which digits are no telephone number.
- `found/calc`: the comments of `cell_mistyped` and of `sameCell`, whose answer for a marked cell changed. `tool/case-checker` is in step here. `substrate/analysis` lists such a cell as differing until `lo-2` refuses a binding whose range takes one in.
- `found/register-files`: the two marks come from beneath, with the same words.
- `slice/review-copies`: the comment of `compose` in `DraftComposer`.

## Technical decisions, for harvest map §6

**What is left out of a text is marked in one place, and a marked cell is no value** (26 December 2026, decided by the sessions that built it and their coordinator, under Bob's delegation; readings, and none of it Bob's words). (1) `found/jurisdictions` holds the marks and the cutting, since it holds the finding. *Tradeoff:* `found/calc` brings it into whatever bundles it, 318 KB minified for 78 before. (2) A marked cell is treated as an empty one is, but set aside as `cell_mistyped`, an old code, so that no version of the grammar is added. (3) Two marked cells never agree, though written alike, since what was left out of them can't be compared. (4) Seven digits written 3-4 that a dash or a point joins to more digits are no telephone number, unless all that is joined is whole numbers, each group of three beginning with 2 to 9. *Tradeoff:* parcels, which stand in most records a team reads, are kept; but a range with no area code, "555-0100-0107", and a figure straight after a number's full stop, "555-0100.12", now stay as written, where `main` marked the seven digits. (5) Digits that could be a telephone number are still marked, whatever they are: a case number `415-2231234`, a parcel `225-0110-245-0000`, or one parted by blanks as `555 0100 123`. *Tradeoff:* such a cell loses its value, rather than a person's number being kept.

The addition to the canon's entry `w57fr8` is folded by the discussion session once `lo-2` is on `main`.

## Left open

- `slice/registers` and `slice/case-judging` still write the marks out by themselves, in the same words. They take them from `found/jurisdictions` when each is next written (`docs/engineering/slices/port/owed/lo-1.md`).

No question was raised for Bob.

## Known faults

None in what this branch adds. The flaw `ntrh36ef9`, which was on `main` before, is `lo-2`'s.

## Notices

Met by this pull request, to be closed once it merges: `nzp6r9we3` on `slice/review-copies`. Its code already covers as item 756 rules; what was left was the comment and the titles.

Landed past (item 533). `canon notices --below` names these, and all ask what a published case covers of homes, telephone numbers and pictures, which this branch doesn't touch:

- `tool/case-checker`: `nc4b9vc1x`, `nht6agymd`, which another job holds. This branch changes only what the specification says of calculations and workbooks.
- Packages that the branch only uses and doesn't change: `slice/case-document` (`n2c034cax`), `slice/case-facts` (`nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`), `slice/case-judging` (`n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
