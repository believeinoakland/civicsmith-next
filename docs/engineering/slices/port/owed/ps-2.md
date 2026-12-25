# ps-2: the federal limit on campaign finance data is told in every team

## Met

- `found/jurisdictions`, the flaw `nmvd3eyt2` on `publicRegisters`: the package holds the federal limit itself (`src/profiles/every-place.ts`), and `publicRegisters` tells it of every view, first among the limits, whatever the team's profiles say. The profile of Oakland and Alameda County states it no more; a profile that states it by its key, `federal_campaign_finance`, adds to it, and its wording is told whole. `federalLimitBasis`, a new item, says where and on what day the law was read. A view holds each profile's statement of a limit as it stands, and `publicRegisters` tells those of one limit together. This takes the place of the tradeoff in (1) of harvest map §6 item 796.

## Must act

- `found/jurisdictions` `publicRegisters` -> `app/plane`: words alone, the code is right. The comment on `listed` in `src/compose.ts` says that a team brings in registers "under the limits its profiles state", and the case "a register that a member names at the federal commission's site is under the limit the team's profiles state" of `test/workers/program.cases.ts` says the same. The federal limit is told whatever the profiles state, so both say so instead, there or wherever the landing of the registers family moves them.
- `found/jurisdictions` `RegisterUseLimit` -> none: no other package uses it.
