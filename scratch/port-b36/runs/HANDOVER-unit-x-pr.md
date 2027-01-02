## `flb2-x`: an assistant is given no reference out of a text kept inside the team

Commits 9cbaa08d2, 6f22950ef and b6e5be633 of `claude/sm-b2-x`, over fec2e19bd (`claude/sm-22-j` with `main`). Closes the flaw notice `nmsnp2n9k`.

**What changed**
- `substrate/entities` answered the assistant with the words of references read in a reading-room or paywalled standard, against `5cajqx`. It now has a slot, `registerKeptReader`, which `app/plane` fills with `keptFrom` of `intake/text`.
- To a caller that is no member, `resolutionsFor` leaves out references in or touching a kept text and says `membersOnly`; where nothing is left it refuses as `not_a_session`.
- `concerns` answers by the references that are not kept, `since` too. `namingDocuments` counts no kept reference. Both say `membersOnly` to every caller that is no member, whether or not anything was kept, so that no page confirms a guess (`8vc2p7`).
- The read for traversal counts no kept reference in its hops, its grades or a hub's size. What `explore` of `substrate/traverse` tells a model says always that such references were not counted.
- `entitySeen`, by which a row about an entity is shown or withheld, counts no kept reference.
- The contract says that the passage an identifier or a declared relation cites is given in a kept text too: a member states it, and it is a place and no words.
- `concerns` asks for each document once, and for a caller who is given all not at all.
- A member, signed in or away, and the scheduler's own call are answered as before.
- `edge/words`: `CandidateNamed`, which `claude/sm-22-j` added, is listed among the types nobody meets.
- The page of what is owed is `docs/engineering/slices/port/owed/flb2-x.md`.

**How it was checked**
- `pnpm check packages/substrate/entities packages/app/plane packages/edge/words` passes on 6f22950ef, and `pnpm check packages/substrate/entities packages/app/plane packages/substrate/traverse` on b6e5be633.
- Every package that depends on `substrate/entities` type-checks. `canon package-keys --check --since origin/main` holds.
- The case in `packages/substrate/entities/test/workers/reads.cases.ts` covers each read above, and that the answer is the same where the kept documents aren't held.
- `packages/substrate/entities` was read blind twice. The first reading, of the first commit, found three things, all mended in the second. The second reading, of both, found four: `entitySeen` counted kept references, the walk said nothing of what it leaves out, and `concerns` asked more than it needs, all mended in the third; and the passages that identifiers and relations cite, which stay, by the reading below. No blind check has read the third.

**Contract changes, and who must act**
- `substrate/entities` `registerKeptReader`, `KeptReader`, `LeftOut` -> none: new, and `app/plane` takes the slot up here.
- `substrate/entities` `resolutionsFor`, `concerns`, `namingDocuments`, and its read for traversal -> none: the screens, which alone ask them, ask as a member, and are answered as before.
- `substrate/entities` `entitySeen` -> none: members and the scheduler are answered as before.
- `substrate/entities` `referencesIn` -> `slice/find`, `slice/contradiction`, `slice/contradiction-acts`: ask `keptFrom` where the assistant is answered by whether a document names an entity.
- `substrate/entities` `mentionsOf`, `mentionAt`, `strongestByDocument` -> none: their comments alone changed, to say who asks `keptFrom`.

**Technical decisions (text for a harvest map §6 item; its number is still to be taken)**

> References read in a text kept inside the team (technical, decided by the session). `substrate/entities` gives a reference that stands in such a text, or touches it, to members and the scheduler alone; `app/plane` tells it which, by a slot. Until the slot is filled, every reference counts as kept. Asked by a document, `resolutionsFor` says that something was left out. Asked by an entity, `concerns` and `namingDocuments` say it to every caller that is no member, whether or not anything was: said only where something was, it would confirm that a kept text names the entity (a reading of `8vc2p7`). The main tradeoff: the assistant hears that caution where nothing is kept too, and may see a lower grade, or lack a hop, that a member sees. A reference that a later reading no longer gives is kept wherever anything of its document is, since its place is by the earlier reading; some that stood outside the kept text are withheld with it. The walk of relationships has no place for a mark in its page, so what the op tells a model says it always. `entitySeen` counts no kept reference: an entity that only a kept text names is to the assistant as one that only a hidden document names. The other reads through the handle leave out nothing, since other packages work out grades by them: whoever answers a call with their words, or with whether or how many there are, asks `keptFrom`. The passage that an identifier or a declared relation cites is given in a kept text too: a member states it of the record, and it is a place and no words, as a norm names its passages and stays readable (a reading of `5cajqx`). The tradeoff: the assistant learns that this place of the kept text is cited for this identifier, whose value it is given, or for this relation.

**Known faults outside this unit, in the same promise**
- `slice/find`: a search by what a document is about finds and counts documents by kept references too, for the assistant. No notice of its own yet; the merge raises one by "Must act".
- `slice/contradiction`: candidates about an entity, and how two sides compare, are told the assistant by kept references too. The same.
- `slice/contradiction-acts`: the pairs the assistant is given to compare and to judge are joined by kept references too. The same.
- `nec5t75vb`: `connectionsOf` and `asserted` of `substrate/ties` still give the assistant such references. It needs a slot like this one.
- `nb58f9g8b`: `slice/citing` has a flaw notice of its own.

**Notices on the packages changed that stay open**
- `nnkv475yw` (`substrate/entities`): mended there by `claude/sm-22-j`; open until `app/plane` registers the consumers (`nskt0cra0`). Those two are faults too.
- `np0cg8nfd` (`substrate/entities`): asks nothing of this code; it can be closed with this pull request.
- `n05sr445d`, `neghax7v9`, `nyadcsz8p` (`app/plane`): wait for the package that keeps the holds.
- `nh596912c` (`edge/words`): the words for what a norm replaces; not touched here.

**For whoever merges:** `claude/sm-22-v` adds the same import of `keptFrom` in `packages/app/plane/src/compose.ts`; keep one.

Questions for Bob: none.
