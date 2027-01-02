# fl22-k: built and committed on claude/sm-22-k in /home/user/sm-22-k. Not pushed, no pull request.

origin/main was merged in once, at the start (319ee9eb5). 880, on which this stands, has landed since; today's main (a412b5b11) merges in without conflict, and is not merged in yet.
`pnpm check` of the five packages passes; `app/plane`, which rests on all of them, type-checks; Biome is clean.

Done
- kernel/record, record-forms: `expungeHistory` takes `follows` (a document) in place of the ground. Ground and member come from the tombstone of that document's whole history. The call may be the scheduler's; no such act, or another class of caller: `expunging_unauthored`. Everything else is refused as before. One case in expunge.cases.ts, with a purge of the document in between.
- substrate/norms: every passage of the document becomes `{ document }` in eight tables and in norm.json, the dates it stated go, and the parts of a detail resting on it become null. The norm's older versions are expunged.
- substrate/judgments: the caption goes from every version of a facet; number and description stay.
- substrate/contracts: the same in the bundle and in a subcontract's cite, with the period's dates that such a clause states. Only earlier versions that said something of the document go.
- One case each: sight.cases.ts (norms), proceedings.cases.ts (judgments), files.cases.ts (contracts). Nothing is told (4): each read answers after the removal exactly what it answered since the document was deleted, which the cases compare for the reads they name.
- The judgments case that lists its declared tables now names three.

Where the task was wrong, or was gone beyond
- The record takes no version of a member's bundle from the scheduler: authored is `correction_unauthored`, and mechanical may change no file. So `Revising` gets `follows?` too: a mechanical write naming a document so expunged may change files. The version is the operation `take_expunged`'s, by the scheduler, so it reads as no member's. A revision sets off no cascade: nothing is flagged.
- `whenExpunged` obliges whoever uses `elsewhere` to give a feed (`despiteHold`). So norms, judgments and contracts each gain one, and each a registering item, since none has a scheduler at its start.
- norms' contract is 96,434 bytes, OVER the 95,300 you set (limit 100,000): those two items. Cutting other items' words would have raised notices.
- `ng4zddcz1` was opened on kernel/record meanwhile: taken, by a new item `wholeExpunging`. `bundleHistory` is unchanged, since question-keeping, question-reading and understanding read its refusal as "never held, or purged".

Contract changes and their users (docs/engineering/slices/port/owed/fl22-k.md, "Must act"; `canon merged --dry-run` agrees)
- kernel/record `wholeExpunging` -> kernel/passages: `actOf` should read it. Until then a document purged before the first firing still waits, hidden.
- record-forms `HistoryExpunging`, `ExpungingUnauthored`, `Revising` -> none.
- `normsFollowExpunged`, `judgmentsFollowExpunged`, `contractsFollowExpunged` and the three `...ExpungedUnderHold` -> app/plane (unit M). NOTHING RUNS until it calls the three at startup.
- comments of norms `NORM_BUNDLE`, judgments `RegistrationRefused` and `JUDGMENTS_PACKAGE` -> none.

Notices to close with the merge: nk29qkpb8, n6x6sw42v, nmk948zbq (second half), ng4zddcz1.
Still open on norms: nhekq2s1j (`NormChanged`), left to claude/sm-22-b as told. It stands in the way of this merge by the rule on open notices.
`canon notices --below` also named nnkv475yw (entities) and nr991nqsq (organisations), the same flaw there; not this unit's.

Decisions, each with its tradeoff
- The document's id stays where a passage stood. Tradeoff: a row still says which document it rested on, to nobody.
- Rows added again get a new write order, by which lists run, so `place` keeps the old one (norm, force, relation, facet). Tradeoff: order by `placeOf`, never by `write_order` alone.
- Rows of no bundle go by the whole store's hold (`5qbxm3`). Tradeoff: any hold in the team delays a confidential removal.
- The days of a relation's effect and of known-through go with their passage; the task's list didn't name them.
- contracts tells which versions said something by file digests. Tradeoff: where a file can't be recognized, its version goes too. Who held an old clause is written with it before its history goes.
- contracts finds what it holds of a document by reading every contract's terms, once for each page of deletions, as `contractsResting` does. Tradeoff: slow with very many contracts; not measured.
- The record checks that the document was expunged, and not that the owner took out only its words.
- Phases: norms 32, contracts 32, judgments 26 (time 35, calendar 30). Units L and M: a package resting on norms or contracts goes lower than 32.

Read of others: slice/determinations refuses a new act on such a portion (`portion_unknown`) and reads an old one undetermined; slice/case-evidence reads no portion; slice/case-checks (its branch) quotes nothing. All as since the deletion. By reading, not by trial.

For the canon: `ja743p` needs the exception for files; words are on the page. Questions for Bob: none.
Next: merge today's main in, push, open the pull request. It changes what contracts promise, so it needs the blind check.
