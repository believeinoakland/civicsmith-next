# First reading of br-looking, 308a9b3a72 against b79ccaac59
Read before the writer's notes, but for design.md, which the task named. The findings were held in mind, not written down, before account.md, body.md and left.md were opened.

| # | Weight | Finding | Mend |
|---|---|---|---|
| 1 | 3 | slice/find `excerptAround`: a match of about 225 to 299 characters, as a requirement is, was cut off at its end and marked nowhere in the words shown | `excerptAt` leaves less room before a long match and never ends within it; a case |
| 2 | 3 | slice/find contract, `selectionHeld`: "holds the selection no longer than before" had become "holds the selection no longer", which says that it lets go of it | "Its term stays as it was" |
| 3 | 4 | the same, `SubjectsNamed`: "else as one that stands whole" no longer said that a name is meant | the old words |
| 4 | 4 | slice/ai-accounts `openAccount`: pressed on one's own lent account, which opens nothing, it marked the standing loan's row as left by them; a later end by another was then taken for theirs | a member's own is passed over |
| 5 | 4 | who worked by an account that the owner took off the list, or by the project's own that was removed, isn't told | not built: no row is kept; said in body.md |

**Who is told that an account left** (fields: `left_list` item, list; `project_without` item, project; `served` is inside the program alone): the same as design.md's table, with finding 5 beside it. No account, actor, cause or time is told. The project is one that the reader has joined. An AI is told none (`not_a_session`).
**`left_by`:** added as `NULL`; what left before is told as it was. The held id stays in the team's store, and no answer gives it.
**`around`:** cut from the same unit (or cell) that `unitsNamed` gave this call; a unit kept from the call is `null` and gives neither match nor words. A covered copy is a document of its own. To an AI it is more of a text it may read at that place already; `hidden` and `says` stand beside it as before.
**What else an AI is told (1313, 1385):** nothing changed in the first part. In the second, only whether the run may begin.
**A determination's name:** refused and unreachable read alike, "A name that could not be read just now"; an event the reader may not see reads as none.
**A calculation in a team without AI:** the request is its asker's alone (`alone` in app/plane asked.ts): they do it and mark it done. Nobody else can answer it, as before.
**The contract of slice/find:** every changed sentence held against the old; findings 2 and 3 are the two that changed a promise.
**"Keep it for myself"** is the act of item 1203 (2); only its words are new.
**The three older cases** (asking.cases, find.test, joined.test): right as changed. Searched besides: `suggestions_off`, `work_to_take`, `take_asked`, `left_list`, whole matches in deepEqual: none other fails by this.

## Second part: option 2 of question.md, by Arch's word
One judge, `suggestionsIn` in app/plane: for a request, whoever asked it passes; another only where both have theirs on; a request no longer held is nobody's. Asked at the handing over (`handOverJudge`) and by substrate/analysis-proposals at each read and act. `assistsReader` had the same rule a second time, and asks the route now.
For its reader: who sees such a proposal, and the tradeoff of a request whose words were removed.

Commits of the second part, which nobody but their writer has read: 08f5a09595.
