# b23-find: a source beside the step it is a source for (ngr6pbg2n)

Read from the code alone; nothing was run or changed. Lines are those of `origin/claude/br-walk-joint` (the joint), under `packages/`. `chains`, `seen`, `kinds`, `explore` = ui/find/src/explore-chains.ts, explore-seen.ts, explore-kinds.ts, explore.ts. `evidence` = substrate/ties/src/evidenced.ts.

## 1. What is asked, and what the code does
Asked (77x9wk, tehk02): a declared step with a passage attached is one step, still "Member of", graded C, with its passage, and told as the reading of the member who attached it. No second chain.

Today:
- `evidence:attachRun` writes a connection of its own, kind `step_source`, grade C, and keeps which relation it is for in the column `relation` (indexed). No op tells that column: `connectionsOf` leaves it out, and `stepSourcesOf` (ties contract.ts:744) takes the handle.
- The contract promises more than is done: "which a walk takes in the declared hop's place" (contract.ts:721-722).
- The walk answers both, each a hop of its own. `chains:60` and `kinds:153` draw both as they come.

Four things in the walk decide the shape of the mend:
1. **Of two ways into one thing only the best is carried on** (traverse contract, `Walked`). So a longer chain may hold the source's hop alone (C beats D), or the declared hop alone (where another step is D, the declared wins, since it is timeless and the source undated). Dropping the declared chain "where the same chain with the source stands beside it", as paper-read.md has it, misses both. The joining is therefore **by hop, in both directions**, and then equal chains become one.
2. **The source is undetermined on every day** (ties neighbours.ts:27, 66); the declared relation is timeless (entities neighbours.ts:82-84). A joined step takes its dates from the relation. Else each would read "the dates of a step don't settle".
3. **The groups part the two.** `member_of` stands under Positions, others under Money and Same person, and `step_source` under Ties alone (`kinds:115`). With Positions ticked the source is never walked, and the step says "not evidenced" though it is. With Ties ticked, sources of memberships come as "Stated in a source".
4. Once joined, a chain's grade rises from D to C, so the walk's order no longer holds and is made again.

## 2. The read in substrate/ties
```ts
/** The most ids one call of `stepSources` takes, and the most sources it tells of one relation. */
export const STEPS_ASKED_MAX: 500;
export const STEP_SOURCES_TOLD: 10;

/** A source attached to a declared relation, with the relation it is for. */
export type StepSource = { readonly relation: RelationId; readonly source: Connection };

/** Takes ids of declared relations and of attached sources, and answers the standing sources the call may see: of each
 *  relation its first `STEP_SOURCES_TOLD`, in the order attached, and each source asked for by its own id; every source
 *  once. `more` names the relations that have further ones the call may see. An id that is unknown, withdrawn or not the
 *  call's to see is left out, and nothing says so. Whether a relation still stands is entities' to say. Admitted to a
 *  member's session. */
// canon:tehk02, canon:8vc2p7
export const stepSources: Op<
  { readonly relations: readonly string[]; readonly sources: readonly string[] },
  { readonly stated: readonly StepSource[]; readonly more: readonly RelationId[] },
  ArgumentsMalformed,
  "look"
>;
```
- **Who may call:** `["interface"]`, as `themesOf` (declare.ts:500). The assistant isn't admitted: that would change what an AI is told of its tools, which is held.
- **Who sees what:** `seenBy` decides, as in the walk: both ends, every document cited, and the passage still standing. Somebody who may not see the document or an end gets the same answer as if nothing were attached, and the step reads as today. Sight is applied **before** the 10 are counted and before `more`, so neither moves for a hidden source. New to a caller is only which relation a source they see already belongs to; a relation between two they see is told to them by entities anyway.
- **Limits:** over 500 ids in both lists together, or one that is no text, is `arguments_malformed`. No page: the screen asks in parts of 500.
- **Two comments mended:** `attachStepSource` ("... which a walk gives beside the declared hop; `stepSources` tells which relation it is for") and `withdrawStepSource` ("the relation is then declared alone, unless another source stands").
- Code: `stepSourcesRun` beside `stepSourcesFor` (one SELECT with `json_each` over `relation` and `id`), its parser, its line in start.ts. No column, migration or event.

## 3. ui/find
- **Asked** (`seen:naming`): beside the names, in the same `each`, `stepSources` with the walk's declared hops of entities and its `step_source` hops, in parts of 500. An element of `each` becomes `readonly Passed[] | { stated, more }`; `passedIn` (`seen:288`) passes the second by. So does one ask of its own, `stated`, for the declared and joined steps of the chain the member built, whose steps lie in memory and aren't walked again.
- **Joined** (new file `explore-joined.ts`, about 70 lines): `joinedHop(hop, told)` gives a hop of ui/find's own type:
```ts
/** A step as it is drawn: as walked, or a declared one with the sources attached to it. */
export type Step = Hop & { readonly states?: { readonly hop: Hop; readonly sources: readonly StepSource[]; readonly more: boolean };
                           readonly told?: "waiting" | "unread" };
```
  The joined step has the id, kind, owner and grade of its first source (all are C), the union of what relation and sources cite, and `undetermined` and direction of the declared hop, kept in `states.hop`. So `letterOf`, `chainGrade`, `weigh`, `citedBy`, `checkedAs` and `drawnAs` are right as they stand, and "Check this chain" asks about the evidenced step. Joining again begins at `states.hop`. A `step_source` hop finds its relation through the answer, and the relation's hop anywhere in the same walk.
