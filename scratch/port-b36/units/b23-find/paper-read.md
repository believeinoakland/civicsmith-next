# b23-find, read blind: what governs over paper.md (ngr6pbg2n)

Read against `origin/claude/br-walk-joint`. Nothing was run. Where this page is silent, the paper stands.
Names as in the paper: `chains`, `seen`, `kinds`, `explore` = ui/find/src/explore-*.ts; `evidence` = substrate/ties/src/evidenced.ts.

**Verdict: the shape stands (one read in ties, joined by hop in ui/find). READY TO BUILD with points 1 to 6 below.** Point 1 is a real hole: as drawn, the paper leaves the flaw in the default walk between two ends.

I looked at the other shape, joining in the walk (a `states` on `Relationship` and `Hop`). It isn't smaller. It changes kernel/dimension and traverse for everybody. It can't join where the kinds asked leave the source out (Positions ticked). The passage and the member, which no hop carries, would need a read of ties all the same.

## What must change

### 1. The read tells the relation's kind, else a source in the middle of a chain is never joined (weighs most)
Paper, section 3: "A `step_source` hop finds its relation through the answer, and the relation's hop anywhere in the same walk."
In a walk with an end it isn't there. traverse/src/walk.ts keeps of a walk with `to` only the paths whose last hop reaches the end. Into a node on the way only the best path is carried on, and the source (C) beats its relation (D). So in "between two ends" every source on the way but the last step stands alone. That is the default walk (no kind ticked, 8 steps). The paper would say beneath it "It may have been taken back", which is untrue. Its case 3 passes only on made-up data that puts the relation's hop in the same walk.

So the op is this, in place of the paper's section 2:
```ts
/** A declared relation as the sources attached to it state it: its kind, `null` where the relation no longer stands;
 *  its standing sources that the call may see, in the order attached, the first `STEP_SOURCES_TOLD` and any that was
 *  asked for by its own id; and whether there are more of them that the call may see. */
export type StepStated = {
  readonly relation: RelationId;
  readonly kind: RelationKind | null;
  readonly sources: readonly Connection[];   // never empty
  readonly more: boolean;
};
/** Takes ids, each of a declared relation or of an attached source, and answers each relation named, or stated by a
 *  source named, once, with its sources. One with no source that the call may see, and an id that is unknown, withdrawn
 *  or not the call's to see, is left out, and nothing says so. */
export const stepSources: Op<{ readonly of: readonly string[] }, { readonly steps: readonly StepStated[] }, ArgumentsMalformed | EndUnknown, "look">;
```
- `stepSourcesRun`, in this order:
  1. Read the `step_source` rows, not withdrawn, whose `relation` is among the ids, or is the relation of a row whose `id` is among them (one SELECT with `json_each`, `ORDER BY seq`). A row named by its own id must itself pass `seenBy` before its relation is looked at: a hidden source's id must not open its relation.
  2. Filter by `seenBy`. Only then group, cut at 10 and set `more`.
  3. For the kinds: one `call(state.ops, ctx, relationsOf, { entity: from })` for each different `from_id` left. A relation not in the answer has `kind: null`. If the call is refused, refuse the whole with `end_unknown`. Never answer `null` for what couldn't be read, since `null` is told as "no longer stands".
- New to the caller is only the relation's id and kind, which `relationsOf` tells to whoever sees the entity. It is asked with the caller's own context.
- As the paper has it: `["interface"]`; over 500 ids or a wrong type is `arguments_malformed`; the screen asks in parts of 500; the two comments mended; `STEPS_ASKED_MAX` and `STEP_SOURCES_TOLD`; no column or migration.
- `StepSource` goes out. Where a passage is listed, the several sources of one step come together by this answer, also when the walk carried only one of them.

### 2. ui/find: one hop type, one rule
```ts
export type Step = Hop & { readonly states?: { readonly walked: Hop; readonly told: StepStated }; readonly untold?: "waiting" | "unread" };
```
Ids asked: of every hop walked, the id where it is `presented: "declared"` and its owner is substrate-entities, or where its kind is `step_source`.

