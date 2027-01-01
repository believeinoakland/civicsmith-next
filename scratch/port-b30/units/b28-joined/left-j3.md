# Builder J3: organisations, people, office-acts, datasets (the writing), plans, understanding
BUILT, head f70a2dd85b, branch claude/sm-b28-keepers, pushed. It lacks what came after eeb76e6ba3 on claude/sm-b28-joined (time src only, and calendar).
## Found beside it, not mended (not in the prompt)
- slice/plan-replies src/sight.ts:159: `optionSeen` of plans is asked with no time, so an option proposed from a reply whose date counts from a hidden event is told once that is joined to an open one. Mend: `optionSeen` takes the proposal's time, and asks `Eyes.knew` of each event of `dates`; some 4 lines. Weight 4.
- time's `eventsOutside` (organisations, people, office-acts resting.ts): of a joined event it judges the one that stands, so whoever limits a document may be told that something reads otherwise to others who aren't told of it at all. Told to nobody but who limits it. Read from its use, not followed into time. Weight 2.
- A line recorded in the very millisecond of a joining by somebody who knew the event by no id of their own would be hidden from them (calendar dates a placing a millisecond later for that). Not followed here, since the two are separate calls.
- obligations (rests.ts, displaced.ts, lines.ts) and analysis (stated.ts, limits.ts) judge a line's events themselves; `LineSeenBy.at` is there for them (J2). Port's: determinations above.ts:127.
## For J2
`isReadSeen` of datasets (datasets.ts) asks `restsSeen` alone now. `restSeen` is untouched; the new case of datasets passes with its `knownBy(.., at)` by reading.
## Who must act (the landing's page under owed/)
- slice/understanding: whoever starts it gives `knewEvent`; app/plane and the test worlds do so here. Nobody else must act.
- substrate/organisation-forms: `LineSeenBy.at` is added; nobody must act.
## To run, once, by the last reader
substrate/organisations, substrate/people, substrate/office-acts, substrate/datasets, slice/plans, slice/understanding. slice/project-journal, slice/projects, slice/aspirations changed in their test worlds alone; app/plane in one line of compose.ts.
