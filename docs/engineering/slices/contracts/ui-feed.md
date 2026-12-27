# `ui/feed`: notes on the contract

23 December 2026; given its code 25 December 2026. The queue's screen is `ui/home`'s.

## Choices, with their tradeoffs

1. **It runs beside the record,** though its tier is the edges: what members did with items has to be kept. *Against:* `app/plane`, an edge too, imports it, where `shz139` says that nothing imports an edge. *Instead of:* a slice, which couldn't read what packages above it raise. *Recommend* that the entry except the composition root.
2. **No item is kept.** Each reading asks every producer again. *Against:* a feed costs as many reads as there are producers, 25 or so. *Instead of:* a copy, which could name what a member may no longer see.
3. **An authority task is open while provenance says that the authority awaits a member.** So deciding it and resolving it are one write, and no transaction has to span two packages (`k1g0x1`). *Against:* the inbox reads provenance each time. The consumer adds the determination to the task's history afterwards, so that it stands when the document comes in again and provenance's latest authority is undetermined. A member who decides that the issuer can't be determined resolves the task too.
4. **Setting aside is an act of a project, muting a member's,** and no op does both.
5. **The feed raises what the kernel can't:** a request to join, a ballot, a key pending, an expertise declared, a project with no owner. `kernel/notice` stands above `kernel/authority` and `credentials`. *Against:* the feed knows two packages' facts. Each is read, none kept.
6. **A check asked for is here,** since it is a task (`6v6y1f`) and no other package has it. It gates nothing.
7. **What stands above a question comes through one reader** (`AboveReader`), made by the root of `restingOn` and `dependentsOf`. *Against:* one more slot. The feed then depends on the kernel alone.
8. **A position lapses when the feed under it changed,** and the feed is read again. *Against:* a long feed read slowly may start over.
9. **The meaning scope** holds it all: `qxqtgv`, where a task naming a project is stored, is open. Who sees one follows its subject, not its project.

10. **It is given readers and no root.** `kernel/authority` has its root held by the composition root alone, so the root makes the readers (`FeedWaiting`, `joined`, `hidden`). *Against:* a longer `FeedStart`. *Gain:* a split of `kernel/authority` changes nothing here.
11. **What a thing is called comes through `NameReader`,** made by the root: a question's words and a document's name are above the kernel. A question is read by `readQuestion`, since `slice/inquiry` lets nobody read one as a bundle: more is worked out for it than is used. *Against:* one more slot.
12. **A key pending is a Status item.** `set_key_status` is open to the operator, and no act open to a machine may resolve a To-do (`7e02jj`). *Against:* an administrator may mute it.
13. **A project with no active owner is a Status item,** told to all who see it: a To-do would reach the administrators alone. *Against:* it may be muted.
14. **A producer that failed on any page shows nothing** (`s9eqwz`). *Against:* what its first pages gave is held back too.
15. **What another member may see** is worked out from what `kernel/authority` says a sight is made of, since no context of theirs may be had: `awayCredentials` is for two other packages. *Against:* a change to what a sight is made of has to be made here too.
16. **An item set aside comes back when it holds an instance nobody had decided** (`nqwfa8`).
17. **What a member answered of requests to join** is read from `requestsAnsweredReader` of `kernel/authority`, which knows them whatever part the member has in the project since. *Against:* one more slot. *Instead of:* `joinRequests`, which shows a former owner nothing and doesn't say when a request was answered.
18. **An item that wasn't found while its source failed** is refused as `source_unanswered`, not as unknown.
19. **A task whose holder left, or may no longer see its subject, is nobody's at once,** and anybody who sees it may handle it until it is routed again.
20. **By which project a task was routed is told only to whoever sees that project** (`s801ga`); to others the history says that it was given out and to whom, without why. *Against:* they can tell that something is out of their sight, which the item says as well.

21. **Whose an authority task is, provenance asks the feed** (`registerTaskJudge`), in `determineAuthority` and its preview (`xpv23x`). The feed registers the judge itself as it starts. *Against:* an act of a package below turns on one above, through one more slot. *Instead of:* an act of the feed around provenance's, which would leave the first open to all.
22. **A to-do that names no act is marked done here** (`markItemsDone`, by the item's id), for everybody it stood with, and comes back when that is taken back, when it is raised anew, or when it holds an instance nobody marked. Whoever else it is with is told in the refusal (`0rc6yv`). Of one that several marked, each seeing a part, a member is told of the mark by which what they see was done, and of no later one, which would tell that there is more (`2bsz3c`). Who marked it is told while its producer still raises it, since a mark doesn't know who might see the item. *Against:* once what it was of is over, others can't read who marked it; the member who did still can, where it was about a question, a project or a document. *Instead of:* keeping whom it was addressed to, which would outlast the projects it names.
23. **An invitation is a to-do that only joining ends.** *Against:* a member who doesn't want to join keeps it, as they keep the invitation, until an owner takes it back: no act declines one.

## What a person would meet that the canon does not state

**Decided by the session**
- What was resolved in the last 14 days is shown, 50 at most. *Tradeoff:* older ones are found in each thing's own history.
- Asking for a check that would reach nobody is refused. *Tradeoff:* the owner learns that nobody with that expertise may see it.
- A task whose member has left is routed again by itself. *Tradeoff:* an owner may get one they didn't expect; the history says from whom.
- An expertise nobody confirmed is a Status item, since it gates nothing (`cr8wwr`).

**Open in the canon, built as it now stands:** snoozing a case puts off all its items (`vjyj15`); tasks are never sent by email (`5bycf2`); the audit's pass isn't designed (`fhybxm`), so it has no kind here.

- A check put aside is closed for all, and its owner reads so among what was lately resolved. *Tradeoff:* it isn't asked of the others again.

**Bob's:** none.
