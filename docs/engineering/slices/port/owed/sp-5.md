# sp-5: the federal limit on the use of campaign finance reports, in the profiles

## Met

- `found/jurisdictions`, "A section of public registers in the profiles", in part: the limits on use, the words that registers' files are named with, and the function that reads both (`publicRegisters`). A register that a member names at `fec.gov`, or at a host under it, now carries the notice of `p454x5`, since `app/plane` answers the limits from the team's profiles; so does one kept anywhere else with the headings that the Commission's site gives its files of contributions (read in the Commission's own program, `fecgov/openFEC`). Profiles that state one limit differently are both told, so a second profile never takes the notice away. The profile of Oakland and Alameda County states the limit, since the federal law's facts stand there; the test place states none.

## Owed by others

- `app/plane`, in the landing of the registers family: `listed` of `startRegisterList` is `(view) => ({ registers: [], ...publicRegisters(view) })`, limits and words both; on `main` it stands in `startRegisters`, with the limits alone, and goes from there (`w9-registers-contracts.md`). `RegisterFileWord` fits `RegisterWord` of `slice/register-list`, and `RegisterUseLimit` fits its `ListedLimit`, as they stand. The case "a register that a member names at the federal commission's site…" of `test/workers/program.cases.ts` stays, and asks the op that then names a register.
- `slice/register-list`, in the landing: the words are in small letters. Besides those its page lists, "partial" and "amended" are given; "provisional" is `preliminary` and "revised" is `amended`.

## Owes

- `found/jurisdictions`, data: the registers themselves, as `registers` beside `limits` and `words` of `public_registers` (a third row of `registerLists` in `src/registers.ts`, with its own faults): the rest of the row in `OWED.md`.
- `found/jurisdictions`, data: the bulk files that the Commission gives out have their headings in a file apart. Those headings are in the limit since 26 December ([`fl22-t`](fl22-t.md)), so a copy kept anywhere that has them, or whose headings the member gives, carries the notice. Of a copy at another address read without them the limit is told only where the member who names it states it: to know it by its rows needs a new item of `RegisterUseLimit`, and `slice/register-list` to go by it. It stands in the same row of `OWED.md`.

## Must act

- `found/jurisdictions` * -> none: additions alone; `ConflictCode` has one code more, which nobody reads by name.
