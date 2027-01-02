# Notices unit 12b on today's code

Read on `origin/claude/br-joint-36` at 19b59ca0f, the canon and the rulings, 30 December 2026. Nothing was run, no code written, no notice closed. Paths are under `packages/`; `c.ts` is a package's contract. The readings are a worker's, none of them Bob's words. It goes over design-12.md §2 and §3 wherever the two differ; **§7 lists the differences**. The split that comes with it: split.md.

**In short.** Three things are missing: a case doesn't say that the law behind a cited duty ended (R3, a hold on publishing); the owners can't leave an event out of the timeline (R4); and a statement in the last edition's words is refused, where it should be confirmed (R5). R6 is one sentence on three pages. The form stays `civicsmith-case/1`, the checks `civicsmith-checks/1`.

## 1. The duty whose law ended (R3: `nn6p5zymg` `nfrfg4ea4` `njvsxkn6w`)

Today `occurrenceStated` (slice/case-checks src/cited.ts:302) reads `derivation.sourceEnded`, takes the due day away and says nothing. The page then prints "No day is given on which it was due: none could be determined, or it never fell due."

**What the case says,** always, whichever way it points, since no program can tell what a claim leans on:

- at the duty: "The law or the order behind it ended on {day}, so nothing fell due under it after that day." Where the day isn't exact: "… ended on {day} at the latest, …". It takes the place of `label.due_none`.
- what shows it. Where a document of the case shows it: "Shown by: {document}". Where none does, it is **named and not carried**, in Civicsmith's statement of what was left out: "What shows that the law behind a duty of finding {finding} ended isn't in this case: {thing}."
- where it can't be named (a source would be exposed, it is limited, its title has a name kept inside, or nothing found shows it): nothing of the end at the duty, and the sentence that is there already, "Something that points the other way was left out of this case."

**Why named and not carried.** `vby91z`: a document crosses only as evidence that a finding rests on, and no finding rests on the paper that ends the law it leans on. `2jr8tk`: what bears on a claim "is in the case, or is named as left out". The owners bring it in by connecting it to the question. It also saves the hardest part: carried only if it may go, it would need the rounds of src/settling.ts, a reason in slice/case-evidence, copies, credits and one more way for a case to wait.

**What shows it** (new src/ended.ts in slice/case-checks, on contracts that stand): ask `inForce` of `substrate/norms` for the source's norm and portion on the day after the last one.
1. `excludedBy: "end"` with `boundBy`: the relation of that id among `relationsAt(…, "temporal")`. Shown by its `cites.document`; named as the rule `from.norm` that ended it.
2. `boundBy` null: `period.end` of `normOf`. Shown by `cites.document`, or, where it is an event, by the documents that date the event, as `statedBy` in src/timeline.ts finds one.
3. Anything else: nothing is found, so the third line above.

All of it in the project's own sight (`ownSight` of src/left-out.ts); whether it may be named goes through `Naming.thing` and `mayStand` there, as evidence does. If the project's own sight doesn't reach it, nothing at all is said, not even that there is something (`q0306b`). An end that only one owner may see never comes this far: `reachOf` leaves such a leg unread (slice/case-evidence src/reach.ts:93, `daysOf`).

**The finding isn't refused** for resting on such a duty: the case states the fact beside it, and the owner is told. `9bf6xc`, that a finding against an office never rests on a rule that didn't apply, is held already where it is against an office, by its determination. A day in the claim that nothing holds any more is refused already (`claim_not_shown`, unit 11).

## 2. An event left out of the timeline (R4: `nyhxxw9bq` `nwkghgbvj` `n4kn323g6` `nns0mdpkc` `nw9404zyw`, and `nf72d892s` `n3erdvf0q`)

`1xppq4` asks that the owners see "each event of the timeline, for the owners to keep or leave out, and which bear on a claim". So they are told *before* they choose, and not only after.

- **The choice:** a part of the draft, `timeline_out`, a list of events, on the pattern of `rules`: judged as a cite of the event is, an entry out of the writer's sight given back by its key, no machine drafts it, a next edition begins without it. The op takes any writer, as with `rules`; the page offers it to owners alone.
- **Only "what they did".** "What we did" is what the team published of this case, and isn't theirs to leave out.
- **It bears on a claim** where (a) a leg of the case cites a passage that touches one by which the event is dated, or the whole document; (b) a cited duty was set off by it, or a cited connection has it at an end; or (c) it is the act of a determination the case states. Where that can't be read, it counts as bearing.
- **Then the case names it:** "Left out of the timeline, though it bears on a claim of this case: {when}: {what}", with its source, which is always a document of the case, since `timelineStated` tells no other event. So naming exposes nothing new. The one exception is a word of a name kept inside: then the flag `others`.
- **One that bears on none:** the case says nothing of it (1112).
- **A sentence that cites it** loses that cite, as it does any of what the case doesn't state (slice/case-checks src/words.ts:48), and is refused if nothing else shows it. The page says so before the owner leaves the event out. No outcome or cause rests on an event: they are shown by pieces of documents (`RecordEvidence`).

