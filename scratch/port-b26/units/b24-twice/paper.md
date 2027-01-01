# Unit 4, what is drawn: an event or a case entered twice, who took no part, and a figure's next steps
Lines are of 2263066a16 (claude/sm-b24-twice). Nothing of this is built. Words are quoted whole. Nothing was run to write it.

## 1. What is there already, and left as it is
- **The day a paper was filed** (njtpakgw0, 1): mended by 7b04b357c8 and f8564628cf. "Filed" stands among the kinds in both forms that read a day: timeline-forms.ts:125 and ui/find recording.ts:132. Nothing to draw.
- **The rest of njtpakgw0 1 to 7** stands by subjects-2, but for joining, parting and "They took no part" (2).
- **All ops needed stand**, each with its name and sentence in edge/words acts.ts (:1326, :1501-1505, :1518) and its refusals (refusals.ts:3343, :3633). **No contract changes, and no package but ui/subjects and edge/words.**
- The reason is asked by the shell's own dialog, as for "Say who it was instead". Everything here is for members, whoever entered it; none of it is offered to an AI.

## 2. An event's own page (timeline-own.ts; `aloneIn`, so never where several events stand)
One read more, there alone: `right: named(look(OPS.eventPutRight, { event }))`, with the entities of `participants` and the events of `parted`.

**"They took no part".** In each row under "Who took part", beside "Say who it was instead": `act(OPS.withdrawParticipant)` with its own name, "Say that they took no part", quiet, no form, args `{ participant, reason }`. Afterwards `unmarked` as for a correction. Where another row has the same person in the same role, beneath both: `who-twice`.

**"This is the same event as another"** (`same`), beside "Say what became of it". A form (`FormName` "same"):
1. `same-says`.
2. `chooseWhom`, as it is: `same-whose`. Nothing is offered before somebody is chosen.
3. Once chosen, `chooseHappened` (timeline-page.ts) over `askHappened(whom, { kinds: null, from: null, to: null }, turnedSame)`, without this event itself; `same-none` where the page is then empty.
4. `act(OPS.mergeEvents)`, "These are one event": `{ keep: own.given.id, absorb, reason }`. Missing: "screen.timeline.who-needed", then `same-needed`.
The page's own event is always the one kept, so the address stays good and no second question is asked; to keep the other, the act is done on its page.

**"They are two events after all"** (`apart`), only where `joined` has an entry: a section `joined-title` with a row for each: what it came with (its `attestations`, each by `restsOn`), `joined-by` with day and reason, and the button, which opens (`FormName` "apart", the event in `memory.event`):
1. `apart-says`.
2. Where `since` isn't empty, one field of ticks `apart-since`, none ticked: each attestation by `restsOn`, each relation by `linkTold`; one that isn't among those read: `apart-unread`, and it can be ticked all the same.
3. `act(OPS.partEvents)`, "Part these two events": `{ event: joined.event, theirs: ticked, reason }`.

**A fold "What was put right"** (`right`), only where there is something; `right-unread` where it couldn't be read.
- Of `participants`: role and name as it stood; then `right-instead` and who it is now, or `right-none`; `right-by`, day, reason; or `right-row` where `reason` is `null`.
- Of `parted`: `parted-by`, day, reason, and the other event by `eventSaid`, leading to its page; "an event" without a link where it can't be read.

**In passing, needed by this:** whoever opens the address of an event that was joined into another reads the one that stands, but the heading names nothing, since `aboutWhat` (timeline.ts) looks for the address's id among events read by their own. It takes `own` where the page is of one event.

## 3. A case's page (proceeding.ts, proceeding-forms.ts)
One read more: `right: named(look(OPS.proceedingPutRight))`, with the entities `stands` and `also`.
- **"This case was entered twice"** (`twice`), beside "Correct this proceeding", not where it is withdrawn. A form (`FormName` and `WhomKey` "stands"): `twice-says`; `whomIn` with `twice-which` and `twice-help`, kinds `["proceeding"]` and `but` this one; `act(OPS.withdrawProceeding)`, "Withdraw this proceeding as entered twice": `{ proceeding, stands, reason }`. Missing: `twice-needed`.
- **At the top of the withdrawn one**, over its caption: `withdrawn-by`, day, reason; `stands-instead` and the link; `stands-again`. Everything else of the page stays.
- **On the one that stays:** `also` and a link to each, by the registry's label. No number is told there: it follows the caption's paper.
- `put-right-unread` where that wasn't read: it must not look like one that stands.
- **The list of proceedings says something untrue of a withdrawn one:** it comes from the registry, while its court and number come from `proceedings`, which leaves it out; so it reads "Its court and number aren't entered yet. Open it to enter them." (`screen.proceeding.no-court`). That text changes, below. No read for each row.

## 4. A figure (money-figures.ts, `panel`)
A fold `sure` over the links, of a figure that was read from a passage and isn't withdrawn; asks nothing, writes nothing. Each act is led to, since each exists:

| Promised by `ctghwy` | The act that exists | What stands |
|---|---|---|
| Get the city's own copy | Add, by address or file (ui/intake) | `own-copy-says`; link `own-copy` to /app/add/<project of the trail>, or /app/add |
| (Ask the city for the record) | Request records (ui/action) | link "Request records" (screen.start-action.request-records) to /app/request-records/<project>, only where the trail has one |
| Ask a member who knows budgets | "Ask for a check by expertise", in a question (ui/question doing.ts:553) | `in-question-says`; link `in-question` to /app/project/<project>, or to /app/projects |
| Keep my reading as a hunch | "Keep a hunch", in a question (hunches.ts:112) | the same sentence and link |

