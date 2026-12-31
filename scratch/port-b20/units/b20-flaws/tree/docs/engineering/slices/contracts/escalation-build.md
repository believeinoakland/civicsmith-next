# `slice/escalation`: the design before the code

24 December 2026, material for dividing the package and for its builders (harvest map §6 items 482, 497, 528). Read: the contract whole, its canon, `escalation.md`, the items used of the packages beneath, `slice/plans` above, and the designs beside this one. This package never had code; nothing was run.

**In short.** One small package. Ten facts need one holder (§1), four things a table (§2). Of thirteen points of the contracts (§5), eight must be settled before code, and three may be Bob's. The worst: an escalation whose breach turns out to be none can't be ended, though the canon says it can; an answer nobody judged can be passed over for good; a filing sent the day before it is attached never counts; and a case would publish that the team attached a lawsuit it hasn't sent.

## 1. Facts asked for in more than one place

Everything is read under the caller's sight; nothing worked out is kept.

**F1. May this call read this escalation, and act?** `escalationFor(ctx, id) -> { reads: "sees" | "opened", row } | unknown`, the only door to escalations, acts and declines. `sees` is the record's restriction to the determination's project; `opened` is `registerOpened`'s answer, for looks alone, never of a counsel matter's, `null` being closed; `tellsOfSource` is asked for each act's words and each thing named. Acts then ask session, contribute, joined.
- *Never* a position code before sight; a list, page place or refusal that differs because of an escalation the call can't see.

**F2. What is this breach's line?** `lineOf(ctx, determination) -> { first, latest, all }`: back by `supersedes`, forward by `standing.by`, all of one project. `first` never changes, so **escalations and declines are kept under it.**
- *Asked by:* `AlreadyEscalated`, `BreachEnded`, opening, declining, reopening, `whetherEscalated`, lists by a determination, `escalationsOf`, `NotOfThisBreach`, `context`, `OpeningFacts.actions`, F3, the timeline.
- An ended escalation follows no more: it keeps the determination it ended on.
- *Never* two determinations of one line compared by their ids.

**F3. Which norms does it pursue, and how is each now?** `normsOf(line) -> { norm, portion, now: "broken" | "compliant" | "unclear" | "undetermined" | "not_judged" }[]`: every norm that a determination found broken (`determined`), from the one it was opened on to `latest`; `now` by `latest` alone.
- *Asked by:* `ExitShown.norms`, `ComplianceNotRestored`, `NormNotPursued` (an attachment names one that `latest` found broken).
- *Never* a norm dropped in silence because a new determination leaves it out: it isn't restored until one judges it.

**F4. May this call see an attached action?** `attachedFor(ctx, escalation) -> { seen, withheld }`, over `actionOf`. Every id of an action, entry, date or judged reply goes out through it: page, history, F5, F6, items, `already_attached`, timeline, published record.
- *Never* which or how many; `lacks: attached_action` without `withheld` where one was left out.

**F5. Which replies wait to be judged?** `unjudged(escalation, seen) -> entries`: standing, the addressee's own words (`slice/action`'s A4), on an attached action, and looked at in no evaluation (C2). The addressee may be a court or council. *Asked by:* the edges back to `response_evaluation`, `not_unanswered`, the page. *Never* an instant compared instead.

**F6. Is a move's condition met, by what, since when?** `edgeOf(escalation, from, to, seen) -> EdgeShown`, over T2: page, item, `answerStage`, and plans through `readEscalation`. *Since:* the day of the earliest fact that still meets it, but never before the day the stage was entered. *Never* a stored "met"; an answer where a read under it failed: the whole read refuses.

**F7. What does it want before it ends?** `exitOf(ctx, escalation)`: F3, the cures standing for `latest`, `consequencesOf`. The page and `endEscalation` share it. In the transaction `breachEnded`, which answers at once, is asked too; where they differ, `escalation_moved`.

**F8. May this act be in a published case?** `publicOf(act)`: public by T4; no counsel matter's; an attachment only by action's `mayGoOut` and of the same project; the determination resting on nothing still held (C5). The timeline shares T4 and judges by the call's sight.

**F9. Who is this with?** `withWhom(escalation, by)`: who took it up last, else who opened it, while joined; for an item, the first who joined also the project of what met it, else the active owners who did, else nobody yet (C8).

**F10. Whose words, and are they gone?** One row for each act's reason, and no copy. The record's note on a change of state gets a fixed sentence, since nothing expunges it; items, timeline and published record hold no words.

## 2. What goes through several states

