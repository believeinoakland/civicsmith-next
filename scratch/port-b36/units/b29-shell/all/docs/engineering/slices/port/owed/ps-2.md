# ps-2: the federal limit on campaign finance data is told in every team

## Met

- `found/jurisdictions`, the flaw `nmvd3eyt2` on `publicRegisters`: the package holds the federal limit itself (`src/profiles/every-place.ts`), and `publicRegisters` tells it of every view, first among the limits, whatever the team's profiles say. The profile of Oakland and Alameda County states it no more; a profile that states it by its key, `federal_campaign_finance`, adds to it, and its wording is told whole. `federalLimitBasis`, a new item, says where and on what day the law was read. A view holds each profile's statement of a limit as it stands, and `publicRegisters` tells those of one limit together. This takes the place of the tradeoff in (1) of harvest map §6 item 796.

## Must act

- `found/jurisdictions` `RegisterUseLimit` -> none: no other package uses it.
