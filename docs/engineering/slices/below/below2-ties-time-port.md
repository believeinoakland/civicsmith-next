# Wave 2, `substrate/ties`, `substrate/time`, `substrate/entities`

Branch `claude/below2-ties-time`. Every change asked for is made, contract first. The whole tree type-checks. **`ci` will fail in six other packages until their test set-ups register the record's readers (below).**

## Done
1. **Citations (A K1, B K1).** Every act that takes a citation asks the record at the write. A document out of use is refused `document_not_in_use`; a passage outside its document `passage_outside`; both name the document. "Cannot tell" is admitted, and the fact is read with `unchecked: true` from then on. With no passage reader, `passages_unreadable`. Reads, withdrawals, derivations and `reportWrongResolution` ask nothing. A proposal is judged when made and again when taken up.
2. **Find (C §3.1).** Ties answers connections, themes, placements and, apart, proposals; time answers events, event relations, dated facts, recurrences and progressions. Each has its find read, its count and `recordedAt`. Entities is no dimension (harvest map item 273) and declares none.
3. **Captured text (A K6, B S1).** `registerTextReader` in ties. Use is asked before a text is read, and again after.
4. **The scheduler (B K3)** is admitted to `entities.resolve`, `time.recordDatedFacts` (which still needs a member's request) and `ties.recordFileMemberships`.
5. **Time.** A rule may be asked at a venue (G C2). `eventsConcerning` takes a window of days (item 300).
6. **Beside the task.** An extent is now read by `found/passages` in all three, as the norm layers do: a malformed one stored would have made `kernel/dimension` refuse a whole page of a search. Comments name `slice/understanding` for the hypothesis test and `slice/following` for the follow reader.

## Tests, as the runner counts them (each cases file as one); all pass
| Package | Before | Now | Cases added |
|---|---:|---:|---|
| entities | 54 | 62 | 7, `citing` |
| ties | 58 | 79 | 7 `citing`, 8 `search`, 4 in `evidenced` |
| time | 104 | 129 | 10 `citing`, 10 `search`, 2 in `due`, 1 in `concerning` |

None dropped. One assertion moved because the promise changed: a document out of use answers `document_not_in_use`, not `value_not_captured`. Old tests ported: none; the old code has no gate on use, no find read by a dimension and no venue in this module. All three set-ups register the use and passage readers, or entities' judge. Dependents' tests were not run.

## Contract changes and their users
| Item | Change | Used by |
|---|---|---|
| entities `registerPassageJudge`, `PassageJudge`, `CitationRefused`, `Unchecked` | new | ties, time |
| entities `declareRelation`, `addIdentifier`, `resolve`, `testify` | three new refusals; `unchecked` on what they hold | money, organisations, analysis (tests) |
| ties: every citing act, `assertConnection`, `Connection`, `Placement` | the same | none outside ties |
| ties `judgeSharedIdentifier` | `document_not_in_use`, `text_unread`, `texts_unreadable`; a captured file is read through the slot alone | none |
| time: every citing act; `DatedFact`, `Attestation`, `DefinitionBasis`, `StageReading`, `Recurrence` | the same | obligations, organisations and the norm layers (code reads events; tests write them) |
| time `dueDate`, `DueAsk.office` | takes `{ venue }`; refuses `venue_unknown` | obligations |
| time `eventsConcerning` | optional window; refuses `date_malformed` | obligations, organisations |
| `TiesRecordType`, `TiesField`, `TiesPart`, `TimeRecordType`, `TimeField`, `TimePart` | new: what a search gets | none yet |

## What others must do
- **Test set-ups:** `organisations` registers a passage reader and a use reader. `judgments`, `law`, `obligations`, `policies`, `standards` register a use reader: their documents hold captured bytes and their set-ups draw dated facts from them. A passage reader there that answers `false` for a page a set-up cites now refuses it.
- **Composition root:** `registerPassageJudge` with `readPassage`, version `null`, on a hold that reaches the corpus; ties' `registerTextReader` with `intake/acquisition`'s reader; FOLLOW-UPS' table gains both.
- **`substrate/obligations`:** `eventsConcerning` with a window from the last occurrence, so the newest events are no longer the ones cut (item 300).
- **`slice/find`:** `source_link` is the record's edge and is in no answer of ties; find it with its document.

## Notices taken
`nxafssysa` (`9h9mg8`): `resolve` already runs on a member's request; its comment now says so of the background too. `nmddfq1wk` (`vkf4bz`): the one test citing it still holds. `nr1ge7pjr` (`db5gqr`) and `nmxgr64bm` (`yv57c1`): cited nowhere here; both grades are already shown apart. To be closed with the pull request.

## Decisions (technical), each with its tradeoff
1. **Entities gets a slot, not a new argument to `startEntities`.** *Cost:* the root fills one more slot; an argument would have broken ten set-ups that others are editing.
2. **`unchecked` is stored as of the first citation.** *Cost:* it does not clear when the text is read later; `readPassage` says how the passage stands now.
3. **The refusal comes before the act's other refusals,** so that nothing waits between what an act reads and its transaction. *Cost:* a member with two mistakes hears of the document first. An unseen document is still only "unknown".
4. **A captured file is read only by the text reader,** never by what is noted inline beside it. *Cost:* until the slot is filled, no captured file can be judged.
5. **An event is found as `readEvent` shows it,** though an attestation of it is hidden; its `by` and `recorded` are the first visible attestation's. Leaving it out whole would tell, by its absence, of the hidden one. Everything else resting on something hidden is left out whole.
6. **One look reads 2,000 visible records** and says when that cut it. In an order asked for, what lies past the bound cannot be reached. *Cost:* large teams see "bounded" until this is measured.
7. **Words match names, labels and members' words, not codes,** since a code's words are bound at the edge.
8. **`src/search.ts` is the same file in ties and time.** *Cost:* two copies. It judges conditions, pages and counts for any owner.
9. **A venue the profiles do not state is undetermined;** an action kind they do not hold is refused (`3c0nw4`).
10. **Tables changed in place,** as `BELOW.md` allows: nothing is installed.
11. **`proposeDeadline` and `dueDate` do not judge a commitment's passage.** They write nothing; the owner that adopts it does.

## Questions (all technical; the recommendation is followed meanwhile)
- `g89895`: it asks at which level a bound went unchecked and why; `readPassage` answers only `null`. Should `kernel/record` carry `found/passages`' level and reason? Recommend yes, before `slice/content` fills the reader; `unchecked` would then hold them.
- `v2aghh`: should the shared search file move to `kernel/dimension` or `found/query`? Recommend yes, once the other units show what they wrote; every dimension needs the same rules.
- `gkb9v6`, `v2aghh`: "left out whole" against an event with several attestations (decision 5). Recommend the entry say that an event rests on each attestation by itself.
- `t144kd`: a field of several values (`role`, `end`) cannot order an answer. Recommend as find's report does: "every field listed as sortable".

## Fixes
From `below2-ties-time-verify.md`: nine fixed; two rejected here, since another package must change first (V9, V10).

- **V1 fixed.** An event's status and where are now statements (`event_stated`), each kept with its attestation; a call reads the latest it may see, in a search, its count and `readEvent`. A status only hidden attestations state is `null`, and settles no condition. Merge, split and re-import keep what they did before.
- **V2 fixed.** An attestation named by its id is judged as one given is: `setWhere`, `addParticipant` and, beyond the finding, `chooseGoverning`, whose choice makes the document's date the event's. `correctParticipant` still asks nothing: it names no attestation, and carries on the one already held.
- **V3 fixed.** The rule is tested again after the wait. The new case fails without it.
- **V4 fixed.** The choice keeps the mark, and a derived connection keeps its two references'; the connection and its search hit say `unchecked` where any passage they cite or a member chose is.
- **V5 fixed.** The proposal keeps the mark, and `openTimeProposals` shows it.
- **V6 fixed.** `registerPassageJudge` takes a second function, whether a document is in use, asked once every passage is judged.
- **V7 fixed.** A new part, `verdict`: a member's latest on an inferred membership.
- **V8 fixed.** `81qzj2` has no exception for a derivation, so none makes a new pair with a document out of use. A pair held already stays as it was, and the answer says it is cut where a pair is left out.
- **V9 rejected here.** Real, but `kernel/record`'s `PassageRead.holds` carries neither the figure nor the level and reason, so nothing in these packages can say them. `PassageOutside` and `Unchecked` take them when it does.
- **V10 rejected here.** Real as upkeep, but no entry forbids it, and the file belongs in a package below both that this task may not change; `substrate/entities` is below both and is no place for it.
- **V11 fixed.** Every comment named is wrapped, with the others found past 120 columns in the three packages' source.

### Contract changes
| Item | Change | Reason | Contracts using it |
|---|---|---|---|
| time `Event.status` | may be `null` | V1 | none; no dependent's code reads it |
| time `addParticipant`, `chooseGoverning` | refuse `CitationRefused` | V2 | none |
| time `openTimeProposals` | each may carry `unchecked` | V5 | none |
| entities `registerPassageJudge`, `DocumentUse` | a third argument; new type | V6 | none (ties' test set-up) |
| ties `TiesPart` | gains `verdict` | V7 | none |
| ties `Connection`, `Derived`, `deriveThrough` | promises only | V4, V8 | none |

All dependents type-check. Tests: ties 83, time 134, entities 63, all pass; ten cases added, none dropped or weakened.

### For others
- **Composition root:** `registerPassageJudge` also takes `(ctx, document)` answering the `inUse` of `kernel/record`'s `heldAndVisible`.
- **After a release:** nothing tells ties that a document is back in use, so a pair left out waits for its entity's next changed resolution or a member's `deriveThrough`; until then reads say the set is cut.
- **Seen beside the findings, not changed:** the larger event an event is held `within` is not kept with the attestation that states it, so `readEvent` shows it to a call that sees the larger event but not that attestation. A search does not show it.
