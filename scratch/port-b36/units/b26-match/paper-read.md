# READY TO BUILD, with the changes below. This page governs over paper.md.

Read blind at 618640dbcb: own answers from the canon and the code first, then the paper. Nothing was run.

## The rule
**A match is read by whoever sees, or saw, a paper that its event already had when the match was made. A paper added later opens none made before, and a joining neither.** It is asked of the event that met the duty (E) and of the one that set it off (T). To anybody else the match isn't there.

My own answer came to way a as well:
- Showing the match without its reason isn't enough. Its date, earlier than the first paper this reader sees, tells of the hidden paper.
- "Met" without a reason or a name, and "undetermined", exist nowhere else, so either says that something is withheld (8vc2p7, 6t0dsw). "Undetermined" has to give its reason (8ghvb1).
- nee22w already accepts the price for joined events: "so they may read the occurrence as not met".
- The true third way needs no building: anybody may match the duty anew by what they see.
- Letting whoever adds the paper choose would open another member's words, and they may not see every match that it opens. Out.

**The tested behavior (`opened` in transitions.cases.ts) may go.** It came with e04a5be1a0 (nsqbx2hye), which only made each reader go by the matches they see. That a later testimony opens an old match followed from how `matchSeen` asks. I found no ruling that wants it, in docs/harvest/rulings or in the commit.

## What weighs: change these

**1. The recording pass would still tell "met" to whoever reads "Overdue" on the page.** The paper's "No change" for the pass is wrong where the earlier paper is gone.
- `limitsOfMatches` (obligations/src/transitions.ts:143) gets its limits from `limitsOfEvent` and `limitsOnce`. `limitsOnce` (occurrences.ts:337) leaves out every document that the record holds no more.
- With D0 expunged and D1 open, the whole record reads the match by D0, and the sight made of the limits doesn't. So the match lands in `untold`.
- `ownOf` (whom.ts:85) then asks `matchSeen` by a key that has no time. Whoever sees D1 counts as in that reading, and is told "met".
- T has a like gap: an exception names no event, so `limitsOfMatches` adds no limits for it, and `dating` holds only T's standing papers. Where D0 was withdrawn or is gone, and no earlier change names its project, the complete set reads with the whole record's sight (`sight = ctx`), and "discharged" is told to all.

Mend, in `limitsOfMatches` alone:
- For each event asked, take beside its own limits `limitedTo` of every document in `eventAttestedOnce`, those gone included, in place of `limitsOnce`. The record keeps a gone document's limits (`seenOrGoneOf`, time/src/events.ts:1292).
- Where an occurrence has any match and an event set it off, add T's limits in the same way, after the others. Don't add T to `events`.
- Then no event lands in `untold`, the key needs no time, and `Rests.match` and `metSeen` stay as they are, as the paper says.

**2. The note that something was removed tells of a hidden match.**
- `matchesRemoved` (matched.ts:46) goes through matches that the reader doesn't see, by design, and `matchedRemoved` asks only which documents of the event went.
- So where D1, a document that Bo sees, goes, `matchRemoved` tells Bo that something matched to the duty went, and so that there was a match.
- `occurrencesRemoved` (removed.ts:222) and `relationshipsRemoved` (removed.ts:355) ask the same way.

Mend: `matchedRemoved` asks the time as `matchSeen` does, and answers nothing where the match was made before any paper of the reader's. Both selects in removed.ts also take `made_at`. `usesRemoved` passes none and stays.
One function serves both, in event-keys.ts: whether `eventIdsSeen` has the entry of the id that the match names, with `since` null or before the match (`isSince`). Without a time given, it answers yes.

**3. `eventIdsSeen` must also answer for an event whose papers are all gone for the call.** Otherwise mend 2 silences the note for whoever did see D0.
- Take the paper's change 3 (`seenOrGoneOf(state, ctx, id, [])` in place of `own` and `papers`), and let the list be empty only where that gives nothing. This takes the place of the paper's change 4.
- Nothing opens by it: `matchSeen` still asks `eventOf` or `isWithdrawn` first, and `keysKnown` is reached only for an event that was read.
- Old case to bring up to date: ids-seen.cases.ts, `seen(1)` right after `givesWay` is no longer `{}` but `own`.

