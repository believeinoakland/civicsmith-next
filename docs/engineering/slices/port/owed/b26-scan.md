# The days that other sights read, in the daily scan: who must act

Mends the flaw notice `n370tc324` (`overdueRaised` of `substrate/calendar`).

## Must act

- `substrate/calendar` `overdueRaised` -> none: its shape stays as it was. A member is now told of an overdue stage by the day that they read of the event, and what was raised ends where the stage is timed from an item placed before it; no package reads the feed yet.
