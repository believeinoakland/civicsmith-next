# ps-2: the federal limit on campaign finance data is told in every team

## Met

- `found/jurisdictions`, the flaw `nmvd3eyt2` on `publicRegisters`: the package holds the federal limit itself (`src/profiles/every-place.ts`), and `publicRegisters` tells it of every view, first among the limits, whatever the team's profiles say. The profile of Oakland and Alameda County states it no more; a profile that states it by its key, `federal_campaign_finance`, adds to it. This takes the place of the tradeoff in (1) of harvest map §6 item 796.

## Must act

- `found/jurisdictions` `publicRegisters`, `RegisterUseLimit` -> none: `app/plane` passes the limits on as they are answered.
