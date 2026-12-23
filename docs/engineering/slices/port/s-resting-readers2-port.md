# What rests on a document in the substrate, and a source's later row: report

23 December 2026, branch `claude/s-resting-readers2`. Contract first and added to; nothing here was in the old code, which kept no such readers and passed later rows over. How each package is built is in its `CLAUDE.md`.

**Done**

1. *What rests on a document by no edge* is told in `substrate/entities`, `ties`, `analysis`, `contracts` and `judgments`. `app/plane`, which landed meanwhile, registers them, so a document can now be limited afterward in the whole program ("Once projects is built", below).
2. *A line or a vote is corrected* when its source's row says otherwise later. The one before is kept, naming what took its place, and the record's cascade flags what cites it.
3. *Names found by their words:* left in `OWED.md`. It takes an index with its migration and rebuild, and a change of find's lane.
4. *Obligations' wake,* measured with 700 events of one body in workerd: 5.0 s to read them and about 6 s for one obligation, longer the more there are. Most of it was the order of events, worked out anew at each comparison; now 1.5 s. The wake then goes through 200 instances a firing, about 0.6 s, however many there are.
5. *A closure list's citation* was left: `s-place-data` was not on `main`. It landed since, and `OWED.md` lists the citation under `found/civil-time`.

## Each table that names a document

| Table | Judged |
|---|---|
| entities: relation, identifier | told: everybody sees them still, without what shows them |
| entities: reference, resolution, testimony, report, stale mark | none: read only with their document |
| ties: connection | told where a member asserted, attached or confirmed it; what a rule joined goes with either document |
| ties: placement | told of a member's; a machine's hunch is nobody's yet |
| ties: choice, shared, derivation, derivation made, awaiting use | none: they say something of a connection or a run, and go or stay with it |
| analysis: table, set, draw and visit, calculation, workbook and binding, evidence, ingest | told where something besides stays, or another project made it |
| analysis: money binding, stalings, roster matches | none: their table's or calculation's |
| analysis: pattern result, proposal | none: the machine makes the one anew each hour; nobody has taken up the other |
| contracts: the terms' files | told, always: a contract is known by its entity |
| contracts: subcontract | none: seen only with the document stating it |
| judgments: a proceeding's facet | told by its caption. It does keep a table, which `OWED.md` denied |
| law, standards, policies, traverse | none: no table; `substrate/norms` tells of their norms |

## Contract changes

| Package | Change | Users |
|---|---|---|
| `kernel/record` | `OutsideReader`, `standsOutside` new | ties, analysis, organisations, obligations; `app/plane` |
| entities, ties, analysis, contracts, judgments | `entitiesResting`, `connectionsResting`, `analysesResting`, `calculationsOutside`, `contractsResting`, `proceedingsResting` new | `app/plane` |
| organisations, obligations | `linesOutside`, `dutiesOutside` new | `app/plane` |
| `substrate/time` | `eventsOutside` answers a participant too; `importSourceRows` answers `corrected` and corrects a vote, a mover, a seconder | following (done here); those that read the first are unchanged by it |
| `substrate/organisations` | `importSourceLines` may answer `corrected` with `before`; `Line.withdrawn.replacedBy`, optional | following (done here) |
| `substrate/obligations` | `startObligations`, `SourceUnread`: comments; no event is cut from the consumer's reading any more | none by type |
| `app/plane` | none; `RESTING_UNREAD` is gone, and the five readers and `standsOutside` are wired | — |
| `slice/following` | `HandedOn`: comment; `moved` counts corrected events, `lines` corrected lines | none |

Migrations: `participant.by_source`, an index of absorbed events, `line_withdrawal.replaced_by`, `run.under` and `run.instance`, each tested against the shape before. No code a member meets is new, so `edge/words` has none to word.

## Tests

29 cases added; no old test was ported, none dropped. The ten packages changed ran once and pass: 1,241 tests, `slice/following` among them. One old case of obligations first failed there, by the order two ids happened to fall in: it looked after one firing, and now looks after the whole pass; its file ran again. Every package that uses these type-checks, `edge/words`' test of codes passes, `biome check` is clean and no citation is stale. The walk of `e2e/journeys` that asserted that nothing can be limited now limits a document, refused first for a relation that cites it; it and `app/plane`'s tests pass, 31, on the merged tree.