- `joinedWalk(named)`: joins every hop, keeps the first of equal chains (`keyOf` goes by the relation's id, so what is open stays open once a source is attached), weighs the changed ones anew, and sorts stably: fewest steps, strongest weakest step, and among equals those with a joined step last. Used in `drawn`, `around`, `between` and for the shorter paths (`chains:479`). Counts are of the joined chains.
- **`kinds:115`** loses `step_source`: a source is no kind of tie, and every group now gets its steps' sources by the read. With no kind ticked the walk still brings them.
- **`stepWord`** of a joined step is the relation's word. **`attaching`** is offered for a declared and for a joined step (another passage can be attached today, since the declared chain stays), and sends the relation's id, `states.hop.id`. After it, `checking` and `opened` are closed, since what they hold was asked of the chain before.
- **`placeOf`** (parts.ts:247): of a place whose `sheet` is "csv", "Cells A1:C3", from `range` or `cell`. See section 5.

## 4. What the screen shows
| Case | Shown |
|---|---|
| No source | as today: "Member of, declared, not evidenced", D, a lead, "Attach a source" |
| One | one chain: "Tobias Fenn → Member of, by a passage that a member says states it → Dray and Sons", C, no lead tag. "Show each step's source": the passage's document and page, and "ann says that this passage states it." |
| Several | the same one chain; each passage on a line with its member; where `more`, "More passages are attached than are listed here." |
| Two relations between the same two, both with sources | two chains, each by its own word |
| In a longer chain | the step is joined wherever it stands; another declared step keeps the chain a lead at D |
| Source seen, relation not in the walk (taken back, or too common to walk) | the chain stays "Stated in a source", C, and beneath: "What it states isn't among the connections followed here. It may have been taken back." |
| The read is awaited | the step says "Still loading" (`screen.shell.loading`) in place of "declared, not evidenced" |
| The read failed | D stands, and in place of "declared, not evidenced" and of the lead tag: Undetermined, "because it couldn't be read whether a passage is attached to this step" |
| Reader who may not see the document | as with no source, in every word and count |
| The picture | one line, kind `source`, the word "Member of", and its card says by what; no second line |
| The built chain | joined likewise, by its own ask |

`asks` asks for every declared step, so a walk with no such reading beside it counts as having none. That also keeps the old cases' made-up walks (`each: []`) true.

## 5. The other notices on ui/find
| Notice | Verdict |
|---|---|
| n5nfnn1eh, first report (Find, 8 points) | other change; the joint mends it. Port closes it |
| n5nfnn1eh, second report = b22-walk2/notice-ui-find.md ("csv!A1:C3") | **in**, 12 lines: this unit is the first to say a passage's place on Explore. ui/subjects' half stands open there already (its point 7) |
| n1w2k56g9 (what is recorded here) | other change; the joint mends it (`recordedThere`) |
| n8rh445th (Explore) | other change on the same screen. Points 1 and 2 and the event names and day of 3 are mended by the joint. **Not seen mended:** "the picture shows two steps round the start, not the chain asked for to its end". Stays out; to be asked of Port before they close it |
| n6xsf3nf9 (registers) | other change; the joint mends it |
| b22-money/notice-ui-find.md (a money step's stage and period) | **out**: true only after money lands, needs `factLabelsOf`, and has its own pattern in money's ui/subjects/src/person-graph.ts (`moneySaid`). It can be built on this unit's `each`, about 60 lines, as the next on ui/find |

## 6. Words (edge/words)
`find-screens.ts`, new:
- `screen.explore.stated`: "by a passage that a member says states it"
- `screen.explore.stated-by`: "{member} says that this passage states it."
- `screen.explore.stated-more`: "More passages are attached than are listed here."
- `screen.explore.stated-alone`: "What it states isn't among the connections followed here. It may have been taken back."
- `screen.explore.stated-unread`: "because it couldn't be read whether a passage is attached to this step"

`find-screens.ts`, changed:
- `direct-says` (:698): after "then the one with the earlier date": ", and after those one with a step that rests on a passage a member attached".
- `declared-means` (:691): "A member declared this, and nothing that you can see in the record shows it yet." (said alike to who can't see a source and where none is.)

`screens.ts`, new: `screen.document.cells`: "Cells {cells}". `outside/screens.ts`, `graph-source-means`: "graded like that document" becomes "graded C", as it is (4c74gj). The name of `step_source` and the words of the two acts stay. `acts.ts` has authored acts only, and the read has no new code of refusal.

**Where money is met** (branch claude/sm-b22-money, which holds the joint already): it changes `a-payment`, `day-untold` and `step-paid` in find-screens.ts, four lines of outside/screens.ts and much of screens.ts, but not the sentences changed here; nothing in ui/find/src or substrate/ties. Whoever lands second takes main in; no overlap of meaning. It rewrites ui/subjects/src/person-graph.ts, hence section 9.

## 7. Contract sizes
substrate/ties 72,665 bytes, about 74,700 after (limit 100,000). ui/find 3,327, unchanged.

## 8. Cases
**Old cases made untrue: none found by reading.** Looked at: ui/find test/find.test.ts:621-632 (D, lead, attach; its walk has no read beside it: stands), :602-617 (key "built REL-1": stands), said.test.ts:215-243 (hops of substrate-time, graded: stands); find.test.ts:101 (`misnamed`) takes the new op from ties' own exports. ties evidenced.cases.ts:318-352 walks `step_source` by name and stands; start.cases.ts:24-36 lists kinds, unchanged. To search again once written: edge/words' lists of exported types (test/unmet-types.ts) for `StepSource`.

**New, ties** (`test/workers/step-sources.cases.ts` with its own small `.test.ts`):
1. Two relations between the same two, a source each: each told with its own relation; asked by the source's id, the same; asked by both, once.
2. Who may not see the document gets what an unknown id gets, and of eleven sources, one hidden, no `more`.
3. Eleven seen: the first ten and `more`; the eleventh comes by its own id. A withdrawn source is left out. 501 ids are refused.

**New, ui/find** (`test/joined.test.ts`):
1. One source: one chain, C, "Member of", no lead, no "not evidenced"; `checkedAs` sends the source.
2. Two sources: one chain, both passages with their members.
3. A longer chain that holds the source's hop alone, and one that holds the declared alone: both joined; the second still a lead for its other step.
4. Undetermined only where another step is. Order: a joined chain passes a D chain as long as it, and stands after a graded C.
5. Source with no relation in the walk: `stated-alone`. Refused read: `stated-unread`, no lead tag.
6. Attach from a joined chain sends the relation's id; what was open stays open.
7. The built chain is joined by its own ask. Ties ticked asks for no `step_source`.
8. "csv" gives cells; a sheet of another name its `ref`.

## 9. Who must act (`docs/engineering/slices/port/owed/b23-find.md`)
- `substrate/ties` `stepSources`, `StepSource`, `STEPS_ASKED_MAX`, `STEP_SOURCES_TOLD` -> none: new, and ui/find is in step here.
- `substrate/ties` `attachStepSource`, `withdrawStepSource` -> none: their comments say what was so already.

**Notices to raise with the landing** (by the coordinator):
- ui/subjects, the person's picture, flaw, weight 3: `person-graph.ts` draws a declared step and its source as two lines, and says of the first that nothing shows it. Should be one, by `stepSources`, as in ui/find. About 40 lines; out here because money rewrites that file and lands later.
- ui/find `explore`, flaw, weight 3: no screen offers `withdrawStepSource`, though the act of attaching is called reversible by it. With this unit a passage attached by mistake makes the step evidence, and only its author could take it back (e59nnh). Should: "Take back this source" beside one's own passage. About 20 lines. If the reader holds that it must come with the joining, it goes in here.

## 10. Decided (sessions, under Bob's delegation of technical questions; none of it his words)
1. A declared step with a source is one step, **joined where it is drawn and not in the walk**. ties alone tells which relation a source is for. *Tradeoff:* each screen that draws a walk joins for itself, and the assistant still reads two hops. In return kernel/dimension and traverse stay as they are, and tehk02's "an evidenced connection graded in its own right" stays true of the record.
2. The joined step is C and no lead: the grade is the source's, the kind and the dates are the relation's, and the words say that a member reads the passage so.
3. Of chains equal in steps and strength, a joined one stands last, and the screen says so. *Tradeoff:* a walk tells no chain's date, so the third rule of y0f0b8 can't be applied to a chain changed here. Giving `timeless` to sources in ties would settle it for a walk of every kind, and not for one by group.
4. A source whose relation isn't followed keeps its own name and says that.
5. Ten passages of a relation are told, and that there are more.
6. A hidden source is told by nothing. So two members may see one step at D and at C, as they do today with the second chain.
7. A sheet named "csv" is taken for the reader's own name of a CSV file's one table. *Tradeoff:* a workbook whose sheet is called "csv" loses that name beside its cells.

Nothing here is Bob's to decide.

## 11. Size
ties: 55 code and contract, 90 test. ui/find: 170 code, 190 test. edge/words: 20. Owed page and CLAUDE.md's file list: 20. About 545 lines, 235 of them code. No migration, no stored row changes. To be built after the joint is on main.
