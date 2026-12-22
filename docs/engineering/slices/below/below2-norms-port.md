# Wave 2, `substrate/norms` and its four layers

Branch `claude/below2-norms`. All the changes asked are made, contracts first. **One call in another package's test must change before the tree type-checks: see "What other packages must do".**

## What was done
1. **Citations (A K1, B K1).** Every act and proposal that takes a passage asks the record of each one it names, its detail's included: declarations, portions, forces, relations, overrides, adoptions, impositions, known-through records, proposals and their taking up, and a proceeding's caption. New refusals: `document_not_in_use`, `passage_outside_document`, and `passages_unreadable` while no passage reader is registered. A place that cannot be told is admitted, held, and stated by every read. Facts already held are never asked about.
2. **The wait.** The record's answer is asynchronous, so an act is judged, waits, is judged again, and is written in the same turn (`src/cited.ts`). Of two members taking one proposal up at once, the second is told `proposal_adopted`.
3. **Find (C §3.1).** `openNorms` declares fields, `find`, `count` and `recordedAt` once, for all four layers' norms (`src/find.ts`). The layers register no dimension.
4. **"Newer".** A withdrawn document's passage still says whether a newer capture holds it (already so; now also tested with none newer). `PassageStanding.newerCapture` tells `none` from `unread` (`pr6j14`).
5. **Focus.** `norm` is the one team-wide bundle type here; its reader answers `null`.
6. **Policies' comment** and `CLAUDE.md` name `slice/content` for `member_account` (C T1). Every set-up registers a use reader.

## Tests, as the runner counts them (each cases file as one)
| Package | Before | Now | Added |
|---|---:|---:|---|
| norms | 135 | 161 | 24 cases: `cited` 12, `find` 12 |
| law, standards, policies | 53, 41, 56 | 54, 42, 57 | 1 each: its acts' passages |
| judgments | 50 | 52 | 2: links and treatments, captions |

All pass. In the full run one norms assertion failed, on the new `newerCapture` field; it was corrected and its file alone rerun. None dropped or weakened: expected values gained the new fields, and calls gained `await`. The old test of `recordedBy` (standards R49) was reworked for `recordedAt`: the facts beside a norm count, proposals never. Its field names and withdrawal mark have no place in the new answer. The old code asked nothing of a file's verdict here.

## Contract changes and their users
| Item | Change | Reason | Used by |
|---|---|---|---|
| `writeRelation`, `writeOverride` | answer a promise | `readPassage` waits | the four layers (done); **obligations' test** |
| Eight ops of norms (six acts, proposing and taking up); `relateLaw`, `incorporate`, `recordImplements`, `recordOverride`, `linkJudgment`, `recordTreatment`, `registerProceeding`, `correctProceeding` | may refuse `CitationRefused` | K1 | obligations' and analysis' tests call some; none matches on codes |
| `Norm`, `HeldPortion`, `ProvisionForce`, `Relation`, `Override`, `Adoption`, `Imposition`, `KnownThrough`, `HeldProposal` | gain `placeUndetermined`; `HeldPortion` also `by`, `at` | `g89895`; `recordedAt` must name who recorded | read by obligations and analysis; additive |
| `PassageStanding` | gains `newerCapture` | `pr6j14` | none outside norms |
| `ProceedingFacet` | gains `captionPlaceUndetermined` | `g89895` | none |
| New: `judgeCited`, `CitationRefused`, `PassageOutsideDocument`, `PlaceUndetermined`, `FIND_SCAN_MAX` | | judgments has no hold on the record | judgments |

Tables: `place_undetermined` is new; `portion` gains `by` and `at`; `proceeding_facet` gains `caption_undetermined`. Nothing is installed, so none has a migration step. New dependency of norms: `found/query`.

## What other packages must do
- **`substrate/obligations`:** `test/workers/powers.cases.ts:279`, `await writeOverride(...)`. It is the only type error the change leaves in obligations and analysis.
- **`substrate/obligations`, `substrate/analysis`:** their set-ups must register a use reader and a passage reader, or `declareNorm` is refused there. Analysis registers both, obligations only the passage reader.
- **`substrate/analysis`:** its `passageHeld` admits a passage when no reader is registered; norms refuses. One rule is wanted.

## Notices taken
`nj5ehwg05` (`0vn2hx`): the wording was already the address's; the read and its tests now also tell an unread history apart. To be closed with the pull request.

## Decisions (technical), each with its tradeoff
1. **An unfilled passage slot refuses**, as `BELOW.md`'s rule says, rather than counting as undetermined. *Cost:* no norm can be declared before `slice/content` fills it.
2. **The undetermined place is kept as known when recorded.** *Cost:* a read may still state it after the text was read; asking again would make every read wait.
3. **Each layer asks through the core** (`judgeCited`), so judgments needs no hold on the record. *Cost:* one more item on the core.
4. **A search leaves out more than `readNorm`:** a released policy resting on hidden material, or a reading-room standard asked by the assistant, is absent whole (`v2aghh`), though `readNorm` answers it with parts withheld.
5. **A layer's own detail is not searched** (a standard's edition, a judgment's form), since the core never reads into it. *Cost:* those words are found only where the citation holds them.
6. **A bound not stated is undetermined against a comparison and absent for `has:`.** *Cost:* many norms state no end, so a search by `ends` lists them as undetermined.
7. **Grounds are on the capture scale, undetermined,** as the core is not told how a document's capture was graded. A not-found entry citing nothing is its declarer's testimony.
8. **Days are answered by the in-force read,** so repeals and known-through records count. *Cost:* a norm is read at up to five days.
9. **One look reads 1,000 norms** (`FIND_SCAN_MAX`); an order by a field covers only those, and says `bounded`. Not measured beyond the test.
10. **A policy kept to projects' sight names no focus.** A restriction may name several projects and says who sees it, not what it is about. *Cost:* a litigation hold on that project does not hold the policy itself.

## Questions (technical; recommendations followed meanwhile)
- `g89895` asks "at which level, and why"; `readPassage` answers only `null`. Recommend that `kernel/record`'s passage reader may answer `checkExtentBounds`' level and reason, and that `PlaceUndetermined` then carry them.
- `6v3f9w`, `zvg7vw`: should a hold on a project reach a policy captured from its confidential material (decision 10)? Recommend no: its source document is held by the project itself. If yes, `focusOf` must be able to name several projects.
