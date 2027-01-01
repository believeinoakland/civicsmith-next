# Findings, blind read of 9cbaa08d2 + 6f22950ef

Promise kept by: resolutionsFor, concerns (items, order, grade, since, next), namingDocuments, neighbours (hop, grade, hub size, next).

1. GAP. packages/substrate/entities/src/handle-reads.ts:71 (`entitySeen`), used at packages/app/plane/src/compose.ts:963 for the log of looks,
   whose reads admit the assistant (slice/looks/src/declare.ts:206). It counts a resolution made in a kept text. An entity otherwise named only by
   hidden documents: for an assistant the row is withheld if the kept text does not name it and shown if it does. The answer turns on what a kept
   text says (5cajqx, 8vc2p7). The contract's reason for the handle's exemption (grades; "whoever answers a call with words it gave asks keptFrom")
   does not reach it: it answers a yes/no, no words, so its caller has nothing to ask keptFrom about. Narrow: needs a hidden document too.

2. GAP. src/registry.ts:78-82,112-127 (`entitiesOf`/`identifierOf`) -> read_entity, entities_by_alias, subjects_named, entity_directory; and
   src/relations.ts:39 (`relationOf`) and src/neighbours.ts:72 (`declared`). An identifier whose `basis` is a passage of a kept text, or a relation
   that `cites` one, is answered to an assistant with document and extent: it learns that this place of the kept text states this entity's
   identifier (CLAUDE.md: its "value is what the document says"). Only sight of the document is asked, never keptIn. Predates the change and is
   outside the contract's rule, which speaks of references and matched text alone; a member's own act put it there. (5cajqx, 8vc2p7)

3. GAP. src/neighbours.ts:155 -> traverse. An outside caller/assistant walking gets a node with hops left out and nothing says so (8ghvb1). The
   contract states it ("its page has no place to say it"); the two sibling pages say it always.

4. DEFECT, cost only. src/reads.ts:68-83. `keptIn` is given for a member and the scheduler too, so `keptOf !== null` always for `concerns`; the
   statement then returns a row per document and rank (up to 4) and `state.sees` is asked for each before `rank === top` is looked at, and more
   batches re-run the window over all the entity's resolutions. Answers are right. Once per document would do; for a caller given all, `null` would.

membersOnly: always on the two pages asked by an entity, exactly where left out on resolutionsFor (asked by document): each right for its question.
`not_a_session` / `membersOnly` there tell that a kept part holds some reference, never which entity; the contract says so.

# After reading owed/flb2-x.md (findings above stand as written before)
- Mark on each reference of a list; always-said on the entity pages; stale kept where anything is; handle reads whole: all agree with the contract.
- 1 and 2 are decided there ("what the record states, and not the text"), but contract.ts does not say so. The reason fits a declared relation
  and an identifier a member gave; it does not fit entitySeen, whose first source is resolutions made from the text's own words.
- 3 is decided there; the constant caution could still be said in traverse's `explore` purpose, as for the two ops here. The page names it nowhere as owed.