`joinedHop(hop, told)` begins at `hop.states?.walked ?? hop` and finds the entry by relation id or by the id of any of its sources:
- Entry with a source, and either a declared hop or an entry with a `kind`: joined. `id`, `kind`, `owner`, `presented` are those of `told.sources[0]` (id; `step_source`; substrate-ties; graded, C). `leaves`, `reaches`, `forward` are the walked hop's: `attachRun` writes the relation's own ends, so the direction is the same. `undetermined: false`, `derivation: null`.
- `cites` = the documents of `told.sources`, and not the union with the relation's own citation as the paper has it. That citation is no evidence (pmmj9c), and a source-only hop doesn't have it, so the same step would cite differently from walk to walk.
- The word comes from `told.kind` with owner substrate-entities, else from the walked declared hop.
- `step_source` hop, entry's `kind: null`: stays as walked ("Stated in a source", C, its dates undetermined), and beneath: `stated-alone`. No attaching is offered there.
- `step_source` hop, no entry or no reading: as walked today, nothing added.
- Declared hop, no entry: as today. Its reading waiting or refused: `untold`, as in the paper's table (the letter stays D; no "declared, not evidenced", no lead tag).

`keyOf` goes by `states?.told.relation ?? id`. Two relations between the same two stay two chains, and a source can't join a relation other than its own, in either direction.

`joinedWalk`: join every hop; keep the first of chains with equal keys; `weigh` (chains, last function) again only those that hold a joined step; then **sort stably by number of steps and by strength, and by nothing else** (point 3). `bounds`, `hubs`, `truncated`, `atDepth`, `reached` stay the walk's. Counts are of the joined chains.