**T1. An escalation.**

| From | By | To | Refused |
|---|---|---|---|
| none | `openEscalation` | open, at `documentation` | one of the line is open or suspended; one ended on this very determination |
| open | suspend | suspended | `pursuit_not_so` |
| suspended | resume | open, same stage | `pursuit_not_so` |
| open, suspended | stop | stopped | `escalation_over` |
| stopped | reopen | open, same stage | `pursuit_not_so`; the two of opening |
| open, suspended | `endEscalation` | ended | F7 |

- Nothing leads out of `ended`. What restored each norm is kept with the act, and what is undone later (a cure ended) changes nothing here. A determination that replaces the one it ended on is a new one, and may be escalated.
- The record's machine carries these four, ending as one that binds; the stage is a row. One transaction writes both.

**T2. The stages** (`0r1tpf`, `ksjztj`). Only `answerStage` moves one, only while open.

| Edge | Met when | Lacks |
|---|---|---|
| documentation → notification | `latest` is live and broken | `live_determination` |
| notification → clock | an action attached there has a sending, whenever sent | `attached_action`, `sending` |
| clock → response evaluation | after that sending: the addressee's reply; a recorded silence; or a date they owe on it reads `overdue` | `reply`; `stated_date`, `date_of_theirs`, `date_uncertain` or `date_passed`; `no_reply_owed` |
| response evaluation → legal tools; it or legal tools → political accountability | the evaluation in force finds other than `complied` | `evaluation`, `found_short` |
| legal tools → sustained attention | something was sent under an action attached there (C3) | `attached_action`, `sending` |
| sustained attention, political accountability → response evaluation | F5 isn't empty | `reply` |