One case of obligations changed what it asserts, since the limit it proved is gone: 502 events on one day were cut, and are now read whole. Not tested: an event whose held day is stale as the consumer comes to it.

## Notices taken

Read; none asked code but `vkn739`'s, whose title is rewritten where it is cited: record `nshh1kgmt`; entities `n62m4edy7 nxpf77q75 n44570hzz nrh30wwp8 nmsg4869r`; ties `nnrnh0qcg nyk9qzhay n6nc05ys9 nnnbpvfd5 nz16wzdqp n4tbvh00w n57wt53ty n5h1bbh09 npaqdjmj0 ngfaf4xdd nz8ty9by5`; analysis `n6hwhe52k nm1s95t87 nw8337xfw n697stc94 nga7kc6f5 npsx1gmcq nhfxb80ew ngw89k670 nzj6gx8wd`; contracts `n2fbksxbc nftgez0ay nhs3fq44q nwh79dtxk nre6v2drg ns5hk5gap n7ryc296v`; judgments `nwa136sv3 nzjn4p4p9 n5vb6wrqn n7t8kwzhm n324m48xg nxk3e14p3 nf33krbcb`; organisations `n6kfdv66z n8e2qkzvv`; following `n6dc8jmmp n7112sy0c n7xmg68bf`.

## Decided here, each with its tradeoff

1. **What the system connected goes with either document, unsaid;** a member's assertion, source, confirmation or placement holds a limiting back. *Against:* a member's choice of mention on a derived connection goes too. Otherwise any document naming somebody named elsewhere could never be limited.
2. **What a project not named made counts, whatever it rests on;** what a hidden one that is named made never does. *Against:* a table that project declared of the document alone holds it back.
3. **A contract always counts,** as a norm does. *Against:* a contract's text given in confidence is limited as it is brought in, or never.
4. **How any row stands is joined by the root,** and a kind it leaves out is "can't be told". *Against:* a forgotten kind refuses every limiting once something names a row of it; the other way round it would be lost silently.
5. **A corrected line is a new line,** as a participant is, never changed under its id; its citers are flagged as by a change in the source's status, since the list of causes (`aef3q8`) has none of its own for a line. *Against:* what cites the old line is moved to the new one by a member.
6. **A line or a participant the source no longer lists stays,** since a page may be read in part. *Against:* a seat struck from the list stands until a member withdraws it.
7. **Whom a member resolved a participant to stays** while the row says as before. A row that names somebody else replaces them.
8. **200 instances a firing, beside the budget of time:** the platform's clock stands still while code runs, so that budget alone bounded nothing. *Against:* 5,000 events take 25 firings each hour.

## Questions, and what is left

None is Bob's and none was raised. In `OWED.md`: how a slice's rows stand, which `app/plane` can't tell yet; names by their words; an event's place in a later row; `found/civil-time`'s zone formatter, made anew at each call.

## Fixes

After the blind check (`s-resting-readers2-verify.md`). All nine findings are real and fixed; none rejected. Each has a test, and no assertion was weakened.

| Finding | Fixed | How |
|---|---|---|
| V1 | yes | A participant keeps whom the source's row names there (`stated`, in place of `by_source`), and a later row is matched by that: an unchanged row changes nothing, and each vote stays its own voter's |
| V2 | yes | Of two votes a row once stated of one person, the one it no longer states gives way to the other, and its citers are flagged |
| V3 | yes | A line a member withdrew is listed as held, not written again, until its row states otherwise |
| V4 | yes | A table with a column resolved through a crosswalk's table that goes is told of, with what is computed over it or written from it |
| V5 | yes | A call with two rows of one system and key is refused, as `substrate/time` refuses it. `slice/following` hands on once a row its page lists twice alike, and leaves out as `refused` one listed as saying two things, meetings and votes too |
| V6 | yes | The days of a line's period are compared without their zone, which the caller gives; a time of day is compared with it |
| V7 | yes | A corrected line's withdrawal has no reason (`null`), which says so also to whoever may not see the new line; time keeps none for a participant either |
| V8 | yes | Tested: `refused` over `truncated` and after it, past the pass's end, and cleared by the next pass. The code was right |
| V9 | yes | Tested: `null` for a fact whose table names no document, the withdrawn, and the declared tie. The code was right |

**Contract changes**

