# `ui/feed`: notes on the contract

23 December 2026. A contract with no code yet. The queue's screen is `ui/home`'s.

## Choices, with their tradeoffs

1. **It runs beside the record,** though its tier is the edges: what members did with items has to be kept. *Against:* `app/plane`, an edge too, imports it, where `shz139` says that nothing imports an edge. *Instead of:* a slice, which couldn't read what packages above it raise. *Recommend* that the entry except the composition root.
2. **No item is kept.** Each reading asks every producer again. *Against:* a feed costs as many reads as there are producers, 25 or so. *Instead of:* a copy, which could name what a member may no longer see.
3. **An authority task is open while provenance says that the authority awaits a member.** So deciding it and resolving it are one write, and no transaction has to span two packages (`k1g0x1`). *Against:* the inbox reads provenance each time.
4. **Setting aside is an act of a project, muting a member's,** and no op does both.
5. **The feed raises what the kernel can't:** a request to join, a ballot, a key pending, an expertise declared, a project with no owner. `kernel/notice` stands above `kernel/authority` and `credentials`. *Against:* the feed knows two packages' facts. Each is read, none kept.
6. **A check asked for is here,** since it is a task (`6v6y1f`) and no other package has it. It gates nothing.
7. **What stands above a question comes through one reader** (`AboveReader`), made by the root of `restingOn` and `dependentsOf`. *Against:* one more slot. The feed then depends on the kernel alone.
8. **A position lapses when the feed under it changed,** and the feed is read again. *Against:* a long feed read slowly may start over.
9. **The meaning scope** holds it all: `qxqtgv`, where a task naming a project is stored, is open. Who sees one follows its subject, not its project.

## What other packages must offer

| Who | What |
| --- | --- |
| `app/plane` | Start it last; make `AboveReader` and `Patience`; give it the catalog's reader; stop answering `/api/items` |
| `edge/words` | Its acts, refusals and items: an edge isn't worded there as a dependency, so either the list takes this one package, or its words stand under `screen.feed.` *Recommend* the first, since it has ops as a slice does |
| `kernel/authority` | Readers of open requests to join, open ballots with who has yet to act, and unconfirmed expertise, for a caller: today ops answer them |
| `kernel/credentials` | A reader of the keys pending |
| `dist/installer` | The item of a release that is ready |

## What a person would meet that the canon does not state

**Decided by the session**
- What was resolved in the last 14 days is shown, 50 at most. *Tradeoff:* older ones are found in each thing's own history.
- Asking for a check that would reach nobody is refused. *Tradeoff:* the owner learns that nobody with that expertise may see it.
- A task whose member has left is routed again by itself. *Tradeoff:* an owner may get one they didn't expect; the history says from whom.
- An expertise nobody confirmed is a Status item, since it gates nothing (`cr8wwr`).

**Open in the canon, built as it now stands:** snoozing a case puts off all its items (`vjyj15`); tasks are never sent by email (`5bycf2`); the audit's pass isn't designed (`fhybxm`), so it has no kind here.

**Bob's:** none.
