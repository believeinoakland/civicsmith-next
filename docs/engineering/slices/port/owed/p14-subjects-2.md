# `p14-subjects-2`: Timeline, How this date was worked out, and Proceeding

## Met

- `ui/subjects`, "Timeline, How this date was worked out and Proceeding" (`p14-subjects-1`): the three screens stand, and "Follow from here" of a person's page leads to the first and the last.
- `ui/settings`: Declared bias says that a subject can be added on People first, and leads there (`p14-subjects-1`).
- `ui/subjects`, "Open the kinds": `event`, `progression` and `obligation` open too. `theme` is `ui/projects`'s and `observation` `ui/document`'s.

## Owed by others

- `slice/action`: confirming a due date worked out (`clocksProposed`, `settleClock`), "Remind me" (`remindMe`) and the file for a calendar (`deadlinesFile`), on How this date was worked out; and the team's own deadlines on a proceeding, for the second lane of its dates. *`main` has* its contract alone.
- `slice/understanding`: "Keep a suspected cause as a hunch" on the Timeline (`holdHypothesis`). *`main` has* its contract alone.
- `slice/projects`: which things a project is about, so that its dashboard (`ui/projects`) leads to `/app/timeline/<id>,<id>`. The Timeline takes them there already.
- `kernel/instance`: a read of the deadline rules and of the kinds of proceeding that the chosen places give, with their words and citations. Until then How this date was worked out takes a rule by its name (`due-rule` in `src/due-date.ts`), and Proceeding a kind by its name (`KINDS` in `src/proceeding-forms.ts`); a wrong one is refused in words. Until that read is there, somebody who doesn't know a rule's name can't work out a date from a rule. Its flaw notice is `n7j9tkp30`.
- `kernel/instance` or `substrate/calendar`: a read of the zone in which the team's place counts its days. `placeZone` in `src/parts.ts` takes it from `propose_deadline`, whose answer to a day given in no zone carries it.
- `substrate/calendar`: a list of the progressions declared. The Timeline names those that its things are followed through, and a search finds the others; a new one opens as it is declared.
- `substrate/obligations` and `found/civil-time`: `DueBasis`, and `DueAnswer` and `BasisKind`, take no day that an order or a report states itself: `rule` takes only a key of the places' deadlines, though the canon puts an order, cited, under Rule (`f1g411`). Holding one as a stated date (`commitment`) would record it as the body's own commitment, with `lawSet` false. So "Hold an order as an obligation" (`w3rmsn`) isn't on Proceeding: commit `94423917` took it out, with its words, its test and what told whose day it is on How this date was worked out (`statedBy`). It comes back in the job that mends the two flaws, `n1f8brdc2` and `n5jmgdzwd`, after `substrate/calendar` has moved. Until then Proceeding lists the duties held, and offers no way to hold one.
- `substrate/time`: `askForDate` and `holdEventFound`, on paper (`w3-time-contracts`): with them the Timeline can record a date that a document states by itself, where today Find in this does it for a question.
- `slice/steps`: `stepTimeline` doesn't state the kinds of its items. The Timeline words them by the package's own vocabulary, and else as "Our work on a question".
- `ui/subjects`, the unit of the money trail: an item of the source `money` on the Timeline is called by its kind and leads nowhere yet; and a decision, an order or a report's norm is declared on Standard, without which Proceeding has none to list or to link.

## Owes

- `ui/subjects`: what the assistant proposed in time (`open_time_proposals`) has no place on the Timeline: none can come before `slice/assistant` has its code.

## Must act

- `ui/subjects` * -> none: three screens are new, and the two others are as they were.
