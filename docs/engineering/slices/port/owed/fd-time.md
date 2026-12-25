# `fd-time`: a window of an entity's events reads the events that may lie in it

1. **Met:**
   - `substrate/time`, "its next change: the flaw raised on `eventsConcerning`": the notice `n49dy1pnm`. `event_when` holds the first and the last day that any of an event's attestations covers, and `eventsConcerning`, `eventsFor`, `statementsOf` and `timeline` place only the events that may lie in the days asked for some call.
   - `substrate/time`, the flaw raised on `eventsFor`: the notice `ntb2da31w`. An event before the year 0 or after 9999 stands in the order of the whens, and a page that ends on it is taken up from its `next`.
2. **Owes:** nothing.

## Must act

- `substrate/time` * -> none: no contract changes.