## 3. The statements (R5: `nbtxebhr0` `ncb83az69` `naqyr4e4f` `nqp19bajw` `nxtdrgd1x` `n465cntak` `n4qv1da9m` `nv2p0h4gr` `nwnyhrw3f`)

- `statement_repeated` goes, and `statement_unconfirmed` takes its place in every list, on the same line of `CHECKED`: from the second edition on, "What was left out" or the account of the bias was last written or confirmed before the newest edition was published (`at` of the part against `publishedAt` of `editionsOf`). Asked of a case as it is composed; for one prepared before, `edition_misstated` tells of an edition that came between.
- **When it can happen:** a new draft begins without both parts. Only a draft that was already there when another one was published as the last edition still has its old words.
- **Confirming is a write.** A write of the same words leaves writer, time and stamp as they were (`rewritten`, slice/case-drafts src/parts.ts). For these two parts alone, and only while they are older than the newest edition of the draft's case, it now renews all three. With the new stamp every reading of the old statement falls away (`23zjx3`: "doesn't count for this one"), as after any change.
- **"Say the same again"** on the page: beside the empty field stand the last edition's words, read from the draft that edition was published from (`drafts`, `readDraft`; no contract changes), with an act that writes them. Never a field filled in advance. A cite of an exclusion is left behind, as `scopeOf` does. Where that draft can't be read or its words were expunged, nothing is offered.

## 4. A record not shown (R6: `nxnzp31ck` `ntg62x554` `nf9dk4rrp`)

Words alone; the code `record_not_shown` tells the pages already. Wherever a conflict is so stated: "This sentence could point to a source. You can leave the finding out instead." In `conflictRow` of ui/case src/case-tensions.ts, which the draft and the ceremony share; and in src/docket-owed.ts, where nothing can be left out any more: "What you write could point to a source. Say nothing of what the other record is, or whose."

## 5. The contracts, item by item

| Package | Item | Change | Bytes |
|---|---|---|---|
| slice/case-facts | `CitedOccurrence` | `ended?: {lastDay, exact, shownIn: readonly Sha256Hex[]}`; left out where it didn't end | +430 |
| slice/case-document | `LeftOutOfCase` | `events: readonly TimelineItem[]`; `ends: readonly {finding, leg, thing}[]` | +520 |
| slice/case-words (new) | `FixedWordKey` | `left_out.event`, `left_out.end`, `label.ended`, `label.ended_latest`, `label.ended_shown` | +120 |
| slice/case-judging | `DocumentCheck` | `left_out_inconsistent` says more (below) | +250 |
| | `RecordCheck` | `statement_unconfirmed` for `statement_repeated` | 0 |
| slice/case-drafts | `DraftWords`, `DraftWordsAsked` | `timeline_out`; `DraftEvent {key, event}` | +700 |
| | `PartShown` | when a write of the same words renews | +200 |
| slice/case-check-forms | `CaseNotice` | `timeline_events` and `duty_ended` | +900 |
| | `CHECKED`, `ConflictStated` | the new code; one sentence | +60 |
| slice/case-checks | `DeterminationsForCases.read` | `acts[]` gains `event`, `null` where it isn't told | +60 |

- **`timeline_events {events: readonly {event, item, bears, stands}[]}`,** `stands` being `in`, `named`, `unnamed` or `out`: every event the case could tell, for owners alone, like every notice. It gives the page the event behind each line, which the published form hasn't. `timeline_left_out`, the count of those no document of the case dates, stays.
- **`duty_ended {finding, leg, lastDay, exact, thing, named}`:** told always, so that an owner learns what stands behind a bare "something was left out".
- **The pins** (slice/case-checks src/pins.ts): `eventsOut`, by which a prepared case is composed again (as `rules`, src/compose.ts:153). The things named in `ends` join `out`, so a prepared case is void once one is limited or deleted for cause. `form` becomes **7, once**: unit 13 pins nothing (design-13, "The confirming"), and 15 only if it finds that it must. No new cause: `left_out_changed` and `finding_moved` cover both.