| Package | Change | Why | Packages whose contracts use it |
|---|---|---|---|
| `substrate/organisations` | `Line.withdrawn.reason` may be `null` | V7 | none |
| `substrate/organisations` | `importSourceLines`: comment (a line a member withdrew, days without their zone, two rows of one key) | V3, V5, V6 | none |
| `substrate/time` | `importSourceRows`: comment (one of two votes gives way) | V2 | none |
| `substrate/analysis` | `analysesResting`: comment (a table resolved through a crosswalk) | V4 | none |
| `slice/following` | `LeftOut`, `refused`: comment | V5 | none |

The migration of `participant` in this branch now adds `stated`, filled for what is held already, and no `by_source`; it is not on `main`, so nothing holds the other shape.

**Decided here, each with its tradeoff**

1. **A row that states otherwise after a member withdrew its line is written as a new line,** as a row that names another mover replaces whom a member resolved. *Against:* a seat a member called false comes back once the source changes its end; they withdraw it again.
2. **Where a member told apart two participants a row lists under one person, both stay** when the row lists that person once. *Against:* one vote more than the row now states, until a member corrects it.
3. **What is computed over a table resolved through a crosswalk counts with the table.** *Against:* a count that never used that column is named too; the table alone would have held the limiting back.

**Left,** in `OWED.md`: `substrate/time` compares an event's day with its zone, as V6 found of lines, so a team that states another zone has its followed events counted as moved. It was so before this branch.

**Questions:** none is Bob's.

## Once projects is built

Does anything but the composition root then keep material from being limited afterward? **No package does, and projects itself is not waited for.** Everything a project's work names it names by an edge (`selects`, `measured_by`, `says_found`, `recounts`, `draws_on`: `startProjects`), and the record reads edges in every project before it restricts. The `restingReader` in its contract is another thing of the same name: it tells `slice/operations` which sources to propose for watching. An earlier draft of this report, and `OWED.md`, took it for this one. Were its code to keep something drawn from a document by no edge, it would bring a reader and its name in `RESTING`.

What still refuses:

- *The root:* five kinds of row have no reader of how they stand (steps, conflicts, watches of a policy, asks of a part, imported records), so limiting is refused while a member's connection or a frozen set names one. A later package that registers a kind of row adds its own.
- *One case of the data:* a money fact whose table names no document can't be told from one of the document's own; limiting is refused while something rests on such a fact. It is a refusal on the safe side, and no code is owed for it.
- *What is meant to:* something outside those projects rests on the document, or it was published, brought in by another member too, or is held openly.

## Landing

Merged with `main` at pull requests 305, 318, 319, 320, 322 and 323, 23 December 2026. The only conflicts were in `OWED.md`, and both sides are kept. The tree type-checks. The packages both sides changed pass: `e2e/journeys`, `slice/following` and `app/plane`. `slice/registers`, which landed meanwhile, brought its reader and has it registered; its rows are the whole team's, so a document one was taken from is not limited afterward.

The change this report lists for `substrate/time`, an event's day compared without its zone, stays listed: a team that puts right a wrong zone may need its events' days to follow, so it is not settled by what was done for lines.

**Notices.** The 45 listed above were read again with their diffs and need no work; they close with this pull request. That a case's drafts are kept under a hold (`6v3f9w`, `nshh1kgmt`) was `slice/case-drafts`' to build, and is built (pull request 320): the record keeps no draft.

## Text for harvest map §6

> **What rests on a document in the substrate, and a source's later row, as built** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../../engineering/slices/port/s-resting-readers2-port.md`, which holds every other point with its tradeoff). (a) *A connection the system made goes with either document, unsaid; one a member asserted, sourced, confirmed or placed holds a limiting back* (read from `72kdx3`). *Tradeoff:* a member's choice of mention on a derived connection goes too. (b) *A contract always holds it back,* as a norm does. *Tradeoff:* a contract's text given in confidence is limited as it is brought in, or never. (c) *What can't be told refuses.* *Tradeoff:* a kind of row nobody gave a reader refuses a limiting that names one. (d) *A line or vote whose source's row later says otherwise is replaced by a new one, the old kept, and what cites it flagged.* *Tradeoff:* a member moves the citation. (e) *What a row no longer lists stays,* since a page may be read in part. *Tradeoff:* a seat struck from a list stands until a member withdraws it. (f) *A line a member withdrew is written again only once its row says something else.* *Tradeoff:* a seat they called false may come back.
