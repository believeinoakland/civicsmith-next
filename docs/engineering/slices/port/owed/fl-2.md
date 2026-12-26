# fl-2: a meeting moved or canceled is no absence among a body's expected meetings

It closes the notices `nzsv4mkrt` (`substrate/calendar`) and `nk2g307e8` (`substrate/time`).

## Must act

- `substrate/calendar` `ExpectedMeetings` -> none: `slice/watches`, its one user once the family of `slice/following` has landed, takes the days expected from it alone, and the meetings and how they stand from `substrate/time`.
- `substrate/time` `TeamEvent`, `teamTime`, `eventPutOffFrom` -> `slice/watches`: where it sets `putOffFrom` beside the days that `expectedMeetings` answers, pass the zones of those instances as `zones`; else a meeting moved between two days of such a zone that are one day in the team's zone stays among those expected.