- `latest` finds no breach: no edge is met, each lacks `live_determination`. It reads undetermined: only the first.
- *After that sending:* the reply answers it (action's A5), or came that day or later. Only `replyOwed: false` bars time; `null` doesn't, since a member stated the date.
- Attached stays attached, whatever becomes of the action: its dates and replies count.
- *Evaluations.* In force: the latest, made since `response_evaluation` was last entered, wherever the escalation stands now; none is edited. `none` needs F5 empty, and a silence or `overdue` date on a sending that nobody answered.
- *No way out by itself:* only a new reply leads on from `sustained_attention`. The canon has it so.

**T3. A decline.** *Of a stage:* kept with its edge and the facts that met it. It stands while one of them still does: the proposal stays with its age, the To-do is gone. It falls when none does (an entry taken back, a new round), and a later meeting is told again. *To escalate:* stands until a later one, an opening or a reopening.

**T4. What each act sets off:** `effects(act)`, read by the writer.

| Act | Public | Moves `seen` | To-do |
|---|---|---|---|
| opened, advanced, reopened, ended; stopped, as `stopped_pursuing` with reason `null` | yes | yes | by F6 |
| attached | by F8 | no | by F6 |
| evaluated, suspended, resumed | never | yes | by F6 |
| stage declined | never | no | ends |
| taken up | never | no | addressed anew |
| declined to escalate; expunged | never | no | none |

**What a copy put back knows:** everything but the salt of `seen`, so pages are read once more. Nothing is derived, no rebuild is needed, and the acts' order travels, so no position is given twice.

## 3. One spelling

- **A breach:** the first id of its line. **A norm's portion:** the parsed path; the whole norm and a portion are two. One key function for F3, attaching and the exit.
- **An office:** the live entity at each comparison, kept as given. **A profile's office:** `seededOffice(...).rule`, its entry and its profile both, since another place's office may have the same role and body, and never a name; one not seeded is `undetermined`.
- *Elected* comes from the profile alone. *Oversight* comes from a line `oversees` held on the day, to the office that acted and not to its body; else the profile. A read cut short is `undetermined`, never "no line".
- **A day:** the team's; whether a date passed is action's word. **An act's id** says its package.

## 4. Where two acts meet

Every act: read and judge (this may wait), then in the transaction read again without waiting, compare, write.

| Pair | Must come of it |
|---|---|
| two openings, or one and a reopening | one lands; the other `already_escalated` |
| an opening, and a decline to escalate | opening first: `already_escalated`; second: both land, the opening governs |
| an opening, and `supersede` or a determination falling | judged inside by `breachStands`: refused, or opened and followed |
| two members advance; an evaluation, and a move; an end, and a stop | the second `escalation_moved` |
| two decline one stage | both land |
| advancing, and the entry that met it taken back | judged inside: `stage_not_proposed` |
| evaluating, and a reply arriving | `escalation_moved` if the caller sees it (C2); else it lands, and the reply stays unjudged |
| attaching, and a move | attached at the stage that stands in the commit, its rules asked again |
| ending, and a cure ended, a part added, or `supersede` | judged inside: refused, or ended first, for good |
| expunging, and any act | none writes back words it read before |

`EscalationSeen` is salted, over the stage with its entry, the state, the evaluation in force and, for `evaluateResponse` alone, the replies shown. It covers nothing withheld.

## 5. What the contracts contradict

**Settle C1 to C8 before code.** New codes go to `edge/words`.

- **C1. Possibly Bob's: a breach found to be none can't be ended.** `s0wwq3`: the escalation "stands until a member ends or stops it". But nothing the old determination recorded of harm goes over to one that finds no breach (`determinations-build.md`, T3): `consequences` reads `none_recorded`, which refuses the end, and the zero part that `v2vz12` asks for is refused as `not_a_breach`. *I recommend:* where `latest` finds every norm pursued compliant, the second condition falls away: `consequences: AllAddressed | "no_breach"`, and `EscalationListed` *adds* `ended: "restored" | "no_breach" | null`, so that no page, plan or case says that something was put right. *Cost:* two endings to explain. *Otherwise* it can only be stopped, and `s0wwq3` loses "ends or". One found `unclear`, or not judged, can only be stopped either way.
- **C2. An answer can be passed over for good.** `EdgeShown`: "the office replied … later than the latest evaluation". Where two replies wait and one is judged, or one arrives while the member writes, or they can't see one, the other is earlier than the evaluation and proposes nothing to anybody. *Should stand:* "a reply that no evaluation looked at; each keeps which replies its member was shown". `evaluateResponse` *adds* `seen` and `EscalationMoved`. `EscalationShown` *adds* `unjudged: readonly EntryId[]`, since "the page says that the new reply waits" and no field does, and `inForce` on each evaluation, which can't be told from `stageSince`.
- **C3. What was filed before it was attached never counts.** `ksjztj`, `EdgeShown`: "counting only what was sent since stage 5 was last entered". Who files on Monday and moves and attaches on Tuesday never reaches `sustained_attention`. *Should stand:* "under an action attached since stage 5 was last entered, whatever was sent; under one attached earlier, only what was sent since". The rule was the session's own (372 (12)), so a fold mends it.
- **C4. A case would tell of what is only planned.** `escalationActs` leaves out attachments that are confidential or another project's, not of an action never sent. `mdzrps`: "outward acts only: never the plan's deliberation". *Add* "or of which nothing sent stands": action's `mayGoOut` (its A7).
- **C5. A case would tell of a breach not yet public.** The source gives all "the project's escalations", those of a determination on a held finding too; "nothing of it is public" (`m6s7s4`), and determinations leave such a one out. *Add* "nor anything of an escalation whose determination rests on a finding not yet published".
- **C6. Reads that must answer at once.** (a) `determinationOf`, as `determinations-build.md` C4 has it, is enough. (b) An attached action's entries and dates come by pages and promises (`correspondence`, `clocks`); inside a transaction one can't ask that *no* reply came. *Add* to `slice/action`, beside its `entryOf`: `courseOf(actions, ctx, action) -> Outcome<{ entries; dates }, ActionUnknown>`, at once and whole, those taken back with it, dates without `toldBy`. (c) `EscalationStart` lacks `jurisdiction` (the team's day), `entities` and `time` (merged offices and events).
- **C7. The published record must tell that it moved.** `case-preparation-build.md` C5 (b) wants `{ read, movedAfter }` of action, whose record holds these acts too; `action-build.md` doesn't take it up. *Should stand:* `OutwardActSource` is that pair. Here `movedAfter` goes by public acts and determinations' feed; attached actions are action's to tell.
- **C8. An item asks another member's sight.** `ESCALATION_ITEMS`: "the first of these who … may see what met the condition". No reader tells what somebody else may see; `JoinedReader` tells whether they joined. *Should stand:* "and takes part in the project of the action that met it, if it has one".
- **C9. Possibly Bob's: what restores compliance.** `v2vz12`: "a live compliant determination, recorded after it opened, exists of the same act or of a curing act". (a) *Same act:* a second determination beside the one that still finds the breach would end it, the two contradicting each other. Read it as the one that took its place. (b) *After it opened:* a cure standing already at the opening never counts, and a second is refused (`cure_stands`). Read it as made after the breach's own determination. *I recommend* both: (a) is stricter than his words, (b) looser. `OpeningFacts` *adds* the cures that stand.
- **C10. Possibly Bob's, small: a To-do for the step just passed over.** Whoever moves from evaluation to legal tools is asked at once about political accountability, on the same evaluation. *I recommend* that the page shows it and no To-do does until a new evaluation. At stage 4 the two proposals make one item.
- **C11. The record's flag.** `startEscalation`: cites both, "so that whatever moves either flags it". Superseding and falling aren't among `aef3q8`'s events, and no act here clears a flag. *Should stand:* "It cites its determination; how that stands is read anew each time." Attached actions are named in rows, not by edges, or one of another project would show in the record's own reads (`filings-build.md`, C6 (f)).
- **C12. Withheld and removed look alike.** `Written` *adds* `removed: boolean`. `OpeningFacts.act.event` and the line in `OfficeStanding.by` may be out of sight: `null`. `EscalationAct` and each norm of `ExitShown` *add* `withheld`.
- **C13. Small.** (a) `changePursuit` *adds* `BreachEnded`, which reads "ended on this determination". (b) `whetherEscalated` counts reopenings, or one reopened after a decline reads "declined". (c) `NotOfThisBreach`: "on no determination of its line". (d) An actor "whose office is not held" (`ksjztj`) can't occur. (e) The hold on a decline's words is asked of the determination; several acts are several commits, every hold asked first. The feed gives `over`, and `next` as `action-build.md` C3 and C4 say. (f) `TimelineItem.id` is a record's id, and an act's isn't: the escalation's.

**Canon.** C3 rewords `ksjztj`; C1 and C9, if so decided, `v2vz12`. `62dj9f` (with C4 and C5) and `vgb53y` are provisional: settle both.

**Known faults, notices, `OWED.md`:** none of its own but the words in `edge/words`.

**Users.** `slice/plans`: `MatterStands`' `ended` must not read as put right for `no_breach`. `slice/action`: C6, C7. `slice/determinations`: nothing beyond its own C4 and C5. `OpenedReader` and `DemandKindReader` come from `slice/project-stances`.

## 6. How it is divided for building

**One package:** 48 KB, some 54 after §5; page, moves and exit all read F2 to F6, so no line is clean. By a workflow of two writers in line.

| Part | Holds | Source, KB |
|---|---|---|
| 1. The record | F1 to F3, F7, F10, §3, the wrap of an act, T1, T4; opening, declining to, taking up, ending, expunging, lists, history | 60 |
| 2. The stages | F4 to F6, F8, F9, T2, T3; attaching, evaluating, `answerStage`, the page, items, public acts, timeline | 65 |
| 3. Joining | `edge/words`, `app/plane` | small |

About **125 KB of source and 90 KB of tests** (a guess from its neighbors). **Order:** §5, read against the whole contract by somebody who didn't write it; 1; 2; 3. **Beneath it first:** the code of determinations and action, with C6; T1, T2 and F3 can be written before, on stand-ins.

**For the research first:** whether a decline's row may name another package's determination as its bundle, for the hold's answer; what the record keeps of a transition's reason; whether live entities and events are read at once.

## 7. The tests worth writing first

1. **T2 walked:** every pair of stages in every state; each edge by each of its facts, and each `lacks`; then two rounds through 4, 5, 6.
2. **T1 walked,** with one and with two escalations of a line.
3. **The line,** replaced by one that finds the same, more, fewer, compliance, `unclear`, or leaves a norm out: F3, exit, refusals and lists after each, and after an end.
4. **Two readers,** one of whom can't see an attached action, over every answer, refusal and item; a third who can't see the project answers as in a team without it.
5. **F5:** two replies and one judged; one arriving in between; one hidden from who judges; one taken back.
6. **Dates:** pending, uncertain, passed, met late; no reply owed; nobody having said.
7. **F8:** never sent, taken back, confidential since, counsel's, another project's; held, then published; `movedAfter` for each.
8. **T3:** declined, a second reply, the first taken back; the To-do after each.
9. **The pairs of §4,** and expunging a word in every reason, with and without a hold.

## Decided by the coordinator (Port #11, 24 December 2026)

- **C1 and C9** are built as recommended, under item 494, and asked of Bob (on `pra5kr`, whose words C1 widens).
- **C10** as recommended, under items 208 and 243: the page shows it, and no To-do does until a new evaluation.
- **C3's rewording of `ksjztj`, and `62dj9f` and `vgb53y`,** are folded before its code.
