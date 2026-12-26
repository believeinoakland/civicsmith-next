# fl-2: a meeting moved or canceled is no absence among a body's expected meetings

It closes the notice `nzsv4mkrt` (`substrate/calendar`).

## Must act

- `substrate/calendar` `ExpectedMeetings` -> none: `slice/watches`, its one user once the family of `slice/following` has landed, takes the days expected from it alone, and the meetings and how they stand from `substrate/time`.

## Owed by others

- `substrate/time`, `TeamEvent` and `eventPutOffFrom` (flaw notice `nk2g307e8`): an old day is left out where it is one local day with the new one in the team's zone, though not in the zone of the recurrence that expects it. A meeting moved so reads as an absence still, where a body's recurrence is in another zone than the team's. Once a reader can name its zones there, `expectedMeetings` passes those of the recurrences.
