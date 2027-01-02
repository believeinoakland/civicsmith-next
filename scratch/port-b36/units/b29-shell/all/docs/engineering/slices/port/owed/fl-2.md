# fl-2: a meeting moved or canceled is no absence among a body's expected meetings

It closes the notices `nzsv4mkrt` (`substrate/calendar`) and `nk2g307e8` (`substrate/time`).

## Must act

- `substrate/calendar` `ExpectedMeetings` -> none: `slice/watches`, its one user, takes the days expected from it alone, and the meetings and how they stand from `substrate/time`.
- `substrate/time` `TeamEvent`, `teamTime`, `eventPutOffFrom` -> none: `slice/watches`, which sets `putOffFrom` beside the days that `expectedMeetings` answers, passes the zones of those instances as `zones`, in the same pull request.
