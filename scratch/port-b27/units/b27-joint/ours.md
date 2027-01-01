# Port B's half of the next landing: for the folds

Held against the code of claude/sm-b26-joint at d631a9a4a2. Paths are under `packages/`. Rulings are numbered as they stand in the pull request's text. Sessions decided them, under Bob's delegation of technical questions; none of it is his words.

## An event recorded by mistake is withdrawn, and can be brought back (`nb4fhdsha`, `nr0fvfcn4`)

**Rulings**
1. **An event is withdrawn by what the member sees of it, with a reason, and not as a whole.** *Tradeoff:* a wrong event lives on for those who see another paper, until one of them withdraws it.
2. **Any member may withdraw it, colleagues' sources too, and any member who could see it may bring it back.** One cause, `event_withdrawn`, tells of both, once, to whoever could see what was withdrawn. *Tradeoff:* two who disagree can undo each other, and who brought it back stands only in the history.
3. **What rests on a withdrawn event stays and reads its day as not known.** *Tradeoff:* a law or an office's line has no day until somebody puts it right.
4. **No duty and no stage is called late because something behind it was withdrawn: it is undetermined, until a member puts right what it goes by.** So with what met it, its law, what displaced its law, and what measured it. One exception is accepted: a duty may turn overdue where a paper that the withdrawing member couldn't see says so; nothing tells them of that paper.
5. **An event that a source's row attests isn't withdrawn here** (`event_from_source`); the form says so beforehand and leads to saying what became of it. *Tradeoff:* of a wrong register no more can be said.
6. A law reads in force again at once when the vote that took it back is withdrawn. Its page tells by whom, when and why of each event that the law itself names (first or last day, an adoption, an override's end), **and not of that vote**, whose own page does. *Tradeoff:* who reads the law alone isn't told why it is in force again (`nt4h5t8z2`).
7. What was withdrawn before a split states nothing of the event split off; what is withdrawn after takes nothing from that one. An event split off before a withdrawal and joined again after it states no more what was withdrawn from the other, until that is brought back or the two are parted. *Tradeoff:* a true place or status may have to be stated anew.
8. An event lies no longer within one that the call saw and that was withdrawn. Who never saw the larger one reads as before.
9. **The old number of an act stays with the withdrawn event.** *Tradeoff:* to give it to the right event, the wrong one is brought back and joined into it.
10. **A payment dated by an event that was withdrawn has no day, and is dated neither by its period nor by a later event that it names.** The duty that it met is undetermined, and an amount of a debt stands in no row of its schedule (`no_dated_event`). Where another part is surely still to come, the duty is overdue as before. *Tradeoff:* the payment is matched or recorded anew where nobody brings the event back.
11. **A calculation that rests on a withdrawn event stays, and says no more that a duty was met.** One whose payments were told apart by such an event is stale, and the duty undetermined and not overdue, as each reader saw the event; only what was withdrawn since it was made counts. *Tradeoff:* it is made again.
12. **A stage is undetermined where its own item was withdrawn, or where it would be overdue only since one after it, or the one it was timed from, was.** A withdrawn item fills no stage, and a member can take it out. The measure of lateness calls no case late in an instance with a withdrawn item in the late stage, for everybody alike. *Tradeoff:* one such item leaves that instance's late cases untold until it is taken out.
13. **The daily scan raises no stage for whoever reads it undetermined so**, also where a paper hidden from them still gives the first meeting. For that it keeps by what each event was withdrawn and by what it stands; `eventWithdrawn` tells that when asked (`beside`), to be shown to nobody. *Tradeoff:* a package could misuse it; the scan alone asks.
14. **A determination's rule is marked as changed over the event itself and over one linked to it**, as a vote that took an adoption back. Who can't see the link is told nothing.
15. **A prepared case is judged again, with no cause told, where a withdrawn event of another project is linked to one that a finding rests on.** What the project's own sight sees is told as any move. *Tradeoff:* one judging more, which may find nothing.
16. In a finding it is a cause of its own, and the finding may read weaker. Under a determination it is `event_moved`, whose sentence now names it. *Tradeoff:* the reader opens the event to see which it was.
17. **Whoever sees no more of an event than what was withdrawn reads it by the id, the other ids, the old numbers and the links that it had then**, and is told of no joining, number or link made since: only who reads it by a hidden paper can have made one. Two that the same reader withdrew stay two. *Tradeoff:* who also sees the other event, or brings the withdrawn one back, can tell that somebody still saw it; and the larger event is named by the id that stands now where that one was withdrawn too and joined into a third (`na46ng2d3`).
18. **A duty's occurrence that a withdrawn event set off is gone, with its recorded changes, until the event is brought back.** A finding, a determination and a prepared case that cite it are marked or judged again; a letter isn't marked. *Tradeoff:* the lateness goes out of sight, which the next ruling tells beforehand.
19. **Before the act, the form lists the duties that lose what the event set off, and which of these are overdue or were last recorded so** (`startedByEvent`), all that the member sees, uncut. Beside an overdue one it says that this is a question and not that anyone broke a rule, and sends to the duty's page for its doubts. It gives no hint of duties that they can't see; where the list can't be read, it says that. Nothing is refused. *Tradeoff:* a member may withdraw an event without knowing that a hidden duty loses by it.
20. **The duty's own page doesn't say yet that an occurrence went so**, since that could tell of a hidden paper (`nh7r4h4vq`). *Tradeoff:* an old link reads that there is no such occurrence; the event's page says why.
21. **What met a duty before its event was joined with another counts on for whoever could see what was withdrawn of that event**, so that nothing is overdue for it.
22. **An amount tied to a withdrawn award or change order counts no more as committed, and is told apart.** *Tradeoff:* more may read as paid than was committed.
23. **Where the member still sees the event, its page says "Some of what was recorded of this event was withdrawn, as a mistake."**, under "What was put right". Neither sentence hints at anything hidden.
24. **An event that isn't there for the member is "an event", with a link, in a step and beside a duty**, hidden and withdrawn alike. *Tradeoff:* a hidden one's link leads to "holds nothing here that you can see".

**Where:** the two acts, `substrate/time/src/withdrawn.ts:33` and `:72`, and whom they tell, `:109`; what counts for a call, `substrate/time/src/events.ts:745` and `:758`; an event as it was at the withdrawal, `substrate/time/src/put-right.ts:47`; what a package is told when it asks, `substrate/time/src/handle.ts:134`; links, `substrate/time/src/relation-feed.ts:51`; laws, `substrate/norms/src/state.ts:171` and `substrate/norm-binding/src/state.ts:130`; duties, `substrate/obligations/src/came.ts:61`, `substrate/obligations/src/occurrences.ts:541` and its `event_withdrawn`, `substrate/obligations/src/force.ts:146`; what the form lists, `substrate/obligations/src/occurrence-at.ts:236`; calculations, `substrate/analysis/src/withdrawn.ts:27` and `:55`; debts, `substrate/money-sums/src/contract-money.ts:208`; stages, `substrate/calendar/src/progressions.ts:638` to `:673`, and the measure of lateness, `substrate/calendar/src/lateness.ts:178`; determinations, `slice/determinations/src/spelling.ts:51` and `:58`, `slice/determinations/src/moves.ts:91`, `slice/determinations/src/stirred.ts:115`; a prepared case, `slice/case-checks/src/moved.ts:364`; the page, `ui/subjects/src/timeline-withdrawn.ts:92`, `:166` and `:190`; a rule's page, `ui/subjects/src/standard.ts:147`; beside a duty, `ui/subjects/src/due-met.ts:88`.

**What the code does NOT do:** it withdraws no event of a public register. It tells no reader of a duty's page or of a law's page alone that what is missing went with a withdrawn event (two notices). The form lists duties, and no determination or cure. No screen parts two joined events, so the form can't send a member there first. `slice/counsel-packets` doesn't know the cause yet (`n8ggec39y`).

## An overdue stage is told by the day that each member reads (`n370tc324`)

**Rulings**
25. **Of an event whose day is given by a paper that not every member sees, the scan keeps each day that somebody else reads, in the order in which the papers govern; each reader is judged by the first whose paper they see.** *Tradeoff:* one read more for each narrower sight.
26. **Where the paper cited was found not to give the day, whoever sees no other paper that gives it reads the event with no day**, in what is raised as in the instance.
27. **What was raised ends at the next scan that finds the stage, as that reader reads it, timed from an event placed before, or overdue no more:** something they see was placed in it or after it, it was excused, something they saw was withdrawn, or the progression has it no longer. Who can't see what was placed is told as before. *Tradeoff:* up to a day passes; where what was placed is taken out again, the stage is told anew.
28. **A position in the feed given before stays good when another paper that gives an event's day is shown to its reader later.** *Tradeoff:* where that paper first dates an event placed earlier, the position is refused, as before, and they read from the start.

**Where:** the days by sight, `substrate/calendar/src/sights.ts:76`; what the scan keeps, `substrate/calendar/src/observed.ts:248`; what a call is told, `:448` and `:484`; a stage dropped from the progression, `substrate/calendar/src/scan.ts:186`.

**What the code does NOT do:** what was raised before this is read as it was until the next scan, within a day. No package reads this feed yet.

## A paper added later opens no match made before it (`nzt0a6de7`)

**Rulings**
29. **A match, its reason and its event are read by whoever sees, or saw, a paper that the event already had as the match was made; so of the event that met the duty and of the one that set it off.** To anybody else the match isn't there at all, since a "met" that nothing explains would tell of something hidden. *Tradeoff:* who sees only the later paper reads "Overdue" until somebody matches the duty anew, as anybody may by what they see. The page says so truly: "nothing that you can see here meets it", to everybody alike.
30. **The first papers of an event count for always**, and a later one from the moment before its second, since a match is kept to the second. So whoever sees all papers loses nothing by one that is added, joined, withdrawn or removed.
31. **A split alone changes that, for everybody:** once the paper that an event was matched by is split off as another happening, nobody reads the match on what stays, and the duty asks again. Else it would open to whoever sees only the later paper. *Tradeoff:* a duty that was met reads "Overdue" until it is matched again (`ngmcxzp3d`). No screen splits events yet.
32. **Whoever saw a paper that was withdrawn, or is gone, keeps what they had by it.**
33. **A match is answered with the id that its event stands under, and with no other's;** of an event of which the reader saw only what was withdrawn, with the id that it had then (ruling 17).
34. **Whoever sees only the event that was joined into another, and matches by it, has their match still once the two are parted.** *Tradeoff:* whoever sees only the other reads the duty from then on as if nobody had matched it, as with the event that sets a duty off.
35. **The recorded changes are told apart by every limit by which a match is read**, of documents gone since and of the event that set the duty off too. Else a later reader would be told "met" once the first paper was expunged. Nor does the note that something was removed tell of a match from before the reader's papers.
36. **`standsOn` names a paper that each of the two events had as it was matched**, also where nothing was joined, and of a match taken back that stood over an earlier one.

**Where:** since when a paper counts, `substrate/time/src/ids-seen.ts:39` and `:82`; whether a call knew an event as it was matched, `substrate/obligations/src/event-keys.ts:59`; which matches count, `:81`; the id answered, `:68`, and written, `:160`; what must be seen to be shown it, `:108`, asked at `substrate/obligations/src/stands-on.ts:173`; the note of what went, `substrate/obligations/src/matched.ts:26`; the recording pass, `substrate/obligations/src/transitions.ts:143`.

**What the code does NOT do:** Explore's "met by" still shows a match to who doesn't see the event that set the duty off (`n2b587d4h`): the match keeps only a digest of it. It asks nothing of when a figure got its paper, where the match names a payment. It changes rulings 88 and 89 of pull request 1451 in this: what was matched since a joining, too, is asked by the papers that the events had then.

## A day that a later look didn't find in its paper stays so (`nfaek133w`)

**Rulings**
37. **What the daily look finds of a day is kept with the date, and holds where it can't be told now.** A plain "it isn't there" is kept, a plain "it is there" lifts it, "can't be told" changes nothing. What the text says now still goes first. *Tradeoff:* what changes and is gone again between two looks is missed.
38. **Only the unattended look writes it, by the whole record's eyes, and no read does.** *Tradeoff:* a member may have been told "not found" an hour before.
39. **It is kept for that date, and told to no other that cites the same words**, since that could tell that a hidden project cited the day; but the same passage and day stated again on the same action keep it. *Tradeoff:* the same words are asked of once for each date.
40. **A plan's round goes, once a day, to each plan not closed with a date that cites a passage.** *Tradeoff:* one look a day, also where the option was declined or done.
41. **The look at an action's dates is counted from the last look**, and no longer from whenever the scheduler last asked. *Tradeoff:* a small write each time.
42. **Of a paper that the record holds no more nothing new is kept:** there the day counts as not found, whatever was kept.

**Where:** an action's dates, `slice/action-dates/src/consumer.ts:86` and `:103`, kept in `slice/action-dates/src/tables.ts:52`, read at `slice/action-dates/src/held.ts:54`; a plan's, `slice/plans/src/option-dates.ts:200`, its round `slice/plans/src/consumer.ts:181`, kept in `slice/plans/src/tables.ts:111`.

**What the code does NOT do:** what stays open as `nfg5my6xm`, each untrue only once a paper found to lack the day can't be read any more: a date told already on a team with none to come, whose next look may be far off; a date recorded as met, which can read "Met late"; a date of an action that ended; and a date first put on an action while its paper can't be read, though the plan knew.

## A document's page, the queue and the held captures (`ngyb7d5hc`, `n4364a34g`, `nyhqzt57m`; parts of `n5q042jw6`)

**Rulings**
43. **A receipt is drawn only where something was done.** An act that answers item by item and did none is shown as refused: each item with its reason, no "Recorded by", what was typed stays, no next step is sent. One rule in `ui/shell` covers handing over, sharing, opening, reading again, discarding, and setting aside or marking done.
44. **What a member made is told as made** (`y8kt8x`): "because a member made or got it in person". Where it can't be vouched for, nobody is sent to a publisher; the same file may be added again with a B if others could compare it with what it shows, kept to the same projects. The B vouches for nothing. *Tradeoff:* the sentence tells of a way to a better grade.
45. **A photo stands on its own document's page**, before its text, for whoever reads the document. A JPEG that no program here decodes says so, with the way on; another picture that can't be drawn leads to its file. *Tradeoff:* where nobody tried to read a JPEG, the page can't know this.
46. **After "Look now" the page asks again how the source stands**, every 45 seconds, and says while a look that the member may know of isn't settled. A watch whose last look found the same says "Unchanged".
47. **A project that a document is kept to is a home of its items**, as far as the reader sees the project. That there are others isn't said. The routing of tasks goes by the projects that cite, as before.
48. **Nobody is asked who issued what a member made.** The receipt tells: "I made it myself" is the route `in_person`; what was handed over, sent or downloaded is asked about as before. Tasks made before stay. *Tradeoff:* through the op, `in_person` may also be said of what was obtained in person.
49. **A held capture says that a later state can't be told only where a member read figures in it** that still stand. It looks through 200 stated readings of each row; past that, it says that it can't be told. *Tradeoff:* up to 25 small reads for a page of the list.

**Where:** receipts, `ui/shell/src/acts.ts:160`; what a member made, `ui/document/src/standing.ts:359`, `ui/intake/src/held.ts:189` and `ui/feed/src/tasks.ts:357`; the photo, `ui/document/src/pictured.ts:21`; after a look, `ui/document/src/document.ts:99` and `ui/document/src/versions.ts:92`; a project as a home, `app/plane/src/above.ts:216`; held captures, `ui/intake/src/later.ts:47`.

**What the code does NOT do:** files that come out of a ZIP are asked about as before. Of a document removed for good the page still says that there is none (4-15 of `n5q042jw6`, waiting for a design). Areas to cover are still asked for of a photo that can't be drawn (3-9), and a refusal by a litigation hold doesn't lead to the hold (4-4).

## A question, the settings and the Money trail (`nefa6r4ma`, `nfcx4qwyt`; parts of `nsexq9g6s`)

**Rulings**
50. **A question's themes are those in which a member placed something that it cites.** One that is only proposed is a hunch and isn't shown there (`zkyqpz`). *Tradeoff:* a proposal is seen on the document's or the theme's page alone.
51. **A question leads to "Plan what to do"**, whatever its state (`dp99nh`, `k78vkr`): a link to the plans about it, where one is opened. Who may not plan reads "Plans about this question". *Tradeoff:* one press more.
52. **Opened from no project, a question tells a project's owner where a check is asked for**, with a link for each project that they own and that draws on it. Who is known to own none is told nothing.
53. **"Who sees this" begins as "members only"**, the default that `8b7npp` names and `jszacq` allows; the public page changes by its own act alone.
54. **Two figures of two different days are never offered as one amount**, as the act always refuses them; nor, among figures picked in the table, those of another kind, phase, stage, currency or stated way of counting. Longer periods, sides and adjustments stay offered, since the page can't tell; there the act may refuse, and says why.

**Where:** themes, `ui/question/src/relies.ts:182`; the plan, `ui/question/src/question.ts:59`; the check, `ui/question/src/doing.ts:503`; who sees it, `ui/settings/src/identity.ts:85`; the two amounts, `ui/subjects/src/money-states.ts:129` and `ui/subjects/src/money-figures.ts:609`.

**What the code does NOT do:** an event recorded later can't be tied to a figure already read (1-5 of `nsexq9g6s`, open).

## The letter's screen (`nbpaxtmm3`)

**Rulings**
55. **A letter and a template are drawn with what filled a blank marked and an open one as "[UNFILLED: How to reach your team]"** (`xqks2a`); what is withheld or was removed says so. The fields where a member writes keep the braces and say what they are. *Tradeoff:* the letter above "Change the letter" shows what is kept and not what is being typed, and says so.
56. **One reason is true of both cases:** "because the words that were approved weren't found in the document sent, or couldn't be looked for there". *Tradeoff:* which of the two isn't told.
57. **"Add it to your team's record" stands beside the sentence that asks for it**, for the action's project, in another tab, so that what was typed stays.
58. **No language is filled in for a letter.** `jszacq` allows a default only where an entry names it, and `xqks2a` says "Never invent or default a value". *Tradeoff:* a team that reads English alone still picks it each time.

**Where:** `ui/action/src/text-parts.ts:158`; the way to Add, `ui/action/src/holding.ts:88`; the fingerprint, `ui/action/src/outgoing.ts:208`.

**What the code does NOT do:** a counsel packet's briefing keeps its braces, as its file does. `nbpaxtmm3` stays open for the language alone.

## People of one name, where a member chooses somebody (`ngzzwgsts`, `n8dcah9sm`; part 6 of `n5q042jw6`)

**Rulings**
59. **Wherever `ui/action`, `ui/matter` or `ui/document` lets a member pick somebody by name, `ui/apart` is asked and nothing of the page's own:** beside each who shares a name stands what tells them apart, as far as the reader may see, and beside the one chosen too. Where that can't be read, the page says so. Nobody is chosen for the member. So for whom an action speaks to, copies, partners, whose signature is recorded; whom a harm reached, whose money a figure is of, whom an option addresses, who owes a duty; and whom a passage names.
60. **What tells the chosen one apart is asked at each drawing and never kept with the choice,** since kept it would show one member what another may see. *Tradeoff:* two to five small reads more.
61. **In a form the names are plain words that lead nowhere,** since a link would leave the form with what was typed.

**Where:** `ui/action/src/choosing.ts:269` and `ui/action/src/told-apart.ts:13`; `ui/matter/src/told-apart.ts:13`, used by `plan-whom.ts`, `harm-making.ts`, `figure-from.ts` and `plan-laying.ts`; `ui/document/src/picking.ts:180`.

**What the code does NOT do:** three places tell nobody apart yet: whose duty it was, as an act is set beside its rules (`ncxmcpcwh`); the ticks that a person is meant, in seven packages, and the list of matches in `ui/document` (`ngg1kns3a`); and somebody already recorded on an action, a harm or an option, who stands by the name with a link.

## What goes by a withdrawn event: a cure, a harm, a letter's day (`nk9g4vhhm`, `ns8pmm8jj`, half of `ndepy6ha9`)

Comes: claude/sm-b26-cure isn't joined yet.

## Asked of Arch: the folds

1. **A new rule beside `c8rw4e`**, for events: "An event recorded by mistake is withdrawn by a member, with a reason, by what they see of it. It stays, marked so, and counts for nothing, and any member who could see it may bring it back. What rests on it stays and reads its day as not known. An event that a public register's row attests isn't withdrawn; what became of it is said."
2. **A new rule beside `0f52ww`**: "No duty and no step is called late because something behind it was withdrawn as a mistake. It is undetermined, with that reason, until a member puts right what it goes by. An occurrence that a withdrawn event set off is gone until the event is brought back, and the member reads before the act which duties lose by it." The accepted exception of ruling 4 belongs beside it.
3. **`e9kx2j`** (Timeline): add to its acts "Say that an event was recorded by mistake, with a reason; Bring it back"; and to what it must show: "of an event that was withdrawn, what the member could see of it, by whom, when and why".
4. **`nee22w`**, at its end: "A paper added later opens no match made before it." Its third paragraph already has the joining; "Whoever sees nothing of one of the two events" there holds as it stands.
5. **`s9p9w3`**, first paragraph: in place of "That the passage didn't give the day as the date was stated is kept with the date, and holds wherever that can't be told now": "That the passage didn't give the day, as the date was stated or at a daily look since, is kept with the date until a look finds that it does, and holds wherever that can't be told now".
6. **`q9dbj2`**, at its end: "None is made of what a member says they made or got in person, which is original evidence and no capture of a published document (`y8kt8x`)."
7. **`ne7r9a`**, at its end: "An act that answers item by item and did none of them has no receipt: each item says why it was refused."
8. **For Arch to settle:** whether an entry names a default for a letter's language (the member's own, or that of the team's place), which `jszacq` asks for and `xqks2a` forbids today (ruling 58).