The project is the trail's `focus`, which the op tells only to whoever may see it. Why no form of its own: `askForCheck` takes a question or a document and never a figure, and what is found on a document's check is shown on no page; `holdHypothesis` needs a question. Both would be second forms of what the question's page has, without the evidence beside them.

## 5. The words (edge/words, a new file src/words/twice-screens.ts, taken in as subject-screens.ts is)
`screen.timeline.`
- `who-twice`: "Another source says so too. That one stays until it is put right as well."
- `same`: "This is the same event as another"
- `same-says`: "The two become one, on this page. Where they differ, the kind, the day, the place and what became of it go by this page first. What each rested on is kept, and the two can be parted again here. Whoever can see something of both can read who joined them and why."
- `same-whose`: "Whom or what the other one concerned, or who took part in it" · `same-which`: "The other event" · `same-help`: "Only events that you can see are listed."
- `same-needed`: "Choose the other event first." · `same-none`: "No other event of theirs that you can see stands on this page of the list."
- `joined-title`: "Joined into this one" · `joined-by`: "Joined by {member} on" · `apart`: "They are two events after all"
- `apart-says`: "Each has again what was its own when they were joined. What rests on either is marked to be looked at. Whoever can see something of both can read your reason."
- `apart-since`: "Added since they were joined. Tick what belongs to the other one. The rest stays here." · `apart-unread`: "something added since that can't be read just now"
- `right`: "What was put right" · `right-unread`: "What was put right could not be read just now." · `right-instead`: "It was instead:" · `right-none`: "They took no part." · `right-by`: "Put right by {member} on" · `right-row`: "A later row of its source changed it." · `parted-by`: "Parted from another by {member} on"

`screen.proceeding.`
- `twice`: "This case was entered twice"
- `twice-says`: "Choose the one that stays. This one is kept with its parties, orders and decisions, and none of them moves to the other. It is left out where a court's cases are listed, and says at its top which one stays. Any member can read your reason there. Correct this one to have it stand again."
- `twice-which`: "The one that stays" · `twice-help`: "A case that your team has entered, with its court and number." · `twice-needed`: "Choose the one that stays first."
- `withdrawn-by`: "Withdrawn as entered twice by {member} on" · `stands-instead`: "The one that stays:" · `stands-again`: "Correct this one to have it stand again." · `also`: "Also entered as:" · `put-right-unread`: "Whether it was withdrawn as entered twice could not be read just now."
- `no-court`, changed in screens.ts: "No court and number are listed for it. Either none are entered yet, or it was withdrawn as entered twice. Open it to see."

`screen.money.`
- `sure`: "If you aren't sure of this figure" · `own-copy`: "Get the office's own copy"
- `own-copy-says`: "If this document isn't the copy of the office that made it, bring that one in, from its address or as a file. Then read the figure from it too, and say that the two are one amount."
- `in-question-says`: "Or cite its passage in a question, from the document's page. There an owner of the project can ask for a check by a member who knows budgets, and you can keep your reading as a hunch." · `in-question`: "Go to the project's questions" (without a project: "screen.projects.title", as it stands)

## 6. Undone by what, refused how, seen by whom
| Act | Undone by | Stays as its trace |
|---|---|---|
| took no part | "Add who took part", from the same source | the fold: who, when, why |
| joined | "They are two events after all" | `joined`, then `parted` on both pages |
| parted | joined again | `parted` |
| withdrawn case | "Correct this proceeding", sent as it stands | `withdrawn` while it holds; afterwards the facet's own history |

- **Nobody's work goes without a trace:** each act is kept with who, when and why, and shown on the page it was done on. What it marks is told as today (`unmarked`).
- **Refused:** the shell shows the code's two sentences. Parted or withdrawn meanwhile by somebody else: `events_not_joined`, `proceeding_withdrawn`. The other case has no court or number: `proceeding_absent`. An event gone from the member's sight: `event_unknown`.
- **Whoever sees only one of two joined** gets an empty `joined` and `parted`: no row, no button, no fold, and nothing says that there is more. They read the event as they saw it, under either id. In the form of joining they are offered only what they see, and nothing says that others are left out but `same-help`, which everybody reads.
- **Hidden things added since** are in nobody's list who can't see them, and stay with the kept one (`partEvents`).

## 7. Building: some 600 lines, so two builders
- **Commit 0 (either, before both begin):** the whole words file, `no-court`, and five ops with their types in ops.ts. 75 lines.
- **Builder 1, events:** commit 1 "took no part" and the fold with the heading (110); commit 2 joining (80); commit 3 parting (80). Cases, test/event-twice.test.ts (110): args of each act and each `missing`; itself isn't offered; ticks of `since`, one unread; `joined: []` shows no word of section 2's; `unmarked` after each.
- **Builder 2, cases and figures** (own branch on commit 0; touches proceeding*.ts and money-figures.ts alone): commit 1 the case (75), commit 2 the figure (30). Cases, test/case-twice.test.ts and test/figure-next.test.ts (70): args; top of the withdrawn one and no second withdrawal; `also`; unread isn't "stands"; the fold with and without a project, none for a table's row or a withdrawn figure.
- Types: ui/subjects, edge/words, ui/interface. Old cases: made-up answers of both pages need `right`, or leave it out and read nothing of it, as `atTimes` allows.

## 8. Left out, and why
- Splitting an event (`splitEvent`): no notice asks it. Joining from the timeline of a person: one act, one place. Moving a withdrawn case's parties or orders: the contract moves nothing. An event that concerned nobody and had no part taken can't be found for joining.
- Canon, for Arch: `e9kx2j` and `ss9p66` gain these acts; `ctghwy` keeps its three, and says that the last two are done in a question, where the trail leads.