**What is checked** by slice/case-judging, and so by the open checker, from the file alone. `left_out_inconsistent` also where: an event is in the timeline too, stands twice, has no words, or its source is no document of the case; `ends` names a leg that isn't there or whose duty doesn't say it ended, or a thing that is blank, or a document of the case; a duty that `ended` has a due day, or is shown by nothing in the case and by nothing in `ends`. `material_unlisted` covers `ended.shownIn`. That nothing more was left out only the publisher's record can say (`left_out_misstated`, which compares the new fields by itself, `othersDiffer`).

**Lists that don't compile, or must be complete:** `WHOSE` of slice/case-judging src/accusing.ts (four or five new paths; an event's `what` as the timeline's own); src/hour.ts and src/records.ts there; `document-shape.ts` and `evidence.ts` (a duty's texts gain the sentence of the end); `capturesOf` stays as it is, since the leg doesn't rest on what ends it; `PARTS`, `WORDS`, `shownTo`, `wordsIn` of slice/case-drafts, with `??=` for a draft from before; `ORDER` of slice/review-copies src/parts.ts; the codes of slice/case-drafts, case-judging, case-check-forms and case-checks in edge/words (src/words/codes/), and `programs.ts` there; the lists of parts in ui/case src/review-said.ts:51 and src/ceremony.ts.

**The specification** (tool/case-checker src/specification.ts): the row `occurrence` (line 155), the paragraph of `leftOut` (206), the row `left_out_inconsistent` (394), and the list of what the record alone can say (428). `not_judged.statement_unconfirmed` in edge/words.

## 6. Who is told what, page by page

| Page | Change |
|---|---|
| **Case,** the draft (ui/case src/case-record.ts) | The timeline, for owners: each event with "Bears on a finding" where it does, "Leave out" or "Put back", and beneath: "One that bears on a finding is still named, as left out." Others see the timeline as today |
| Case, what it leaves out; the bias | "Say the same again" with the last words; an unconfirmed part says: "This was written before the last edition was published. Confirm it for this one, or change it." |
| Case, contradictions; **Docket** | The sentence of R6 |
| **Ceremony** | The two notices for owners, `duty_ended` beside what 12a tells them; what Civicsmith states, with the events and the ends (src/left-out-stated.ts) |
| **Review copy** and its file | The same statement, by `CopyEvidence.leftOut`, which needs no change |
| **The published case** (ui/published src/left-out.ts, src/findings.ts:83), **another team's case** (ui/case src/imported-reasons.ts:74), **the complete edition** and the signed page | The end at the duty; events and ends in the statement |

Four help texts are untrue today or will be: `screen.case.bias-help` ("the last edition's words can't be used again"), `screen.case.left-out-help` ("A case that is silent about its limits claims to cover everything": against `2jr8tk`), `screen.case.timeline-means`, and the words of `statement_repeated`.

Members who are no owners, and a reader outside, are told nothing of what an owner alone is told.

## 7. What differs from design-12.md

1. What ends a law is named, not carried through `reachOf`; so slice/case-evidence isn't opened.
2. `event_left_out` goes: `timeline_events` tells the owner before the choice, as `1xppq4` asks.
3. `evidence_left_out` and its fellows are built (12a); nothing of R1 and R2 is touched.
4. `events` is no longer an empty list waiting in the form: 12a left it out, and it is added here with its use.

## 8. The parts

Contracts of all parts are written first, by the first writer, and committed: the others write against them.

| Part | Opens | Size | Beside what |
|---|---|---|---|
| **1. The form.** The split (split.md), then `ended`, `events`, `ends`, the words, the checks, the specification | slice/case-words (new), case-facts, case-document, case-judging, tool/case-checker | 500 lines and what moves; 200,000 tokens | 2a |
| **2a. The draft.** `timeline_out`, the renewal | slice/case-drafts, slice/review-copies (one line) | 250 lines; 110,000 | 1 |
| **2b. The record.** src/ended.ts, the timeline, the pins, `statement_unconfirmed`, the notices | slice/case-check-forms, slice/case-checks, slice/success-records (one field) | 650 lines; 240,000 | after 1 and 2a |
| **3. The pages** | edge/words, ui/case, ui/published | 500 lines; 220,000 | after the contracts of 2b; can overlap its writing |

