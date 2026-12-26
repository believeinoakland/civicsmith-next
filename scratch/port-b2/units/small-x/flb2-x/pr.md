## `flb2-x`: an assistant is given no reference out of a text kept inside the team

Commits 9cbaa08d2 and 6f22950ef of `claude/sm-b2-x`, over fec2e19bd (`claude/sm-22-j` with `main`). Closes the flaw notice `nmsnp2n9k`.

**What changed**
- `substrate/entities` answered the assistant with the words of references read in a reading-room or paywalled standard, against `5cajqx`. It now has a slot, `registerKeptReader`, which `app/plane` fills with `keptFrom` of `intake/text`.
- To a caller that is no member, `resolutionsFor` leaves out references in or touching a kept text and says `membersOnly`; where nothing is left it refuses as `not_a_session`.
- `concerns` answers by the references that are not kept, `since` too. `namingDocuments` counts no kept reference. Both say `membersOnly` to every caller that is no member, whether or not anything was kept, so that no page confirms a guess (`8vc2p7`).
- The read for traversal counts no kept reference in its hops, its grades or a hub's size.
- A member, signed in or away, and the scheduler's own call are answered as before.
- `edge/words`: `CandidateNamed`, which `claude/sm-22-j` added, is listed among the types nobody meets.
- The page of what is owed is `docs/engineering/slices/port/owed/flb2-x.md`.

**How it was checked**
- `pnpm check packages/substrate/entities packages/app/plane packages/edge/words` passes on 6f22950ef.
- Every package that depends on `substrate/entities` type-checks. `canon package-keys --check --since origin/main` holds.
- The case in `packages/substrate/entities/test/workers/reads.cases.ts` covers each read above, and that the answer is the same where the kept documents aren't held.
- A blind check of the first commit found three things, all mended in the second. The second also changed how `concerns` says `membersOnly`; no blind check has read that commit.

**Contract changes, and who must act: nobody**
- `substrate/entities` `registerKeptReader`, `KeptReader`, `LeftOut` -> none: new, and `app/plane` takes the slot up here.
- `substrate/entities` `resolutionsFor`, `concerns`, `namingDocuments`, and its read for traversal -> none: the screens, which alone ask them, ask as a member, and are answered as before.
- `substrate/entities` `referencesIn`, `mentionsOf`, `mentionAt`, `strongestByDocument` -> none: their comments alone changed, to say who asks `keptFrom`.

**Technical decisions (text for a harvest map §6 item; its number is still to be taken)**

> References read in a text kept inside the team (technical, decided by the session). `substrate/entities` gives a reference that stands in such a text, or touches it, to members and the scheduler alone; `app/plane` tells it which, by a slot. Until the slot is filled, every reference counts as kept. Asked by a document, `resolutionsFor` says that something was left out. Asked by an entity, `concerns` and `namingDocuments` say it to every caller that is no member, whether or not anything was: said only where something was, it would confirm that a kept text names the entity (a reading of `8vc2p7`). The main tradeoff: the assistant hears that caution where nothing is kept too, and may see a lower grade, or lack a hop, that a member sees. A reference that a later reading no longer gives is kept wherever anything of its document is, since its place is by the earlier reading; some that stood outside the kept text are withheld with it. The walk of relationships leaves out in silence, since its page has no place for a mark, as it does a document the call may not see. The reads through the handle leave out nothing, since other packages work out grades by them: whoever answers a call with their words asks `keptFrom`. An identifier's value with its passage, a declared relation's passage and `entitySeen` stay as they were: they are what the record states, and not the text (a reading of `5cajqx`).

**Known faults outside this unit, in the same promise**
- `nec5t75vb`: `connectionsOf` and `asserted` of `substrate/ties` still give the assistant such references. It needs a slot like this one.
- `nb58f9g8b`: `slice/citing` has a flaw notice of its own.

**Notices on the packages changed that stay open**
- `nnkv475yw` (`substrate/entities`): mended there by `claude/sm-22-j`; open until `app/plane` registers the consumers (`nskt0cra0`). Those two are faults too.
- `np0cg8nfd` (`substrate/entities`): asks nothing of this code; it can be closed with this pull request.
- `n05sr445d`, `neghax7v9`, `nyadcsz8p` (`app/plane`): wait for the package that keeps the holds.
- `nh596912c` (`edge/words`): the words for what a norm replaces; not touched here.

**For whoever merges:** `claude/sm-22-v` adds the same import of `keptFrom` in `packages/app/plane/src/compose.ts`; keep one.

Questions for Bob: none.