**4. "The first paper an id ever had adds none" opens a match by a split.** The paper says so itself in its section 5. With D0 split off, D1 becomes the first, and everybody reads the old reason.
- Instead: a paper adds none (`null`) where it was made no later than its owner's `event.made_at`, compared to the second. Any other counts from its own moment (second less 1 ms, as in the paper).
- The owner is what `ownerOf` gives. One small read of `EVENT` for the ids gives the times. A split event is younger than the papers it takes along, so these give `null`, as the old case of the split asks.
- Price: once the paper that the event was matched by is split off, the match is read by nobody on that event, and the duty asks again until somebody matches it. That is true: what was matched is said to be another happening. Strike "A split" from section 5.
- The short answer (`since: null`, `by: []`) stays only for one id whose one paper gives `null`.

**5. "Overdue" says something untrue to this reader.** `screen.subject.overdue-asks` (screens.ts:9370) says "nothing held here meets it". Something held may. Nothing else beside "Overdue" says that the reader may not see all.
- For everybody alike, it becomes: "The day has passed, and nothing that you can see here meets it. That is a question to look into. It does not say that anyone broke a rule."
- Its tests (ui/subjects/test/subjects.test.ts) ask for the key alone, so only the sentence changes.

## Cut
- **The sentence added to `screen.timeline.attest-says`.** Mend 5 says what is needed where it is read. A form on sources needn't teach about duties.
- **The early returns of `readBy`, in place of widening them.** `standsOn` adds a paper only where none of the ways is in `on` already, so:
  - ask T and E each for their ways, always, as of the match. An event with one paper gives none (`by: []`), and nothing is added.
  - both old cases on `standsOn` in joined.cases.ts hold, as read: the governing paper is in `on` already.
- **"What was recorded before"** and the paper's "unsure 2": no installation exists.

## Held against the code
| What the paper names | Found |
|---|---|
| `matchSeen`, with `at` from whole matches | Right: `governingFor`, `metBy`, `overdue-now` and `limitsOfMatches` all pass a whole `Match` |
| `rowsFor` | Right: with nothing joined it returns every row, so an exception is never asked about T. Keep the early return for no rows, and for a trigger that is no event |
| `corrects` with one id | Right: the own key equals the earlier one, so it is true as today |
| `ownIds`, "null, or before each joining of that id" | Right, and needed |
| `base` as the later of today's value and the paper's moment | Right. Keep today's part: it still decides within the second of a joining |
| The withdrawal's `beside` (`eventWithdrawn`, time/src/handle.ts:139) | Stays. `isWithdrawn` asks without it, so it is silent for whoever still sees the event. `eventIdsSeen` counts what was withdrawn for its own reader, so the match neither opens nor closes by a withdrawal |
| `Event.aliases` | Names the old ids to whoever sees the event that stands. So answering the standing id hides nothing by itself. It stays because the notice asks for it. Take it from the first entry of `eventIdsSeen`, which answers for a withdrawn event too. Map it only in `match`, `matchTakenBack.match` and both answers of `matchOccurrence` |
| `lateStands`, `sameMatch`, `matchRests` | Right: they compare what is kept |
| Contract sizes 99,976, 99,973 and 58,981 | Right. The sentences proposed for `eventIdsSeen`, `standsOn` and `Match` stand; count the bytes again once they are written |
| Payment | Right: each fact is seen by its own document |

Explore's line for a hidden T stays with n2b587d4h. That is agreed.

## Cases
- **The paper's 1 to 4 stand**, but case 4 also gets a split. One event, D0 in project 1, D1 in project 2 added at minute 2. D0 is then split off: project 2 still has minute 2 less 1 ms, and not `null`.
- **5, new, for mends 1 and 2.** T open. E is a letter in A, matched by Ann in time; the pass runs. Then E gets a document that all see (D1), and the pass runs.
  - D0 is expunged whole (`expunged` of the tests' support; `givesWay` leaves the document held, so it wouldn't reach mend 1), and the pass runs: Bo's changes never hold "met", and Bo's page says "overdue".
  - Then D1's file gives way: Bo's `matchRemoved` is `[]`.
  - Work out by hand what Ann reads at each step before writing it down.
- **Old cases to bring up to date first:** `opened` (Bo's `"pom over 1"` becomes `"po live 1"`); ids-seen's `since(inProjects(4))`, `since(bo)` and the values after the parting, as the paper has them; `seen(1)` after `givesWay` (mend 3).

**Suites:** substrate/time, substrate/obligations, substrate/obligation-forms, edge/words. substrate/datasets only if its code or cases turn out to count the papers of `standsOn`.
**For Arch, a fold under nee22w:** "A paper added later opens no match made before it."
**For Bob:** nothing. 8vc2p7, 6t0dsw and nee22w settle it.
