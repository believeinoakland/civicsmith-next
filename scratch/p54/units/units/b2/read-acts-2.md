# Second reading of claude/br-b2-acts: 7ac7df97d2 read whole; mended in 55654d63b3, c62766d3cc and 7b80c743eb
No test was run. Types clean (edge/words; ui/subjects with tests) up to c62766d3cc; the last commit changes one sentence's words only. Biome clean, key lists right, Node's reader takes the src. Pushed.

## 7ac7df97d2: held against the code, and true
- **Who owed it.** `frozen.version` is the duty's current version as the table was made (composedNow refuses any other), and `versions` has every version, whole, to whoever sees the duty (seenHeld judges them all, or answers `obligation_unknown`). So a later handover, and a version passed over between, tell the right office; `acts-duty-changed` is true, since a version only rises. After a removal a version whose fields are gone, or that rests on what fell, hides the duty from everybody: the page says that it can't be shown.
- **"Overdue"**: by its maker's sight and minute; nothing is drawn of a prohibition then or now; of one withdrawn since, the question isn't drawn.
- **"The day that counts"**: `setOffOn` takes the earlier of the act's day and the due day, and "not owed" is said of no other day.
- **How far back the page goes**: due-date.ts asks with `from: null`, so `windowStart`, a year before the duty was entered. The sentence claims no more than the page shows.
- **Its case**: it calls no op, only drawn answers. What it supposes can come about: `revise_obligation` takes `obligor`, `performance` and `modality` (FIELD_KEYS), wants a reason, and refuses a withdrawn duty (none here is revised after). `read_obligation` refuses a day that is no calendar day (given: the minute's first ten characters) and a duty not seen (the case with null). Two of the made-up answers leave version 3 out of `versions`, which the op never does; the page reads only the table's own version, so the assertions hold.

## Wrong beside it, and mended
1. (55654d63b3) "Make it again as of now" stood also where the duty was changed so that no event sets it off; `freeze_occurrences` then always refuses (`duty_without_acts`). Not offered any more. One assertion more in duty-acts.test.ts; its made-up duty now has a trigger.
2. (7b80c743eb) A handover BEFORE the table was made: every act, earlier ones too, is held against the version of that minute, so an act of the former office's time stands under the later office. No note can tell this surely by the versions (the two ids may be one office, joined since). `acts-duty-held-only`, always drawn, now says that the office is the one held as owing the duty then, whatever the day of an act.

## The forms (c62766d3cc)
True by the code: while `own_projects` was unread, `mine` was empty, no choice was drawn, and `chosen()` gave null, so focus null was sent. No notice of ui/subjects and no question stands on it. The same was so in two more: asking what a document says of an office's acts (power-proposed.ts) and every request in analysis (calculation-asking.ts: how to work it out, what columns hold, where a table is, what a remark means).
`forProjects` in joined.ts now serves all four: the choice, what is said in its place, and what the act lacks while they are being read (`screen.calculation.projects-waiting`, new). Unreadable: said, and it can go for none, as before.
Looked at, and no such flaw: making a table again, a calculation from what is of a project, a measure, a trail (`focusSent` sends the project itself while unread, never none); standard.ts (it only lists); the forms that send a fixed null offer no choice. Each of the four forms has its projects asked for while it is open (IN_PROJECT, isTabling, FREEZE, ASK), so none waits for ever.
New: test/projects-first.test.ts, four cases by given readings; no op is called. Older cases of these four acts all give `projects` as read.

## Left
1. A fresh reader for the three commits.
2. At the joint: projects-first.test.ts and duty-acts.test.ts first by `once`, then as left-acts.md says.
3. Not looked at: whether other ui packages have the same flaw in their forms (a search by pattern found none plainly so).
