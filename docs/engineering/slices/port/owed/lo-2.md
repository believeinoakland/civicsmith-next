# `lo-2`: a declared table and a member's workbook hold no telephone number and no home address

The second of two units that mend `ntrh36ef9`, which this one closes; `lo-1` is the first. It closes `nsfdy7sjw` too: a heading that counts or measures addresses or telephone numbers names no column of them.

## For the canon

- `w57fr8`, after its last sentence: "A telephone number or street address that may be a person's is left out of a cell before the fingerprint is made, and the cell says so; nothing is counted, matched or added by what is left of it. A member who declares a table may say of a column that its numbers and addresses are none of a person's, and they are then kept."

- `56smyt` needs no word: a recompute compares a workbook's values as its file has them, and leaves a number or a street out only of the texts it lists as differing.

## Owed by others

- `slice/registers` (`src/cells.ts`; `claude/w9-registers-family` holds it): its own `headingReads(heading)` answers "address" or "phone" for a heading that counts them, as "Number of addresses" does. Remove it, with `PHONE`, `ADDRESS` and `NOT_STREET`, and have its callers ask `headingReads(view, heading)` of `found/register-files`, which answers `null` for such a heading by the words of the view's language. That package becomes a dependency (`package.json`, `tsconfig.json`).

## Must act

- `substrate/datasets` `Table`, `Column`, `declareTable`, `takeUpTable`, `TableKey` -> none: `substrate/analysis` and `ui/subjects` are brought into step here, and whoever else reads a table's cells reads a mark as any text.
- `substrate/datasets` `TableTaking`, `CellWhy` -> none: only their comments say more.
- `substrate/analysis` `RangeRefused`, `bindWorkbookInput`, `addWorkbook` -> none: `edge/words` has the words here.
- `substrate/analysis` `Recompute` -> none: two texts listed as differing may read alike, where only what was left out of them differs; `ui/subjects` shows both as they are.
- `found/jurisdictions` `languageWordKinds`, `LanguageWord` -> none: the kind `counting_heading_words` is new, and `found/register-files` alone reads it.
- `found/register-files` `headingReads` -> `slice/registers`: as under "Owed by others"; `substrate/datasets` needs nothing.