Then two blind readers (1 with 2a; 2b with 3), and one lander. New cases go into small files of their own: slice/case-checks `ended` and `timeline-out`, slice/case-drafts `confirming`, slice/case-judging `left-out-events`, ui/case `timeline-out`.

**If a first case were near,** R3 alone lifts the hold: part 1 without `events`, src/ended.ts and `duty_ended` of 2b, and its lines on the pages.

**Beside unit 13.** What touches no file of 12b, so that it can be written at once: `src/marking.ts` of slice/case-judging with its table of sentences; moving the sentences and comments out of slice/case-document `src/content.ts`, *if* part 1 is told to leave those functions alone; the refusal of an assistant's opinion (`src/model-uses.ts` and one condition in `src/judge.ts` of slice/case-drafts, not beside 2a); the ceremony's new step as a file of its own. Not beside: the split of `WHOSE`, the want `marking_confirmed`, `STATED_STILL`, the rows of ceremony.ts, edge/words. 13 takes 12b in before it wires these. `leftOut.events[].what` gets the kind that the timeline has.

**The runs, once, at landing:** by `once` the five new files; then one check each of slice/case-words, case-facts, case-document, case-judging, case-drafts, tool/case-checker, review-copies, case-check-forms, case-checks, success-records, edge/words, ui/case, ui/published. A changed `CaseDocument` or `DraftWords` also runs whoever uses those types: slice/case-evidence, case-preparation, case-signing, publication, public-read, import-keeping, docket-signing, reevaluation and others; the record names them, and it is nearly the list that the joint has. That is a reason to land 12b, 13 and 15 from one branch if they are ready within days of each other: this second group then runs once instead of three times.

## 9. Notices

**Closed by 12b (22):** R3 `nn6p5zymg` `nfrfg4ea4` `njvsxkn6w`; R4 `nyhxxw9bq` `nwkghgbvj` `n4kn323g6` `nns0mdpkc` `nw9404zyw`; R5 `nbtxebhr0` `ncb83az69` `naqyr4e4f` `nqp19bajw` `nxtdrgd1x` `n465cntak` `n4qv1da9m` `nv2p0h4gr` `nwnyhrw3f`; R6 `nxnzp31ck` `ntg62x554` `nf9dk4rrp`; and of `1xppq4` `nf72d892s` (slice/case-checks), `n3erdvf0q` (slice/case-drafts). All 22 are open and were read whole; none has another report joined to it.

**Met already, 26,** to be read once more by whoever closes them, with the joint or with 12b: the 24 of design-12.md §1 that fall away: `nc60mx8fw` `nqp96eqac` `n8yac5e9v` `nxscmfm0q` `nnp8qg7aa` `n4822qh9v` `nbg32f7qk` `nfphhrw1s` `n7ph0q3zt` `n7zwbn76e` `nwgpf1z1n` `n72aegsxs` `ntmp672nq` `nhcqk4net` `n4v8pdg3n` `n1qwbcdry` `nhewtg4q9` `nwhrrr1y2` `n9hvjxp3x` `nz60hcr9k` `nqsmhc4sx` `n6jk5q2gm` `nfjaq9yfw` `n4j1wk5t4`; and two of `q0306b` that 12a's pages and record meet and br-joint-36's ids.txt lacks: `n9zfxmerb` (slice/case-drafts, which holds nothing of it) and `n9qkjtdmk` (ui/case).

**Not closed here:** `nme2dn68p` (ui/case, `1xppq4`) and `n97w1295j` (ui/published, `bas156`) wait for unit 13 B, which marks opinions.

**The hold:** with 12b on `main`, `nn6p5zymg` leaves the handoff's table.

## 10. Readings and decisions, each to be overturned

1. The end of the law is always stated, whichever way it points. *Cost:* a sentence more in some cases.
2. What ends it is named and not carried. *Cost:* a reader has to look the paper up, where the owners don't connect it.
3. Nothing is refused for resting on a duty that was owed no more. *Cost:* a careless claim stands beside the sentence that undoes it.
4. An event bears on a claim also where only the whole document is cited, or it can't be told. *Cost:* some events are named that matter little.
5. "What we did" can't be left out. *Cost:* an edition the team would rather not mention stays in its lane.
6. A statement counts as confirmed by any write after the last edition came out, by whoever may write that part. *Cost:* `r61a2m` asks for the publisher's own act; the account of the bias is offered to owners alone on the page, and the op doesn't ask which owner.

