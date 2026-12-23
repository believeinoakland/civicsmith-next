# What rests on a document in the substrate, and a source's later row: report

23 December 2026, branch `claude/s-resting-readers2`. Contract first and added to; nothing here was in the old code, which kept no such readers and passed later rows over. How each package is built is in its `CLAUDE.md`.

**Done**

1. *What rests on a document by no edge* is told in `substrate/entities`, `ties`, `analysis`, `contracts` and `judgments`. `app/plane`, which landed meanwhile, registers them, so a document can now be limited afterward in the whole program; `slice/projects` brings its reader with its code.
2. *A line or a vote is corrected* when its source's row says otherwise later. The one before is kept, naming what took its place, and the record's cascade flags what cites it.
3. *Names found by their words:* left in `OWED.md`. It takes an index with its migration and rebuild, and a change of find's lane.
4. *Obligations' wake,* measured with 700 events of one body in workerd: 5.0 s to read them and about 6 s for one obligation, longer the more there are. Most of it was the order of events, worked out anew at each comparison; now 1.5 s. The wake then goes through 200 instances a firing, about 0.6 s, however many there are.
5. *A closure list's citation* was left: `s-place-data` is not on `main`.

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
| `substrate/time` | `eventsOutside` answers a participant too | money, norms, organisations, obligations, unchanged by it |
| `substrate/time` | `importSourceRows` answers `corrected` and corrects a vote, a mover, a seconder | following (done here) |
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

## Questions

None is Bob's and none was raised.

## Left for others

In `OWED.md`: how a slice's rows stand, which `app/plane` can't tell yet; names by their words; an event's place in a later row; `found/civil-time`'s zone formatter, made anew at each call.
