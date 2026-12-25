# `fd-time`: a window of an entity's events reads the events that may lie in it

1. **Met:**
   - `substrate/time`, "its next change: the flaw raised on `eventsConcerning`": the notice `n49dy1pnm`. `event_when` holds the first and the last day that any of an event's attestations covers, and `eventsConcerning`, `eventsFor`, `statementsOf` and `timeline` place only the events that may lie in the days asked for some call.
2. **Owes:**
   - `substrate/time`: the flaw notice on `eventsFor` for a when before the year 0 or after 9999, whose position is refused and whose place in the order is wrong. It is for the package's next change to `sortKey`.

## Must act

- `substrate/time` * -> none: no contract changes.
