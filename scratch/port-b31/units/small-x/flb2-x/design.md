# Design: nmsnp2n9k

- Slot `registerKeptReader(entities, KeptReader)`, filled by app/plane with `(ctx) => keptFrom(text, ctx)`; a second filling throws (as `registerKeptTexts`). Unfilled: all is kept, but from a member's own session, one away and the scheduler (which `keptFrom` itself lets by, filled or not).
- One predicate (`src/kept.ts`): a reference is kept where its place is; one stale is kept wherever anything of its document is, since its place is of an earlier reading. An extent that can't be read counts as kept.
- `resolutionsFor`: leaves those out; the answer is a list, so each one given carries `membersOnly`; none left: `not_a_session`. (Additive: ui/document and ui/subjects type-check as they are.)
- `concerns`: a document is answered by its strongest resolution not kept, in the order of that one; one with none is left out; page `membersOnly`; nothing left: `not_a_session`. Sight first, so a hidden document tells nothing. Read lazily by (document, rank), so that a page asks only of documents it goes through.
- Handle reads (`referencesIn`, `mentionsOf`, `mentionAt`, `strongestByDocument`): give all whatever the call, since grades are worked out from them; comments say who answers by them asks `keptFrom`.
- `namingDocuments`, traversal, `entitySeen`: ids and grades alone, unchanged. `resolve`, `testify`: give the caller's own words back, to a member or the scheduler. Identifier value, relation: what the record states, not the text (fl22-s).