For Arch to fold: `xpbt1b` and `78563s` (the case says it), `wg1gr8` and `yqwgxt` (built; 5), `23zjx3` and `r61a2m` (6), `w6sevv` (built), a package entry for slice/case-words, `f2amss` without the fixed words.

## 11. What part 1 built otherwise (30 December, its writer; over the sections above)

1. **An event left out is always named, never told by `others`.** `rule.left_out_others` says "Something that points the other way was left out", which may be untrue of an event that supports the claim. Where `what` has a word of a name kept inside, give it by its kind alone (`EVENTS[kind]`, slice/case-checks src/timeline.ts), without "concerning …": such words hold no name.
2. **A duty with `ended` and a due day is no fault of a check but no case at all** (`case_malformed`): the reader takes `due` only as `null` there.
3. **Shown by one of the two:** `ended.shownIn` or an entry of `leftOut.ends`, never both, since the second says "isn't in this case".
4. `ended.lastDay` is a plain local day (YYYY-MM-DD) as `SourceEnded` has it, not a `CaseDay`, which is by UTC: so it isn't in `MomentPath`.
5. **The words** say what canon `xpbt1b` says: "The law or the order behind it ended on {day}, before this fell due, so it was no longer owed." (`label.due_ended`, `label.due_ended_latest`, `label.ended_shown`); `left_out.end` names the leg too.
6. `left_out_inconsistent` is told at the leg for a duty, and at the event's document for an event. An event from a private list that is named as left out is `private_list_told`, as one in the timeline.
7. **`statement_unconfirmed` is built whole**, in slice/case-judging (name), case-check-forms (`CHECKED`, the same line), slice/case-checks src/checks.ts (the rule: `at` of the part before `publishedAt` of the case's newest edition, of a case just composed), edge/words and the specification. A code renamed in one package alone doesn't compile in the others. 2b has nothing left of it but its case.
8. slice/case-words has 25,482 bytes, slice/case-document 75,398, slice/case-facts 98,425.

## 12. What part 2a built otherwise or decided

1. The renewal asks the newest edition of the case that the draft is for, by the same comparison as the check (`at` before `publishedAt`), so the two can't differ. A write that changes only a cite confirms too.
2. A draft that is moved to a case whose newest edition is older than its statement needs no new confirming: decision 6 of §10 as it stands.
3. The op takes `timeline_out` from any writer, as `rules`; whether an event bears on a claim, or stands in the timeline at all, isn't asked there.

## 13. What part 2b built otherwise or decided (30 December, its writer; over the sections above)

1. **`stands` has `alike` in the place of `unnamed`:** left out, bears on a claim, and another event told in the very same words stays in (or is named), so the case names it not. What §5 meant by `unnamed` fell away with §11.1.
2. **`duty_ended`** has `of` and `stated` (`shown`, `named`, `others`) in the place of `named`: told also where a document of the case shows the end.
3. **The rule that ended a law is named only where the papers that show it may be told of too:** a paper limited to projects, unlawful, of a withheld source, or not public and looked through by nobody, gives the case no day. Then: something was left out.
4. **Where the project's own sight doesn't have the end,** neither case nor owner is told anything. The duty then reads as before: no day given.
5. What shows the end is found only where one thing alone gives the last day (its own bound, or one relation at the source). Where another version or a successor made it later: something was left out.
6. **An event bears on a claim also where it was matched as having met a cited duty.** A calculation that counts events makes none of them bear on a claim.
7. **`derivedMark` is made under the project's secret** (it was a plain digest, over the day of an event among others: the joint's fault, item 925), and of a duty that had ended it holds when too, so a change of that voids the case at the last look. Pins form 7: `eventsOut` (ids alone) and `derived[].ended`.
8. **A rule left out is held to the names kept inside, as documents were** (an order of a court may be called by a person): evidence, a suggestion's things, an end, and the rules of `leftOut.rules`; then `others`. `left_out_against` tells `named: false` of such a rule.
9. `judge_by_reading` lists each event named as left out, of a case with an unnamed source.
10. `statement_unconfirmed` is judged of a case just composed, by part 1; its case is test/confirmed.

## 14. What part 3 built otherwise (30 December, its writer; over the sections above)

1. The ceremony shows the owners the events as Case does, without the buttons, and no row of `timeline_events`; `duty_ended` stands by whether the case shows the end (left.md).
2. The sentences of an end and of an event are cut at their last colon, so that the thing, the day and the event stand in their own faces after it; the words are those of slice/case-words.
3. `timeline_events` names an event left out by the id that the draft holds.
