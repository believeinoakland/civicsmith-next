# The ends that nobody had read (item 1400)
Read in /home/user/sm-b32-known (cd66d4802c, with the builder's uncommitted work of about 22:30 UTC in time, office-acts and datasets). Nothing was run or changed. Paths are under packages/. Ann knows A and B; Bo knew A alone; B was joined with A. **(P)**: Port's package. **[1399]**: held by item 1399 until it is merged. Weight 1 to 10; lines are estimates.

## For the builder now: `ownIdsOf` as it stands tells of a hidden joining. Weight 5
Finding 1's mend (time src/ids-seen.ts, `own.add(joining.absorbed).add(joining.into)`) adds both ids of every joining that the call is told of. But the event on either side may itself hold a joining that the call isn't told of:
1. Bo knows A and C. A was joined into B, hidden from him: he is rightly told "A".
2. Bo joins A into C. The door turns A into B, so B is what is absorbed (`merged_into` and the mark are B's).
3. `joiningOf(B)` answers Bo, since he sees a paper of each side. So B counts as his own: `eventPutRight.joined[].event` and `aliases` name B, which he never knew. That tells of the first joining. The same on the other side: where C stands for him as C1, `into` tells C.

Without the two `add`s he would be told C there, and parting by it answers `events_not_joined`.

*Mend (time, some 12 lines):*
- each side of a joining that is told counts by the id that the call knew on that side before any joining; only where it knew none there, by `absorbed` or `into`. The side of `absorbed`: it, and all that was joined into it. The side of `into`: the rest beneath `into`.
- `namedAmong` asked for an id that isn't own takes the own one on that id's side first, and only then `own[0]`. So B reads as A in `joined[].event`.
- `partEvents` given A, whose own joining isn't told (`joiningOf` is `null`), goes up `wayUp` to the first joining that is told. Else Bo can't part what he joined.

One case: these three steps, then the parting by the id that he was answered.

## (a) "Not read to the end"
| End | What was found | Weight, mend, whose |
|---|---|---|
| **A letter, written out** | Tells nothing of a joining. A blank gives a value (`actDay`, filing-facts src/blanks.ts:253), which is withheld where the event wasn't known or the determination doesn't tell it (:262, :266). The source beside it is the id known (`sourceKnown`, filings src/outgoing.ts:178) and asks `knownBy` at the version (:171). | none |
| **A lawyer's file** (ui/action counsel-file.ts) | Names no event by itself: the page makes it of answers, so of what the door let out. Its timeline is asked with the reader's sight (counsel-packets show.ts:271). | none |
| **Requests to an AI** | Of the 22 files that call `askForWork`, two keep an event's id: office-acts (`acts`, being mended now: `asAnswered`, asking.ts:43) and **determinations' comparison** (comparing.ts `runAsk`: `askForWork(.., args, ..)`, where `args.event` is what the door turned it into). Bo's run is handed B beside tools that answer A. Nothing is lost: what it sends is judged by `judgeAct`, which keeps the known id (judging.ts:68). But B may come into a note of the AI's, a text with blanks, which the door leaves as it is, and so before Bo. | **3**. `{ ...args, event: judged.value.act.event }`, already the known id. 1 line. (P) [1399] |
| The other requests | action-dates asks `{action, about}`, where `about` is a kind of proposal; its proposals ask `knownBy` (proposals.ts:301). The rest have no field for an event. The panel beside a page is asked about a document, a rule or a duty, never an event (ui/ai beside.ts:142). | none |
| **Noticed: "more found since"** | **Untrue.** understanding keeps with a decision the digest of each instance: the key of the occurrence and the event (sources.ts:278, `HAD`). Both are of the id that stands. After a joining the same occurrence has another digest, so `isFoundSince` (noticed.ts:179) says of a finding already decided "decided, and more found since". It opens again, and its item comes back, for the whole project and for Bo, though nothing was found. It hints at a joining too. | **4**. An instance of an event is also compared by its digest under each id of `eventIdsSeen` (`occurrenceKeyOf` is public); none of these is answered. Some 9 lines and one slot in compose.ts. understanding is ours; the line in app/plane [1399] |
| **ui/feed: an item set aside or marked done** | The item's own id doesn't change: no item found has an event in its key. But `isAside` (reading.ts:262) and `doneBy` (marks.ts:45) compare the **instances** by id, and understanding gives an overdue duty's as `OCC-…` or `EVT-…` (`toldApart`, noticed.ts:107). So what a project set aside comes back once. Nothing untrue is said. calendar's instances are entities: nothing there. | **3**. Needs the same ids handed over with an instance: kernel/notice's contract and ui/feed, some 12 lines. **Not now:** a notice. |
| **Counts** | None found that changes for Bo. Lists and counts go by attestations that he sees, and one event stays one. Ann's go from two to one, which is so. | none |
| **A calculation over a table withheld after a parting** | Withheld whole with it, as one that isn't there (`calculationRow` in analysis calculations.ts; `namesOf(..).every(could)`, behind.ts:231; datasets `restSeen`). True. Its maker loses it too, by the tradeoff already ruled for the table. | none; one sentence in the ruling |
| **An answer keyed by both ids** | No contract has a map keyed by an event's id. Lists of events are of those that stand, each once. | none |

**Not followed:** since when an occurrence reads as overdue after a joining (`foundBy`, obligations transitions.ts). If it is noted anew, the notice above opens again by that as well: whoever mends understanding looks at it first.

## (b) rest.md, held to the code of today
**"Must be mended first": all met.**
| Row | The line that shows it |
|---|---|
| determinations | `seesEvent`, eyes.ts:58: today's test and `knewEvent`; used by standing.ts:127 and comparisons.ts:230; told by `eventTold`, spelling.ts:58 |
| norm-answers, the last outcome written under A | noted.ts, `INSERT INTO HAD` with `one.pair` |
| norm-answers with determinations, "restated" | `events` told with it (`eventsOfOne`); consumer.ts:267 `isIts` |
| norm-answers, what was laid | known.ts: `knewPair`, `rowsKnown`; used in reading, laying, handed, sums, unread |
| action-dates | `hidesEvent`, eyes.ts:102; shown.ts:80 |
| plans | `sawThen`, sight.ts:235, used at option-dates.ts:72; removed.ts:25 `eyes.knew` |

**"Smaller": all met.** obligations removed.ts:56 and :83; counsel-packets eyes.ts:238; success-records successes.ts:228; case-checks copied.ts:405; understanding named.ts:140; determinations above.ts:130; filing-facts blanks.ts:262 and filings outgoing.ts:171; projects readers.ts:269; analysis behind.ts:182.

**"After a parting": met.** determinations judging.ts:68; success-records successes.ts:357; norm-answers named.ts:20 (`ownOf`); action-dates basis.ts:93; plans option-dates.ts:183; case-drafts sight.ts:68 tells by `knownAs`. The one "left open", what A read while joined: `of` with `isOwn`, for-above.ts:155.

**Still open on main, both [1399]:** the key `event EVT-…` with its blank (case-checks rule-apart.ts:86, finding 4); and an event left out of a case, told in it again after a joining (n1sxj0yc2, finding 5).

## (c) The joining screen
**What to revert: e96e9ef790 alone.** Its reverse applies to today's tree with no clash (`git apply --check`); only one place in edge/words refusals.ts lies 7 lines further on. Since then ui/subjects has one change, in calculation.ts. 1399 changes ui/subjects, edge/words and app/plane, so check again on its merged code; **the screen waits for it.**

**What fits still:** the screen is drawn by `act`, `press`, `row` and `field`, none changed by 1398 in a way that it uses. Both acts have their names and sentences (edge/words acts.ts:1500 and 1524). `knownAt` reads by the id in the address, so an address with either id opens.

**What it must do otherwise:**
| | Where | Lines |
|---|---|---|
| 1. What was added since is ticked from a list. While the page is read again after an act, that list is the one of before (`again`, 1398): ticking is to wait for the new one. | timeline-joined.ts `parting` | 2 |
| 2. Opened by the **absorbed** id (an old link of Ann's), the page is of the kept event, and its row parts the absorbed one. Afterward the same address shows the other event, though the form said "The rest stays here". `then` leads to `timelineOf([own id])`. Weight 2. | the same | 2 |
| 3. Its comment "The page's own is the one kept, by the id it is read by" becomes: by the id that the member knows, which the door turns into the one that stands. Rule 62 of its CLAUDE.md likewise. | comments | 2 |
| 4. "can read who joined them and why" (`same-says`) stays true only with nd1payden mended (time-paper.md, 1): till then one who withdrew all they saw of A is told of it too. | none, if time lands first | 0 |
| 5. Old cases in event-joined.test.ts give `aliases: []` and ids as answered: they hold. New: the address of the absorbed id, parted. | test | some 20 |

Nothing else in it compares an event's id with one that it wasn't answered: `id !== own` (`chooseSame`) and `linksAt(…, own id)` both hold ids that came through the door.
