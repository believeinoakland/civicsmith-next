# The mark on ui/subjects: words and days that the cited text wasn't found to give

Branch claude/br-walk-words (contracts, words and the readers are committed first). One field everywhere, `inText: boolean | null`: `true` the text has it, draw nothing; `false` it was read whole and hasn't it; `null` that can't be told. All words are in edge/words now. `undetermined(...)` puts "Undetermined, " before a word that begins with "because".

| Page, file | Field | Draw where | false | null |
|---|---|---|---|---|
| power, `src/power.ts` head() | `given.adoption.inText`, with `adoption.by`, `adoption.at` | under `written(adoption.clause)` in the fact `screen.due-date.part-named`, as a note, and `recordedBy(adoption.by, adoption.at)` beside it always | `said("screen.subject.words-not-found")` "These words weren't found in its text as it was read" | `undetermined(said("screen.subject.words-untold"))` "because it can't be told whether its text has these words" |
| due date, `src/due-date.ts` ("screen.due-date.how") | the same, of `given.adoption` | the same | the same | the same |
| timeline and an event, a person's events, a proceeding: `doubtsOf` in `src/parts.ts`, which each already calls with an attestation or a dated fact (`timeline-lanes.ts` 172 and 488, `person-events.ts` 94) | `Attestation.inText?` (absent where it rests on no dated fact: draw nothing), `DatedFact.inText` | one more entry of `doubtsOf`, so nothing else changes | `said("screen.subject.day-not-found")` "This day wasn't found in the words cited, as they were read" | `undetermined(said("screen.subject.day-untold"))` "because it can't be told from the words cited whether they give this day" |
| choosing a document's date, `src/timeline-forms.ts` (the menu `screen.timeline.date-of`) | `one.inText` | in each choice's words, after the kind | the same as above | the same |
| table of acts, `src/acts-table.ts`, `acts-cells.ts` | `reason_said`, `decision_said`: new values `not_found`, `not_checked` | drawn already by `coded("acts-table", value)`. In `emptyWhy`: an empty `reason` or `decision` whose `_said` is one of the two is said by `codeWord("acts-table", beside)`, as `none_stated` is | "Words were entered, and weren't found in the document's text as it was read" | "Words were entered, and it can't be told whether the document's text has them" |
| standard, `src/standard.ts` 576 ("Check this date") | `reason.lastKnown?: { on, by }` beside `boundNotStated: "end"` | where it is there: `together(said("screen.standard.last-known"), gapless, day(reason.lastKnown.on))`, instead of `screen.standard.end-untold` | "because its source states no end, and the last day on which it is known to be in force is" + the day | |

For the adoption, draw neither where `fields.source.kind` is `dependency`, or `practice` with no `cites`: there is no paper.
A duty's or power's own answer (`forceSaid`) never carries `lastKnown`: nothing to draw there.
The very first day of a version whose source states no end is now `in_force` with `covered`, its end not stated: `boundSaid` draws that as it is.

Words that changed under the same key, true as they stand: `screen.due-date.part-named` "The part that says so, as it was entered"; `screen.standard.end-untold` "because its source states no end, and nobody has recorded that it was still in force on that day or later"; `screen.timeline.date-of` "The date read in it"; `screen.timeline.date-needed`; `screen.person.event-by-date` "from a date read in a document".

## Since the first reading

| Page, file | Field | Draw where | false | null |
|---|---|---|---|---|
| due date, `src/due-date.ts`; a case's duties | `versions.at(-1).dueInText?` (absent where no day is stated with a passage: draw nothing) | beside the due day, and beside "Stated in ..." under what started it where the trigger is a date | `said("screen.subject.day-not-found")`, and not "A law or an order says when this is due" without it | `undetermined(said("screen.subject.day-untold"))` |

By `false` an occurrence that would be overdue, met or met late has the state `undetermined` with the reason `due_day_not_found`, whose words are in `obligations.*`; one still to come stays `pending`.
`Adoption.inText` is null too once a revision names another source.
Refusals of a duty: reasons `sector_not_recorded` and `acting_for_not_recorded` want a way to an act that records the organization's sector (`setSector` of substrate/organisations).
Since the second reading `due_day_not_found` is also said by the day of the event that a duty is counted from, or that met it; `dueInText` is then `true`, `null` or absent, and the mark stands on the event (`doubtsOf`).
