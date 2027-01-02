# nt4h5t8z2, nh7r4h4vq and nhxk6k9vk: what an event withdrawn took with it is told

Read against /home/user/sm-b28-joint (c51a3fa82). Nothing was run, no notice raised. All paths are under packages/.
**No split is needed.** The duty's answer and the measure's reason stand in `substrate/obligation-forms` (58,986 bytes), and eleven shortened passages in time's contract give the rest (`time-contract.py` in this folder makes them; 99,994 bytes after biome's format).

## 1. nt4h5t8z2: a law reads in force again, and its page doesn't say why
**What is so.** Not met. `ofEvents` (substrate/norms/src/taken-back.ts:60) drops a vote that `eventOf` refuses, and the link to it goes before that, since `neighbours` of time tells a link only to who sees both ends (time/src/neighbours.ts:160). The law's page asks `eventPutRight` for each event the law names (ui/subjects/src/standard.ts:150, 216), and that answer says nothing of links.
**Found by reading too:** `eventsBehind` leaves out the event by which a version was enacted (`norm.basis.enactment.event`), though `enactedAt` goes by it. So where that one is withdrawn, the page is silent as well.

**What will be so.** `eventPutRight` answers one list more, `undone`: each event that reversed or amended the one asked for, and of which the call sees only what was withdrawn, with who, when, why and the event as it read (the shape of `withdrawn`). The law's page asks it already, so it only shows the list.
- *Who saw vote, link and enactment:* "Something was recorded as reversing or amending what this rule goes by. What you could see of that was withdrawn, as recorded by mistake, so it counts for nothing here:", then the vote with its link, who, when and why.
- *Who never saw the vote, or not the link:* the list is empty, as where there never was one.
- *Who still sees the vote by another paper:* empty too, and the law is in doubt as before.

**The code** (time/src/put-right.ts). For a standing event that the call sees: the rows of RELATION with `to_event` it and kind `reverses` or `amends`, whose attestation the call sees (`attestationIdSeen`). Of the other end E: `attestationsSeen` is empty and `withdrawnSeen` isn't; for the ids of `idsRead(state, E)`, the first whose `thenOf(state, E, id, marked)` has rows and whose `counts` takes the link. Each event once.
**Three traps, all closed by `thenOf(...).counts`, so it must be used and not `withdrawn_at IS NULL`:**
- a link *made* after the withdrawal was made by somebody who still sees the vote: not told;
- a link *withdrawn* after it likewise: the line must STAY, or its going tells of them;
- a vote *joined* into another since keeps the id it had.

**Why time and not norms,** as the notice proposes: an answer of norms would need the same new answer of time, and room in both contracts. Norms does not change. `takenBack` stays as it is for its readers (section 4).
**Not told:** on the page of a law whose *end* is certain again because the vote against its successor's enactment was withdrawn. The notice is of a law in force again, and that is the successor: its own page tells it, and the older page links there.

## 2. nh7r4h4vq: a duty's occurrence is gone without a word
**What is so.** Not met. `occurrencesRun` (substrate/obligations/src/occurrence-reads.ts:26) derives from the events seen now. The page says "This date isn't there any more. What it was counted from may have been corrected." for an old link (ui/subjects/src/due-date.ts:603), and nothing in the list.

