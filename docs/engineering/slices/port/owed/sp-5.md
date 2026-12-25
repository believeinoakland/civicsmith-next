# sp-5: the federal limit on the use of campaign finance reports, in the profiles

## Met

- `found/jurisdictions`, "A section of public registers in the profiles", in part: the limits on use, the words that registers' files are named with, and the function that reads both (`publicRegisters`). A register that a member names at `fec.gov`, or at a host under it, now carries the notice of `p454x5`, since `app/plane` answers the limits from the team's profiles. The profile of Oakland and Alameda County states the limit, since the federal law's facts stand there; the test place states none.

## Owed by others

- `app/plane`, in the landing of the registers family: `listed` of `startRegisterList` is `(view) => ({ registers: [], ...publicRegisters(view) })`, limits and words both; on `main` it stands in `startRegisters`, with the limits alone, and goes from there (`w9-registers-contracts.md`). `RegisterFileWord` fits `RegisterWord` of `slice/register-list`, and `RegisterUseLimit` fits its `ListedLimit`, as they stand. The case "a register that a member names at the federal commission's site…" of `test/workers/program.cases.ts` stays, and asks the op that then names a register.
- `slice/register-list`, in the landing: the words are in small letters. Besides those its page lists, "partial" and "amended" are given; "provisional" is `preliminary` and "revised" is `amended`.

## Owes

- `found/jurisdictions`, data: the registers themselves, as `registers` beside `limits` and `words` of `public_registers` (a third row of `registerLists` in `src/registers.ts`, with its own faults): the rest of the row in `OWED.md`.
- `found/jurisdictions`, data: the headings that tell a federal campaign finance file kept at another address than the Commission's. No source that could be read, nor the canon, gives them: the Commission describes them on `www.fec.gov`, which is blocked here ("Only Bob can do"). Until then `headings` is empty, and of such a copy the limit is told only where the member who names it states it.

## Must act

- `found/jurisdictions` * -> none: additions alone; `ConflictCode` has one code more, which nobody reads by name.
