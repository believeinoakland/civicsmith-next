# Paper: 1261 in slice/counsel-packets (neyk2314k, nrx31hdpd, nzwg3fyp6) and slice/assistant (n617azccf)
By reading alone, at main b01b11a74; no test was run. "Told all" = the call may see all that the run had read by then (`proposalsTold`). What I didn't check is marked UNCHECKED, and listed at the end.

## 1. Fields in which a machine may send text (`proposeTheory`, the only op that takes a proposal; `theory` in src/declare.ts)
| Field | |
|---|---|
| project | held: `projectFor` puts in the run's own project or none, whatever was sent |
| about.*.determination, about.*.question | held: each seen by the call (`mattersOf`), else refused |
| norms.* | held: each seen (`normsOf`) |
| says, remedy | free W: they are what is proposed (`remedy` may be null) |
| why | free B |
| request (envelope) | read by `parseProposed` (its form there UNCHECKED) |
`THEORY_FREE_WORDS = freeWordsOf<TheoryProposal>`: whole says, remedy; beside why. Exported beside the op. `says` is never blank, so whoever isn't told all is told no theory of an AI's at all (reading 10).
A machine's `why` may be a text of nothing (now `spelled` refuses it as `text_malformed`): only for `ctx.class === "assistant"`; blank is kept as "". A member's stays refused; a blank `says` too.
slice/assistant takes no proposal here: a find is its own. `how` is an AI's words, `bears` a closed code, `found` held to what was read (`findsIn`).

## 2. Every place that tells
One new function, `theoryTold(eyes, row)` in src/theories.ts, replaces `proposalSeen` everywhere. In turn: project and all it names seen (as today); the packet that took it known; words held; `proposalsTold` (made once for each `Eyes`, lazily; `Eyes` is made anew in each transaction).
| Place | Today | After: told all | After: not told all |
|---|---|---|---|
| `openTheories`, open | all who see what it names | same | the theory isn't there |
| the same, `aside` | the same, with who, when, why | same | not there; but one taken since, see section 3 |
| its position `after` | any seen by its names, words or none, even one that a hidden packet took | one that the list would tell | answers [] as for an id never held |
| one whose words went, as a position | a place | a member's: a place, if seen. A machine's: a place only to who is told all | none, before and after alike |
| `setTheoryAside` | `capability_missing` comes before "its words are gone" | same acts | `proposal_unknown`, asked before the capability |
| `assemblePacket` naming it, not yet its packet's | `proposal_unknown` if not seen | same | `proposal_unknown`; judged again in the transaction |
| `assemblePacket` naming one its packet has | goes by the packet | same | same: the words are the packet's, and no word of the proposal is told |
| `expungeFromPackets {proposal}` | whoever sees the names may remove | same; repeated after a stop it is accepted | `nothing_there`, before ground and hold are asked. A machine's goes by "told all" alone, words or none, so that the answer doesn't tell whether any stood |
| `expungeFromPackets {act}` | takes along what its theories were taken from | same | same: with the member's own words, by one hold and one answer, which tells nothing of it |
| `packet_moved` (`readAs`) | changes also when a proposal the packet took lost its words | goes by the versions' acts alone (section 9, 4) | the same |
| `readPacket`, `packets` | a taken theory in the packet's own words, `machine`, `by`, the proposal's id | unchanged | unchanged: the words are the member's; the id answers nothing; `why` is nowhere in a packet |
| `packetsExpungedUnderHold` | ids of packets, ground, who | one line more for each proposal the forgetter took under a hold, `over` and `project` null | internal |
| a copy | proposals never travel; `removed` travels with the proposal's id | unchanged | |
| the run's count of proposals (slice/assistant) | counts it for whoever sees the names | same | not counted, by `free` in app/plane |
| ui/action (making a packet), ui/projects (set aside) | through `openTheories` | same | nothing there; no count beside it |
"Told all" without words is asked by `proposalsTold` of a proposal with any text for `says`.