**What will be so.** `Occurrences` gets an optional field, absent where there is none (so no made-up answer in ui/matter, which is Port's, has to change):
`withdrawn?: readonly { key: OccurrenceKey; event: EventId; at: Instant }[]`
It is told whatever window is asked for, as `removed` is.
- *Who saw the event, its kind and its naming of the duty's office:* by an old link, "This date isn't there any more. The event that it was counted from was withdrawn on {day}, as recorded by mistake.", with a link to the event; in the list, "What you could see of these events was withdrawn, as recorded by mistake, so nothing is counted from them here:", a line for each event, once. Who and why stand on the event's page.
- *Anybody else:* what they read today. No count and no hint.

**The code** (obligations/src, one function beside `occurrencesRun`). Only for an event trigger. The ids: DISTINCT `json_extract(trigger,'$.ref')` of TRANSITION of this obligation with kind `event` (as transitions.ts:212 reads them), less the refs just derived. Each is asked of time by a new `eventBefore(time, ctx, id)`, which is `eventPutRight`'s `withdrawn` for a package. It is told where ALL hold:
1. `was.kind` is the trigger's kind and `namesEntity(was, entityIds(...))`;
2. `eventOf` now refuses it, or answers one that isn't of the kind or doesn't name the office (part of it was withdrawn, and the rest doesn't name it);
3. **the recorded id is `was.id` or among `was.aliases`.** Else the key would tell that an event which the call never saw was joined into this one.
The reason stays out, since `occurrences_of` is a tool of the assistant too, and time gives its words to members alone.

**"As it read then".** `was` counts today what was added after the withdrawal as well, though the page writes "Before that it read:" over it. By a paper added later a reader could be told that the duty had counted an event that they never saw as such, and so that somebody else did. So what was added after the last withdrawal is left out of `was`: `put-right.ts:153` adds the live rows whose `made_at` is later to the set given to `asBefore`, and `attestationSeen` (time/src/events.ts:746) asks that set of every row, not of withdrawn ones alone. *Builder:* every row passed there has to carry `attestation` or `id`; `attestationIdSeen` (:799) selects neither today, so add `a.id`.
**Left:** where two papers of one event were withdrawn at different times, `was` has both, though they may never have stood together. Told as a limit in the pull request.

## 3. nhxk6k9vk: the wrong reason where a measure rests on a withdrawn event
**What is so.** Not met; Arch's lines hold. `occurrenceEvidence` (substrate/analysis/src/calculations.ts:905-914) hands on `meets: null` alone, for four causes alike: a figure not found in its words, a doubt about the limit, a withdrawn portion, and a withdrawn event. `datesBy` (obligations/src/occurrences.ts:916-919) then always says `measure_not_judged`: "what was worked out for it doesn't say whether it is enough". Entry jxgqrg names "what it was measured by" and asks for "that reason". The state is right today, and only the reason is wrong.

**What will be so.** `MeasuredEvidence` (obligation-forms) gets `withdrawn?: readonly EventId[]`: the events for which alone it says no more that the rule was met.
- *Who saw the event:* "because what was recorded of an event that it goes by was withdrawn, as a mistake" (the words exist).
- *Who never saw it, or still sees it by another paper:* as today, since both judges ask under the call's own sight.

**The code.**
- analysis/src/withdrawn.ts: `restsOnWithdrawn` and `countsByWithdrawn` answer the events and not a boolean (the id from `eventWithdrawn(...)[0].event`; of `concernsWithdrawn`, its `event`). read-apart.ts:167 and calculations.ts:1000 ask `.length > 0`.
- calculations.ts:905: `withdrawn` is set only where the rule was met by what was judged (`meets === true`) and an event is the cause: from `restsOnWithdrawn`, or where `staleBy` has `withdrawn`. A withdrawn *portion* alone is no event and stays `measure_not_judged`.
- occurrences.ts:708, `countedOf`: of those that don't say, the first with `withdrawn` before any other. Else a figure never judged by the rule hides the one that had met the duty. Line 919: the reason goes by `counted.withdrawn`.
- **stands-on.ts:160, a trap:** it takes the calculations only for `measure_not_judged`. With the new reason a frozen table of a duty's acts would no longer name the calculation, and would tell whoever sees the calculation and not the event that one was withdrawn. So for `event_withdrawn` with no evidence that meets the rule it takes `mayCount` and the events of their `withdrawn`. `restSeen` of datasets (src/stated.ts:53) judges a withdrawn event already.
- The recorded pass: nothing changes. It keeps no reason (transitions.ts:582 and 589 are its only uses). `isDayUnfound` turns true there, but `causeOf` (rests.ts:518) asks it only of one with no evidence, and this one has some (`bare`).
- ui/subjects/src/due-met.ts:99 has both reasons already, so the calculation stays shown beside it.

## 4. Every other reader
Searched: `takenBack(`, `occurrencesOf|occurrencesFor`, `eventPutRight`, `eventWithdrawn`, `asBefore(`, `restsOnWithdrawn|countsByWithdrawn`, `measure_not_judged|event_withdrawn`, `MeasuredEvidence`, in all packages, without node_modules.
- `takenBack`: obligations force.ts:296, 476 and whom.ts:195; norm-binding adoption-ends.ts:87, binding.ts:495 and may-end.ts:76. They ask what stands now, and don't change. A policy's adoption taken back is met by section 1, since the page asks for each adoption's event.
- `eventPutRight`: ui/subjects standard.ts:216 and timeline.ts:211 alone. The event's own page has `undone` too and doesn't show it, as no notice asks.
- `was`: timeline-withdrawn.ts, as above; it becomes what its words say.
- `asBefore` with a set: put-right.ts:155 alone; open-to-team.ts:31 overrides it and hands the set on.
- `occurrencesOf`: ui/subjects proceeding.ts:683, ui/question seen.ts:546, ui/matter plan-seen.ts:512 (Port's) and the assistant (app/plane tools.ts). They list what is owed, or offer one to choose. They get the field and show nothing of it.
- `arisingIn`, `everyDutyMet`, `transitionsOf`, `occurrenceAt`: unchanged. A finding that cites such an occurrence is marked by the record already (b25-withdraw, pr.md).
- `restsOnWithdrawn`: calculations.ts:908 alone. `countsByWithdrawn`: calculations.ts:1000 and read-apart.ts:167.

## 5. Contract bytes (limit 100,000)
| contract | now | after | what |
|---|---|---|---|
| substrate/time | 99,991 | 99,994 | +392: `undone`, `eventBefore`, `EventBefore`; -389 by shortening |
| substrate/norms | 99,991 | 99,991 | nothing |
| substrate/obligations | 99,958 | 99,980 | line 345: (`measure_not_judged`, or `event_withdrawn`) |
| substrate/analysis | 99,994 | 99,994 | nothing: the type is obligation-forms' |
| substrate/obligation-forms | 58,986 | about 59,900 | `Occurrences.withdrawn`, `MeasuredEvidence.withdrawn`, their words |

No `// canon:` line goes. The blind reader holds each shortened passage against the old one.
**If b28-joined needs room in time as well, these 389 bytes are spent.** Then the smallest move is the one `obligation-forms` is for obligations: the types of an event (contract.ts:502-680: `EventKind`, `Attestation`, `Role`, `Participant`, `EventRelation`, `Event`) go to a new `substrate/event-forms`. Types alone, no op and no code, and time exports them again under their names, so no importer changes. It gives about 9,400 bytes, less some 600 for passing them on. It makes due: a package with its CLAUDE.md, the canon's package keys for the lines that move, and a link in time's package.json. I don't draw it for this unit.
**Suites:** whatever is done, time's contract changes, and 85 packages name time in their package.json. So this lands in one joint with b28-joined, and the suites run once.

## 6. Lines
time 45, obligations 50, analysis 20, obligation-forms 12, ui/subjects 45, edge/words 8 (3 sentences), cases 230: about 410.
ui/subjects: `eventsBehind` gets `basis.enactment.event`, and `askTold` its name; `askNamed` hands on `undone`; `withdrawnBehind` takes the sentence over its list.

## 7. Cases
**Untrue by this:** ui/subjects/test/event-withdrawn.test.ts:42, `putRight` needs `undone: []` (types). By reading, no case asserts `measure_not_judged` beside a withdrawn event (obligations seen.cases.ts:300 and ahead.cases.ts:207 have none), and analysis event-withdrawn.cases.ts:190 maps `calculation` and `meets` alone. *Builder:* look for an old case that adds a paper after a withdrawal and then reads `was`; I saw none in withdrawn.cases.ts:120-217, and didn't read joined-split and withdrawn-around whole.
**New, each package in one small file of its own:**
1. time: the vote that reversed an enactment is withdrawn: `undone` has it, with who and why; brought back, it is empty.
2. time: empty for who doesn't see the link, who never saw the vote, and who still sees the vote.
3. time: a link made after the withdrawal isn't told; one withdrawn after it still is.
4. time: a paper added after the withdrawal isn't in `was`.
5. obligations: a recorded occurrence's event is withdrawn: key, event and day; gone once it is brought back.
6. obligations: nothing for who saw the event by a paper that doesn't name the office; nor of a key that an unseen joined event had.
7. obligations: overdue beside a measure with `withdrawn` reads `event_withdrawn`, also beside an earlier one never judged; `standsOn` names the calculation and the event.
8. analysis: `withdrawn` names the event; a withdrawn portion alone names none.
9. ui/subjects: the law's page with `undone`, and with an enactment event withdrawn; the duty by an old link, and in the list.

## 8. Decided, as rulings (technical; none of it Bob's words)
1. **A law's page tells of a vote against it that was withdrawn, by what time answers of the event that the law names.** *Tradeoff:* whoever asks norms alone, the assistant too, isn't told why the law is in force again.
2. **It is told to whoever could see the vote and the link as the vote was withdrawn, whatever became of the link since.** *Tradeoff:* a link corrected later still stands in the line.
3. **A duty tells which occurrences went with a withdrawn event, and the day, only to whoever saw the event's kind and its naming of the office.** *Tradeoff:* one withdrawn before the hourly pass had recorded it is told nowhere but on the event's page.
4. **The event before its withdrawal is what stood then; what was added later isn't part of it.** *Tradeoff:* none found.
5. **Where a withdrawn event and another doubt both keep a measure from telling, the event is the reason given.** *Tradeoff:* once it is brought back, the other doubt may still stand.

**Canon, for Arch:** in jxgqrg, strike "(Not built yet: the duty's own page doesn't say that an occurrence went so.)" and put: "The duty's own page says so too, with the day, to whoever could see that the event was of the kind that the duty goes by and named its office." And where a law taken back is told (Arch's choice of entry): "Where the vote that took a law back was withdrawn as a mistake, the law's page says so, to whoever could see that vote and what linked it."
**Questions for Arch:** none that blocks. Ruling 1 departs from nt4h5t8z2's own way to mend (an answer of norms). **Recommended: accept,** since the page is no longer silent, and norms' contract would have to be split for the rest.

## 9. What is shared with b28-joined
It had no paper.md as I ended (its folder held only the four lists of notices), so this is by its packages and not by its drawing.
- **time's contract:** the bytes, above all. Its `bytes.py`, still a draft, shortens the words of `Event.within` and `eventIdsSeen` and adds a `knownBy`; none of my eleven passages is one of these, so the two can stand together if each pays for its own. Mine leaves 6 bytes. Also `thenOf` and `EventDetails`/`Event.within` of withdrawn events that were joined since: `undone` and `was` go by `thenOf`, so what it changes there, both get.
- **obligations occurrences.ts:** `countedOf` and `datesBy`, and `evidenceFor`, through which its nbzz8je6z ("a duty measured as met reads overdue" once its event is joined) asks the sources under more keys; **analysis** `occurrenceEvidence` (calculations.ts:881-920), which both change. One builder should have these two places.
- **Calendar:** this unit changes nothing there.
