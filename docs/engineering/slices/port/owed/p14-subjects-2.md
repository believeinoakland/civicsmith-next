# `p14-subjects-2`: Timeline, How this date was worked out, and Proceeding

## Met

- `ui/subjects`, "Timeline, How this date was worked out and Proceeding" (`p14-subjects-1`): the three screens stand, and "Follow from here" of a person's page leads to the first and the last.
- `ui/settings`: Declared bias says that a subject can be added on People first, and leads there (`p14-subjects-1`).
- `ui/subjects`, "Open the kinds": `event`, `progression` and `obligation` open too. `theme` is `ui/projects`'s and `observation` `ui/document`'s.

## Owed by others

- `slice/action`: confirming a due date worked out (`clocksProposed`, `settleClock`), "Remind me" (`remindMe`) and the file for a calendar (`deadlinesFile`), on How this date was worked out; and the team's own deadlines on a proceeding, for the second lane of its dates. *`main` has* its contract alone.
- `slice/understanding`: "Keep a suspected cause as a hunch" on the Timeline (`holdHypothesis`). *`main` has* its contract alone.
- `slice/projects`: which things a project is about, so that its dashboard (`ui/projects`) leads to `/app/timeline/<id>,<id>`. The Timeline takes them there already.
- `kernel/instance`: a read of the deadline rules and of the kinds of proceeding that the chosen places give, with their words and citations. Until then How this date was worked out takes a rule by its name (`due-rule` in `src/due-date.ts`), and Proceeding a kind by its name (`KINDS` in `src/proceeding-forms.ts`); a wrong one is refused in words. Until that read is there, somebody who doesn't know a rule's name can't work out a date from a rule.
- `kernel/instance` or `substrate/calendar`: a read of the zone in which the team's place counts its days. `placeZone` in `src/parts.ts` takes it from `propose_deadline`, whose answer to a day given in no zone carries it.
- `substrate/calendar`: a list of the progressions declared. The Timeline names those that its things are followed through, and a search finds the others; a new one opens as it is declared.
- `substrate/obligations`: `DueBasis` has no basis for a day that an order or a report states itself: `rule` takes only a key of the places' deadlines, though the canon puts an order, cited, under Rule (`f1g411`). A duty held on Proceeding has the day as a stated date, cited (`commitment`), so every other reader tells it as the body's own commitment, and it is recorded with `lawSet` false. How this date was worked out alone says that the decision or the report states it. The mend: `DueBasis` of `substrate/obligations`, and `DueAnswer` and `BasisKind` of `found/civil-time`, take a day stated by an order; then `anOrder` in `src/proceeding-forms.ts` declares it so.
- `substrate/time`: `askForDate` and `holdEventFound`, on paper (`w3-time-contracts`): with them the Timeline can record a date that a document states by itself, where today Find in this does it for a question.
- `slice/steps`: `stepTimeline` doesn't state the kinds of its items. The Timeline words them by the package's own vocabulary, and else as "Our work on a question".
- `ui/subjects`, the unit of the money trail: an item of the source `money` on the Timeline is called by its kind and leads nowhere yet; and a decision, an order or a report's norm is declared on Standard, without which Proceeding has none to hold an obligation from.
- `kernel/authority`: `MemberFacts.cover` told to the member themselves in their own session (its notice `n44x1xgev`). Then `ui/settings` shows it on Your account, as its own notice `nfahaghap` asks.

## Owes

- `ui/subjects`: what the assistant proposed in time (`open_time_proposals`) has no place on the Timeline: none can come before `slice/assistant` has its code.

## Must act

- `ui/subjects` * -> none: three screens are new, and the two others are as they were.
