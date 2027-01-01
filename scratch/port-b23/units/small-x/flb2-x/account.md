# flb2-x: `nmsnp2n9k` mended. Commit 9cbaa08d2 on claude/sm-b2-x (over fec2e19bd); not pushed, no pull request.

Done
- `substrate/entities`: slot `registerKeptReader(entities, KeptReader)`. `app/plane` fills it with `(ctx) => keptFrom(text, ctx)`, beside `registerKeptTexts`. New file `packages/substrate/entities/src/kept.ts` holds the one test of whether a reference is kept.
- To a caller that is no member, `resolutionsFor` and `concerns` leave out each reference whose passage lies in or touches a kept text, say `membersOnly`, and refuse `not_a_session` where nothing is left. A document the call may not see tells nothing of this. A member and the scheduler get what they got.
- `referencesIn`, `mentionsOf`, `mentionAt`, `strongestByDocument`: unchanged; their comments say that whoever answers a call with their words asks `keptFrom`.
- One case added, in `packages/substrate/entities/test/workers/reads.cases.ts`: slot unfilled and filled, member, assistant, stale reference, paging, unseen document. The test callers ann and bo now have sessions, as members do.
- `edge/words`: no new word. Its test failed on this branch before my change could matter: `CandidateNamed` (`substrate/organisations`, from claude/sm-22-j) was in no list. I listed it in `test/unmet-types.ts` under `names`.
- Page: `docs/engineering/slices/port/owed/flb2-x.md`, with "Must act".

Checked
- `pnpm check packages/substrate/entities packages/app/plane packages/edge/words`: passed (first run failed on `CandidateNamed` alone). Typecheck of every package that depends on entities: passed. Biome on the three folders: clean.
- `canon merged --dry-run`: my changes raise no notice. The four it lists come from claude/sm-22-j (three `register...Expunged` for `app/plane`, `expungeTableFacts` for `substrate/datasets`).

Contract changes (`substrate/entities`), nobody must act
- New: `registerKeptReader`, `KeptReader`, `LeftOut`, and the head rule "what is kept inside the team".
- `resolutionsFor`: each item may carry `membersOnly`; refusal `not_a_session` added. Users: `ui/document`, `ui/subjects`, and tests of `intake/interpretation` and `slice/contradiction-acts`, all as a member.
- `concerns`: the page may carry `membersOnly`; the same refusal added. User: `ui/subjects`, as a member.
- Comments alone: the four handle reads above.
- New dependency: `kernel/authority`, for the type `NotASession` only.

Notices
- `nmsnp2n9k`: met. Close it with the pull request.
- `np0cg8nfd` (`vkn739`): read; asks nothing here. The added sentence is about numbers left readable, and entities refuses only what `contactFinder` finds.
- `nnkv475yw`: mended in entities by claude/sm-22-j; stays open until `app/plane` registers the consumers (`nskt0cra0`, unit M). I left that, as faults-now.md gives it to unit M.
- The other three open on `app/plane` (`n05sr445d`, `neghax7v9`, `nyadcsz8p`) wait for the package that keeps the holds; not touched. `nh596912c` (`edge/words`, `qczjb6`) is about how a norm is worded; not touched.
- `canon notices --below substrate/entities,app/plane` names 21 in the way in all, most on packages beneath: whoever lands this runs it again.
- Raised: `nec5t75vb` on `substrate/ties` `connectionsOf`: it and `asserted` give the assistant such references. Read in the code, not tried.

Decisions, each with its tradeoff
- `resolutionsFor` answers a list, so the mark stands on each item given and speaks of the others. Said once per item; another shape would have changed four packages outside this task.
- `concerns` answers a document by its strongest reference that isn't kept, in that one's order, and leaves out a document with none. So the assistant may see a lower grade than a member does, with `membersOnly` on the page.
- `membersOnly` on a page of `concerns` speaks of the documents gone through for that page, one past its end included. So it may be said a page early; the alternative was to go through every document at each page.
- A stale reference is kept wherever anything of its document is, since its place is by an earlier reading (as fl22-s). Some that stood outside the kept text are withheld too.
- `since` still counts kept references: it is a day, not words.
- `namingDocuments` and the walk of relationships still tell that a document names an entity; an identifier's value and a relation's passage are given as before (fl22-s: what the record states is not the text).
- The handle reads aren't filtered: money, organisations, ties and calendar grade by them, and grades would differ by caller. Each user that gives words must ask for itself.
- Unfilled, the slot is closed to all but a member, a member away and the scheduler, which entities tells from the call. That repeats a rule `keptFrom` holds, in one line.
- A second filling throws, so there is no new code.

For whoever merges
- claude/sm-22-v adds the same import of `keptFrom` in `packages/app/plane/src/compose.ts`: a small conflict, keep one.

Possible questions for Bob: none.