`attaching` sends `states.told.relation` (or the declared hop's id) as `relation`.

### 3. Decision 3 (joined chains last among equals): the explicit rule goes out, with its sentence
It comes about by itself. A source has no dates, so traverse already puts a chain that holds one after those whose start is known (`comparePaths`: a `null` start last). With no kind ticked, the stable sort therefore moves nothing. With kinds ticked, a chain that rises from D to C comes after the C chains that were there. So no third key, no case for it, and `screen.explore.direct-says` stays as it is: it already says that the one with the earlier date comes first, and no date is claimed for a joined step.
Don't make ties answer `timeless` for sources. ties dates none of its connections on purpose, and slice/question-reading walks them too.

### 4. `withdrawStepSource` comes in, small
It isn't needed for the joining to be true, since every joined step says that a member holds it. But this unit raises what a wrong attachment does. Today "declared, not evidenced" stays beside it; from now on it goes, and the lead tag with it, for the whole team. The way back is for its author alone (e59nnh, ruling 304), and no screen has it. It is about 10 lines in the pattern of `withdrawConnection` in ui/document/src/tied.ts:98, 133-139, and the words of the act stand already (acts.ts:1470):
- in "Show each step's source", on a passage's line, only where `assertedBy.member === view.me?.member`: `act(OPS.withdrawStepSource, { key, tone: "quiet", args: ({ reason }) => ({ connection, reason }) })`, which then closes `checking` and `opened`;
- its line in `ops.ts`; one assertion in case 2 below (offered on one's own passage, not on another's).
No confirmation of its own, no list, no history. So notice-withdraw-source.md is raised only if this is left out.

### 5. Grade and words
- C, not a lead, by the relation's kind: right (tehk02 says C). Nothing firmer: the phrase "by a passage that a member says states it" stands in the chain's line itself and not only when it is opened. Keep it there.
- `stated-alone` becomes: "What it states no longer stands in the record." The read now knows it, so no "may". "Too common to walk" falls away as a case.
- `declared-means` changed as the paper says ("nothing that you can see in the record"). ui/subjects uses the same word, and it is true there too.
- `graph-source-means`: "graded C". Stands.
- New words: `stated`, `stated-by`, `stated-more`, `stated-alone`, `stated-unread`, `screen.document.cells`.
- `assertedBy.member` is the handle (ui/document says it so): fine to show.

### 6. What is asked where
- `seen:naming`: the asks for `stepSources` go beside the names in the same `each`; tell the two apart by `"steps" in value`. `passedIn` passes the second by.
- The built chain's own ask `stated`: stands. It goes by `states?.walked ?? hop`, and is asked only where such a hop is in it.
- An `each` with no such reading counts as none attached, so the old cases stand.

## What stands as drawn
- Sight before the 10 and before `more`; a hidden source told by nothing. `seenBy` covers both ends, every document cited, a withdrawn source (by the SELECT) and a passage whose paper is gone.
- `step_source` out of `kinds:115`; the sources then come by the read for every group.
- The picture as one line; "Attach a source" on a joined step; `checking` and `opened` closed after an act.
- ui/subjects left out, as a notice. It holds **two** places, not one: see notice-person-ties.md.
- "csv!A1:C3" in `placeOf`: in. It is an open notice on this package, and this unit is the first to say such a place on Explore. `Placed` gains `sheet?`, `range?`, `cell?`. Decision 7 stands.

## What goes out
- `StepSource`, the two lists of ids, top-level `more`; the search for the relation's hop in the walk; the union of citations.
- The third sorting key and the change of `direct-says`.
- Cases: of ties, "asked by both, once" and "the eleventh by its own id" as cases of their own; of ui/find, the order beyond one assertion, and "Ties ticked asks for no `step_source`".

## Cases (few, in two small files of their own)
ties, `test/workers/step-sources.cases.ts`:
1. Two relations of different kinds between the same two, a source each. Asked by one's relation id and the other's source id: each told once with its own kind and its own source.
2. Somebody who may not see the document: the same answer by relation id and by source id as for an unknown id; with eleven sources, one hidden from them: ten and `more: false`.
3. The relation withdrawn: `kind: null` with its source. The source withdrawn: left out. 501 ids refused.

ui/find, `test/joined.test.ts`:
1. Declared hop and source hop, one source: one chain, C, "Member of" and the phrase, no lead, no "not evidenced".
2. Two sources: one chain, both passages with their members; taking back offered on one's own alone.
3. **A chain between two ends that holds the source's hop alone in the middle, the relation's hop nowhere in the walk: joined by the answer's kind.** Beside it, a chain with the declared hop and another D step: joined, still D and a lead.
4. `kind: null`: `stated-alone`, nothing to attach. Refused read: `stated-unread`, no lead tag. Nothing told: as today.
5. Positions ticked, no source walked: a declared D chain becomes C and comes before a graded D chain as long as it. Attaching from it sends the relation's id.
6. "csv" gives cells; another sheet its `ref`.

## The paper's claims of other notices, against the code
| Claim | By the code |
|---|---|
| n5nfnn1eh, first report: mended by the joint | True: kinds and questions listed, `allSearched`, `listedNamed`, records-said.ts, lanes named, counted words, empty search told |
| n5nfnn1eh, second report ("csv") | Not in the joint (`placeOf` says `ref`). Both reports share one id, so **n5nfnn1eh isn't closed whole with the joint**, but when this unit lands |
| n1w2k56g9 | True: `recordedThere`, "recorded from this passage", each once |
| n8rh445th, points 1 and 2; event names and the preset's day of 3 | True: `checked-uncited`, the lead tag, `absent`, `boundsTyped`, `saidAs` |
| n8rh445th, the picture doesn't reach the end | Rightly seen as not mended. It is accounted for in docs/engineering/slices/port/owed/walk-find.md as owed by ui/shell `graph`; ui/shell's open notices on `graph` (nq3es252q) don't hold it. Port raises it there before closing n8rh445th |
| n6xsf3nf9 | True: the document read here is said at both presses, passages are searched too, and the open register's refusal says why it still needs the address |
| b22-money/notice-ui-find.md | Out, agreed |

## The paper's decisions
1 agreed (joined where drawn). 2 agreed, with the kind from the read. 3 overruled as a rule of its own (point 3). 4 agreed, only where the relation no longer stands. 5, 6, 7 agreed. Nothing is Bob's.

## Who must act
As the paper's section 9, with `StepStated` for `StepSource`. New exported type: edge/words test/unmet-types.ts.

## Size after
ties 65 code and contract, 70 test. ui/find 150 code (10 of it taking back, 8 "csv"), 120 test. edge/words 10. Owed page and CLAUDE.md 15. **About 430 lines, 225 of them code** (the paper: 545). No migration. To be built after the joint is on main.
If less is wanted, "csv" (about 20 with its case) can go by itself, and n5nfnn1eh then stays open.