**The file for the lawyer** (`outsideOf`): matters, chronology, norms, exhibits, deadlines, organizations are the record's, read anew by the exporter's sight. `counsel`, `why`, statements, briefing: a member's, by a version's act. Stake and blanks: the action's, looked through again. Theories: what a member put in the packet, with `machine` and no name, no proposal's id, no reason of the AI's, and not that one was set aside. So no word that is still an AI's leaves in it, and nothing in it changes. A theory taken from an AI may rest on something the exporter can't see; by readings 5 and 8 it is the member's, and whoever sees the version whole reads it already. That nobody is told so is item 1261's last step, for every package. A `drafted` mark goes out with a draft's opaque id, as today.

**slice/assistant**
| Place | Today | After |
|---|---|---|
| `Find.setAside.reason` in `finds`, `setFindAside` | null for everybody who can't see all the run had read, its writer too | its writer always reads it, wherever the find is told; others as today. `wordsTold` gets the find's row and the caller |
| `findsAgainst` | leaves the whole find out for whoever can't see all | unchanged ("wherever it is told at all") |
| `expungeFromAssistant {find}` (`judge`, src/expunging.ts) | **whoever sees the question and what was found removes `how` and `why`, though told neither** | `nothing_there` unless all the run had read is seen, or the caller set it aside and their reason stands. Judged before the hold. A fault against the rule, though its notice doesn't name it |
| item `find_offered`, list, position, `bears`, false alarms | codes and figures; positions sealed | unchanged: that something was found goes by what it names |
| a letter's file gave way | `how` null, why told | unchanged |
The rest of 1261 looks met there but for the removal by id: finds, items, counts of proposals and `findsAgainst` were read. Its other files (answers, drafts, standing questions, looks) are UNCHECKED.

## 3. Acts, and what is a member's own
| Act | After |
|---|---|
| take into a packet, as proposed or changed, open or set aside | only by who is told it. `says` can't be hidden while the theory is told, so nobody ever takes what they weren't told whole: `uptakeKept` never has anything to change, and isn't called |
| set aside | as today; the reason is told to its writer, and to who is told all |
| expunge | section 2. The packet's own words stay when its proposal is removed; no act on a proposal touches a packet |
| withdraw | there is none |
**Whose, once taken.** No new column: the first version that names the proposal holds in `WORDS` what the member wrote, so its uptake is worked out as `{ uptake: "edited", content: { says, remedy } }`, for one taken unchanged too. What reads the same is the member's; what they changed is the AI's; `why` always stays the AI's, since no packet holds it (section 9, 2).
Told by `openTheories {aside}` of one set aside and taken since:
| The call | `says`, `remedy` unchanged | one of them changed | `why`; why it was set aside |
|---|---|---|---|
| told all | told | told | told |
| not told all, sees that first version whole with nothing of it gone (`eyes.whole`, and each pin "seen") | told | the theory isn't there | a text of nothing; null, but to who wrote it |
| not told all, sees that version not whole, or something it pins is gone | not there | not there | |
**Rows from before:** nothing is missing in them: who, whether a machine, when to the millisecond, and the version's words are all kept. So they are judged exactly, and need no "counts as changed".

## 4. The forgetter
`forgetTheoryWords(state)`, registered in `startCounselPackets` (its refusal becomes `registration_refused` of `kernel/work`). For each proposal with `machine = 1 AND by_actor = by AND at >= from`:
- open or set aside: the proposal's words go, and why it was set aside; who and when stay in `PROPOSAL`. Nothing tells of the row any more; the ids it names stay, as after a member's removal today.
- taken: by the same uptake, whoever asks. Unchanged: `says` and `remedy` stay, `why` becomes "". Changed: the row goes. Why it had been set aside goes in both. The packet's words, versions and theories are never touched.
- Nothing left to take: no write, no line, `false`; so asked again after a stop, or for the run's other name, it finds nothing. All of one asking is one transaction.
**Hold:** asked of the whole store, though a taken one goes by its packet when a member removes it: what went is another thing than the packet. Confidential waits while any hold stands; meanwhile the words are told to nobody, since the run's reads no longer answer. Other grounds go on.
**The feed.** `forgetsWords` with `despiteHoldWithWords` doesn't fit: a member's own removal of an open theory also asks the whole store, so its tombstone would be told a second time beside `REMOVED`. So the package asks the hold itself (about 35 lines, as slice/docket-inbox src/expunging.ts `forgetSuggestedWords` does on br-joint-39) and writes one `REMOVED` line for each proposal: over null, project null, by and ground of the act it follows, reason "" (nobody gave one here; the column is NOT NULL and is told nowhere).
**Assistant:** its forgetter needs no change: it takes `how` and `why` with a document expunged, and keeps `why` where a file gave way.

## 5. Screens
- ui/action (src/counsel-theories.ts), ui/projects (src/aside-kinds.ts), ui/ai (src/finds.ts), ui/question (src/waiting.ts): each says "No explanation is shown." by `explained` already, for a text of nothing and for null.
- I found none that offers a removal by a proposal's or a find's id (UNCHECKED in ui/action's counsel page as a whole). No screen changes, no notice to raise.

## 6. Tools, tables, sizes
- app/plane src/tools.ts: one row, `[proposeTheory, "propose_for_filing", listed(openTheories), { ofProject: forProject, free: THEORY_FREE_WORDS }]`, and the import; br-joint-39 has the row as it is on main. src/holds.ts: nothing, the feed is the same one.
- No table, column or migration. A comment at `REMOVED` says what a reason of nothing means.
- owed/b16-why.md: only "slice/counsel-packets" is struck from "Owes". New page owed/sm-b18-packets.md with "Must act".
- slice/counsel-packets contract: 42,792 bytes, about 45,000 after. `THEORY_FREE_WORDS` alone is new; no new code.
- **slice/assistant contract: 102,235 bytes, over the limit already.** It loses about 3,500, to end under 99,000 with the new lines (`Find.setAside`, `expungeFromAssistant`). Only wording is shortened, no rule: the head (lines 1 to 153, 14,100 bytes) about 2,200, and the comment of the seam (1368 to 1417, 4,600 bytes) about 1,300. A table of each sentence before and after goes to the reader, since shorter contracts once lost four rules (8d71b7ddb).
- br-joint-39 changes neither package. br-words-8, br-words-9, br-contra-words: my look showed no change, but errors were hidden in it, so UNCHECKED.

## 7. nzwg3fyp6: a law that moved (`partsOfNorm`, src/stood.ts)
- **What the layers give.** `InForceReason` `{ movedBy: FactId }` names the renumbering or recodification; the answer is then "undetermined", so `ended` is false and a packet says nothing: the fault. On br-joint-39 substrate/law's `addressesOf` tells where a provision lies (`Address.movedBy`; new there: `holds`), and substrate/norms gets `endOn`, which answers what ended or moved a law by that alone.
- **`versionInForce` isn't enough:** a law whose start isn't stated answers with that reason first and never says that it moved. So both parts are read by `endOn(norms, ctx, { norm, path: null, date, uncounted: new Set() })`. It is only on br-joint-39: this piece is written once that is on main. If it must land before, `versionInForce`, with a flaw notice for the rest.
- **The part** is there only where it moved: `...(moved === null ? [] : [partOf("moved", moved, by)])`. Were it always there, `hasMoved` would call every older packet moved, since a part that is new counts. One name with no id in it: a member who sees another of two relations would else be told a move that is none.
- **`by`**, who may learn of it later: of the relation (`relationsAt(…, "temporal")`, by its id) the document it cites, the norm at its other end and the documents of its event (`eventDocuments`); null where it can't be read. So a move withdrawn since is told to whoever could see it, and one hidden is told to nobody.
- **What a member meets:** the packet's mark that something moved. It isn't said which law nor its new number: the law's own page does that. The file's `moved` is the same mark.
- A packet made after its law had moved, but before this lands, reads as moved once. `partChanged` and joint 39's `takenBackBy` get no part: neither is a move, nor asked by the notice.

## 8. Old cases, new cases
**Untrue by the change:**
- counsel-packets test/workers/world.ts, `work: own.work([THEORIES_WORK])`: no run's reads are registered there, so every theory of `AI` would vanish from words.cases.ts. A test/workers/runs.ts as in slice/determinations is given instead: everybody may see all, unless a case says otherwise. By my reading no assertion of words.cases.ts changes then: the repeated removal, the feed of two lines, `packet_moved` after an act was expunged. The builder walks them once more.
- slice/assistant telling.cases.ts, about 474 to 505 ("a find is told to whoever follows its question ..."): its two finds are written without what their run had read, so ann may no longer remove them. They get rows by `rest(...)`, as about line 372 does.
- packets.cases.ts: none found. alone.cases.ts about 418 to 456: stands; ann sees all.
**New, counsel-packets test/free-words.test.ts with its cases:**
1. Not told all: no theory in the list or as a position; taking, setting aside and removing it are refused as of an id never held; told all: as before.
2. One set aside, then taken unchanged: whoever sees the packet whole reads it with `why` "" and no reason for setting aside, whose writer reads theirs; changed: it isn't there.
3. The forgetter: open, set aside, taken unchanged, taken changed; the packet reads as before and `seen` is the same; a second asking takes nothing; an earlier instant's stays; confidential waits under a hold; under another ground the feed has one line for each, and a member's own removal still has one.
4. A machine may give no why; a member may not.
5. A member removes a taken theory by its id: the packet and `seen` stay.
**New, counsel-packets test/moved-law.test.ts:** 6. A packet says that it moved once a law it rests on is renumbered, also one with no stated start; not to who can't see the relation; and no longer once that is withdrawn. (determinations test/workers/parts.cases.ts writes such a relation, by `roleKinds`.)
**New, slice/assistant test/own-reason.test.ts:** 7. Who set a find aside reads their reason though they no longer see all; another doesn't; that other can't remove the words by id, under a hold neither ("nothing_there"), and the writer can.
To run by the last reader: slice/counsel-packets, slice/assistant, app/plane.

## 9. Decided, for the pull request (a session's, none of it Bob's words)
1. **A theory that an AI proposed for a lawyer's packet is told only to whoever may see all that it had read.** Its sentence is the proposal. *Tradeoff:* one limited paper that has nothing to do with a theory hides it.
2. **Why an AI proposed a theory stays the AI's after a member took the theory.** The packet never holds it, so nobody made it theirs. *Tradeoff:* it differs from the actions, where the reason of one taken as proposed becomes the member's; some lose sight of a reason that they once read.
3. **A theory that a member put into a packet stays there, and goes to the lawyer, though what the AI had read is expunged later.** Readings 5 and 8. *Tradeoff:* the words may still draw on it, and nobody is told yet.
4. **Removing the words of a theory by its proposal no longer refuses a version that a colleague is writing.** The packet still holds its own words, so the refusal protected nothing, and it told somebody that hidden words had gone. Removing a version's own words still refuses it. *Tradeoff:* the contract's `PacketSeen` promises a little less.
5. **Whoever isn't told an AI's words can't remove them by an id**, a theory's or those of a find; who set a find aside may, with their own reason. *Tradeoff:* words of which no one member may see all the sources can be removed by nobody by name; they go with a source.
6. **Of a law that was renumbered or moved a packet says that something moved, and not what.** *Tradeoff:* the member opens the packet's laws to find which.
Canon: no new text wanted. Nothing here is Bob's to decide, and nothing claims that anybody broke a rule.
To know: who sees only a packet's head may, as today, expunge a version's words that they can't read; they are members' words, outside 1261, and it is left.

## Unchecked, for the reader and the builder
- That a run reading `openTheories` for its own repeats is told its own proposals by `runReads`: taken from the other packages, not followed.
- That `thingsSeen` answers for a norm's id in `by` (the part "superseded" relies on it already), and that `endOn` with an empty `uncounted` answers `ended` as `versionInForce` does.
- Tests of app/plane that list tools or feeds: a search found none, not read. Which world starts substrate/law or gives `roleKinds` for case 6, and whether that needs a link in pnpm-lock.yaml.
- slice/assistant beyond finds, expunging, forgetting and read.ts; the other branches against both packages.
