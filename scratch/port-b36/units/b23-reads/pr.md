# The relations of several events, and the progressions declared, can be read

Two looks for pages that come in a unit of their own (njtpakgw0, parts 2 and 3). No page changes here, no table, no stored row, no new code of refusal.

- **`relationsOfEvents` of `substrate/time`** (`relations_of_events`): of one to 500 events, every standing relation at either end, each once, in the order recorded, with the whole attestation it rests on, who recorded it and when. Until now only a walk or a search found one, and neither shows all of that.
- **`progressions` of `substrate/calendar`**: the progressions declared, by key, a page of at most 200, each as its latest version has it (key, name, the kinds it follows, version), all or those for one entity kind. Until now a progression that nothing was followed through yet was found by a search alone.

## Decided

- **A relation stands by its own row alone** (`withdrawn_at`), and its moment is that row's `made_at`, so an act that later parts joined events and clears the withdrawal needs nothing changed here.
- **A relation is told only where the call sees both events and what the relation rests on.** An event that is unknown or hidden is passed over and nothing is said of it, so a hidden one reads like one that isn't there. The cost: a caller who mistyped an id isn't told so. What went of a relation with a letter is told where it already was, by `Event.removed`.
- **An absorbed event's id reads the event that it was merged into,** as `readEvent` does.
- **The attestation's `governs` is `false`:** it is of no event's day.
- **No event, or more than 500, is refused as malformed.** The answer itself isn't paged: a limit on the events bounds what a page asks for, and a page that left out a link without saying so would be worse than a long answer.
- **A progression that names no kind is listed under every kind,** since `placeInStage` lets an entity of any kind be followed through it. To leave it out would hide one that can be used.
- **What is no entity kind is refused as malformed,** as `declareProgression` refuses it, and isn't answered with an empty page.
- **A position is any text of a key's shape,** so that no position tells whether a progression has that key. Of a basis nothing is told, not even that it is withheld; `readProgression` tells that.
- **Both are for members alone.** The assistant finds relations and progressions by a search, and each look more is told to it at every call. So `app/plane` has nothing to name.

## Checked

The types of everything that depends on the two packages, and the two new test files (`event-links`, `progressions-named`): both ends, a hidden end, a hidden letter, one withdrawn, one absorbed; all and one kind, the latest version, positions. The packages' whole suites are the reader's to run.

Canon texts needed: none. Notices met: none. njtpakgw0 stays open until `ui/subjects` draws the two.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekyGjxgZcNDsUfBhyc
