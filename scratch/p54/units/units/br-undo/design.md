# What was entered wrongly can be taken back: joined events, who took part, a case entered twice

> **Corrected by its blind reader and builder (1 January 2027; the evidence is in blind.md).** The base holds. Otherwise than below:
> (1) the pieces' statement numbers are renumbered with the statements by a later joining; (2) where `date_moved` and `participant_corrected` are set off over one event at one instant, each is told only to whoever both are told to; (3) what another joining brought in is not "added since"; (4) the kept event's own statements resting on the other's attestations (split, then joined) stay with it; (5) a status recorded while joined loses, once parted, the days of the other act; (6) `kept` is `Event | null`; no `when_stale`; (7) the guard against a source's row stands before "held by one" too; (8) section 3, calculations: they hear of no cascade; the hourly pass rereads their inputs, and one over a frozen table stays as computed, `frozenStands` telling only on asking; (9) where none of B's attestations is left, `not_joined`.

For Port #42, 1 January 2027, on `claude/br-rest-joint` c39077f710; nothing run. To be read blind before it is built. Reasons: `apart/reasons.md`.

## 1. One way for all

As organisations, people, obligations, office-acts and norms do it already:

- **Any member** may, with a reason, whoever entered it. No AI: none of these acts is offered to one.
- **What was entered stays,** marked with who, when and why, and counts for nothing from then on.
- **Whatever rests on it is flagged** by the cascade, in the same transaction.
- **A look of its own tells what was put right.** `Event`, `ProceedingFacet` and `ProceedingRead` don't change, so no other package's tests run again.
- **Nothing outside moves.** A published case stays as signed; a correction is a new edition (krb8v7). A member's reason goes into no case, packet or docket.

## 2. Parting joined events (`nrsnf3mcc`)

`partEvents({ event, theirs, reason }) -> { kept: Event, parted: Event | null, cascade }`. `event` is the absorbed id; `theirs` names the attestations and relations added **since** the joining that are the absorbed act's. `parted` is `null` where the call sees nothing of it any more.

Refusals: `arguments_malformed`, `not_a_member`, `text_malformed`, `part_unknown` (something in `theirs` isn't there, is older, or hidden), `when_stale`, and one new code, `not_joined`: never joined, parted already, no such event, **or** the call sees, and could once see (`attestedOnce`), nothing of one of the two sides. All four read the same.

**What the joining keeps from now on.** A new table `joined_piece` (exported, mutable; ids and numbers alone), written by `mergeEvents`, a row for each piece that it moves or takes away:

| Piece | Kept |
|---|---|
| the absorbed one's attestations, aliases | the id |
| its statements of kind, status, place | `seq` (it doesn't change: only the kept one's are renumbered) |
| what it concerned, what it lay within, and what others concerned or lay within **it** | the row's own fields, and whether the kept one stated the same |
| what was dropped between the two (one concerned the other, or lay within it) | the same |
| every relation at it, withdrawn ones too | the id, which end was its, and whether the joining withdrew it |

Participants and choices need no row: each goes with its attestation. The highest `seq` of each table at the joining tells what came since.

**The act,** in one transaction. S is the event that now stands for the absorbed one, B.

1. `settleFirst(S)`.
2. Attestations listed for B and still on S, and those in `theirs`, go to B, with their participants and choices.
3. Listed statements, concerns and withins go to B; a concern that both stated stands at both. One made **since** goes with the attestation it rests on. What was dropped between the two, or named B from elsewhere, stands again.
4. Relations: each listed end that is still S becomes B again, and so do those in `theirs`. A relation that **a joining** withdrew, and whose ends are now two events, stands again under its own id, with who recorded it and when.
5. `absorbed_into` is cleared, both whens are rebuilt, B's pieces are deleted, and the log gets `parted_out` and `parted_from` with the reason.
6. Cascades, section 3. Every standing relation at either event is told `recorded`, as the joining does.

**Several joinings:** pieces are taken from whatever event stands for B now, while they are still there. So of A+B, then C+A, either may be parted first.

**What came since and isn't named stays with the kept event.** The act never guesses; the screen lists it first.

**What was cited.** Whoever cited B's id (a match, a finding, an office's statement, money, a stay) reads B again; nothing rewrote it at the joining. Whoever cited S **while they were joined** goes on citing S, and is flagged.

## 3. What follows

| What rests on either | By what | What happens |
|---|---|---|
| a day taken from it: due dates, periods, validity | `date_moved`, where the day is another for somebody (`movedSince`) | flagged; read anew |
| anything citing it, its day unmoved | `participant_corrected`, over every id of both | **new:** always at a parting |
| connections, timelines, search, follows, duties set off by it | read live | each its own; two occurrences again, under their old keys, with what an office said of them |
| a duty met by a match | the id matched | B's reads B; one made while joined stays with S, flagged, and a later match corrects it (nee22w) |
| determinations | flag, `eventMovesSeen` | "look again"; what was decided isn't rewritten |
| frozen tables of acts, calculations | what they rest on, compared (`composedNow`) | told as out of date; frozen rows stay |
| a case | the determination's flag | being prepared: its check is void (4v8k5m) and the owners are told. Published: stands; its owners see the flags |

**Why the second cause.** Two acts of one day move no date, and nothing would be told, though one may have been judged by the other's papers. Its words are made true, in `edge/words` twice: "Who took part in something it rests on, or which act that is, was put right." Today's "Somebody else turned out to have taken part" is false where nobody did.

**The like (rule 10):** `mergeEvents` and `splitEvent` change who took part without telling. They set off the same cause, only where the kept event gains or loses somebody. Two old cases' expected cascades change: events.cases.ts:506 and 555.

## 4. Who took part (`ntzdaa84m`), and the look

`withdrawParticipant({ participant, reason }) -> { participant, cascade }`; refusals as `correctParticipant`'s, without the entity's. It uses a correction's columns, `replaced_by` being `''` ("by nobody"): reads that ask `IS NULL` leave them out, with no migration. Cascade by `giveWay`, over the participant and its event. Taking this back is `addParticipant` from the same attestation.

**The source's own row must not bring them back:** `bringParticipant` (import.ts) holds nobody whom a member withdrew under the same attestation, role and `stated`. A row that names somebody else there is taken as now.

`eventPutRight({ event })`, a look for members:

- `participants`: each corrected or withdrawn, as it stood; the one in its place or `null`; who, when, why (`null` where the source's row did it). Only where the call sees the attestation.
- `joined`: each event joined into this one that may still be parted: its id, who, when, why, its attestations, and what came since. Only where the call sees something of both sides, and then only what it sees.
- `parted`: who parted which, when and why, by the same rule.

It never tells that something is hidden.

## 5. A case entered twice (`nk57g0z00`), and the columns (`nxcq6f9rx`)

`withdrawProceeding({ proceeding, stands, reason })`. `stands` is the case that stays: another one, registered (else `proceeding_absent`). New code: `proceeding_withdrawn`, where either is so already.

- Kept in a table of its own, `proceeding_withdrawal` (append-only: proceeding, the facet's version, `stands`, reason, who, when). **Never a new version of the facet:** dated today, it would bring back a number read in a file that has since gone.
- It holds for that version. **Taken back by `correctProceeding`:** the corrected facet stands again, and the form says so.
- `proceedings` leaves it out, so a list doesn't count one suit against a government twice. `readProceeding` and `proceedingOf` answer it as before, so its parties, orders and the duties that name it stay readable. Nothing moves to the other case.
- `proceedingPutRight({ proceeding })`, a look: `withdrawn` (who, when, why, `stands`) or `null`; and `also`, those withdrawn for this one.
- No cascade: nothing cited became untrue.

**`nxcq6f9rx` belongs here only as two texts** of `edge/words`. The refusal already names the column and "What a column holds, given to two columns"; only the sentence above is false. Make it true of every detail of `schema_refused`: "The table can't be made with its columns described like this." / "Look at what is named here, and change that." `substrate/datasets` isn't opened. The notice's own code would add nothing that a member reads.

## 6. What a hidden paper may not betray

1. `not_joined` doesn't tell "never joined" from "you don't see both".
2. Pieces hidden from the caller go to their own event all the same. Neither the act nor its cascade tells of them (`isTold`).
3. Something hidden that came since the joining can't be named by the caller, who isn't told of it. It stays with the kept event; whoever sees it reads it in `joined`.
4. The cascade of a parting is told to whoever could see an attestation that moved (`attestedOnce`): for anybody else nothing changed.
5. Whoever sees something of both sides reads the reason; the form says so beforehand, the joining's too.
6. A withdrawn case's number follows its caption's paper (`readThere`), on the other case's page too.

**Meanwhile nothing false is told of a government:** no screen offers a joining today, and none may before `partEvents`. Events joined before the table existed answer `not_joined`; Civicsmith is installed nowhere.

## 7. The contract of `substrate/time`, and Port B

**Needed:** 3,200 bytes here, some 900 for Port B's look. **Not a split:** the clean line (the forms of events, beneath, passed on) would touch what 85 packages rest on, for 4 KB. **Shorten instead, in comments alone,** which reruns nobody else's tests. Repeated lines `// canon:...` take 7,902 bytes (p80hn5 stands 14 times, 0sqc31 11): keep each on the item that bears the rule, and drop some 48, about 4,300 bytes. No promise goes. What comes after that is drawn as a split (BUILDERS 1).

**Port B's `relations_of_events` needs no change.** The joining still sets `withdrawn_at`, and the parting clears it. So it leaves the relation between the two out while they are joined, and afterwards shows it again, at its own ends, with its first author and day. Two conditions: it judges by the relation's row alone, never by the feed or the log, and takes the day from `made_at`.

**One run of the suite:** Port B ends `claude/sm-b23-reads` with types clean, its small files green by `pnpm -w once`, read by somebody else, and **no `pnpm check` of `substrate/time`**. It isn't on origin yet and has to be pushed. This unit begins from it and lands both in one pull request: one check of `substrate/time`, one of `substrate/calendar`. If its check has run already, it lands alone and time's suite is due once more.

## 8. The screens (Port B's, subjects-2)

- **An event's page:** "This is the same event as another" (choose, reason), never before the next is there.
- "They are two events after all", only where `joined` has an entry: what goes back; what came since, each with a tick "Belongs to the other one"; the reason.
- **Who took part:** beside "Say who it was instead", "They took no part", with a reason. Where a second source says so too, that one stays, and the page says it.
- A fold "What was put right".
- **A case's page:** "This case was entered twice" (choose the one that stands, reason). At the top of the withdrawn one, a link to that; on that, "Also entered as ...".

`app/plane` doesn't change.

## 9. Packages, lines, suites

| Package | Code | Tests | Suite |
|---|---|---|---|
| substrate/time | 470 (`src/parting.ts` 210, `src/put-right.ts` 90, both new; the joining's pieces 50, withdrawal and import 55, cause 30, declaring 35) and the contract | 260, in `parted.cases.ts` and `took-no-part.cases.ts` | 1, shared with "reads" |
| substrate/judgments | 130 | 80, in `entered-twice.cases.ts` | 1 |
| edge/words | 35: three acts, two codes, two causes, `schema_refused` | none, unless a list of `say.test.ts` names one | 1 |

Three suites are due to this unit; `substrate/calendar` is for Port B's look. Old case to mend: judgments' list of tables (start.cases.ts:29). No new table's name may end in `event_change` (import.cases.ts:229).

## 10. Traps, and the fewest cases

| Trap | Case |
|---|---|
| a piece is forgotten | **1.** Two events with a relation between them, one to a third, a concern, a within each way, an alias, a vote, a choice, a canceled status. Join, part: events and relations deeply equal to before |
| what came since goes to the wrong act | **2.** An attestation with a participant and a status, and a relation, made while joined; named, and not named |
| a hidden side is betrayed | **3.** Who sees one side: `not_joined`, nothing in the look. Who sees both parts them; hidden pieces went along |
| joinings upon joinings | **4.** A+B, C+A, a relation between B and C; part B then A, and the other way round |
| two acts of one day | **5.** Findings on both ids are flagged, a third isn't; a reader of the kept side alone is told nothing |
| the source's next row brings somebody back | **6.** Withdraw, same row with another day: still gone, told by the look; then added again by a member |
| a number of a gone file revives; a list counts twice; `stands` is withdrawn itself | **7.** judgments: all three, and a correction makes it stand again |

## 11. For Arch: the canon

- **aef3q8:** among the cascade events, "the joining or parting of events".
- **New, beside rxzg3q:** "Two events joined by mistake are parted again by any member, with a reason: each has again what was its own, under its own id. What came since stays with the kept one unless the member says it is the other's."
- **vydbpq:** and "Somebody who took no part is withdrawn, with a reason, and kept; a source's next row doesn't bring them back."
- **p3dmzw:** and "One entered twice is withdrawn with a reason and names the one that stands; what hangs on it stays there."
- **Screens:** Proceeding (`ss9p66`) and the event's own page, by section 8.

**For Bob: nothing.** What stands settles it (c8rw4e, vydbpq, vnn0g9, nee22w, krb8v7).

