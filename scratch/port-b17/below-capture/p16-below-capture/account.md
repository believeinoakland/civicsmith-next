# p16-below-capture: account

Done, committed on claude/p16-below-capture in /home/user/p16-below-capture. Not pushed, no pull request (the task named none). `pnpm check packages/kernel/record packages/kernel/provenance`: 10 tasks, 0 failed. Biome clean. The branch starts at fc4e54cf2; `main` has #567 since (found/part-locks, edge/words), which touches neither package.

## What was done
- `kernel/record`: new `withdrawEdges(hold, tx, ctx, { kind, to, operation })`, in src/withdraw.ts, with the type `EdgesWithdrawn`. It takes the edges of one registered kind to a bundle out of every other bundle of the package's types held where the hold is, whoever sees those, and answers `true` or refuses `bundle_unknown` / `type_not_owned` of the target alone. `prepareOwnWrite` (src/write.ts) takes a writer and a sight for it.
  - Who may call it: the package that registered the kind, in an act it has judged; no op's caller names the kind. `CITES`, an unregistered kind, another package's operation, or one that lacks `references` throw.
  - History: each holder gets a new version by the operation, in the caller's name; earlier versions keep the edge.
  - A member's own edge: read from the holder's versions. If any authored write made or altered it, it stays.
- `kernel/provenance`: `cutReceiptAddress` removes the "made from" address (`directions.varied`) from each receipt it reaches, one that keeps its own address too (the notice's first way; no caller changes). I read the fault in cut.ts: the loop skipped a receipt whose own row didn't change.
- Its like, found in the same package and mended: a page's part copied from its page's fetch how a run made the PAGE's address, and so stated it, falsely, of its own. A part's receipt now names the run alone (src/chain.ts).
- One case each: restrict.cases.ts and cut.cases.ts.

## Contract changes and users
- `withdrawEdges`, `EdgesWithdrawn`: new, no user on main. `intake/capture` and `intake/review` take them up with claude/w4-capture-family; how is on docs/engineering/slices/port/owed/p16-below-capture.md.
- Comments alone: `EditionsStand` (no user), `cutReceiptAddress` (edge/words, ui/document, intake/attestations, intake/capture), `ServedWithPage` (edge/words, ui/document). Must act: none. `canon merged --dry-run`: no contract notice.
- kernel/record's contract is now 91,791 bytes: past the 90,000 of the row in OWED.md, under the 100,000 of `pg6v0z`. An act on the record's tables can't go down to `kernel/record-declared`.

## Notices, to close with the pull request's number (`canon notices-done <id>,... --by <number>`)
- Mended: `ngswt7a4y`, `nw5anc8mn`.
- Taken: `n5s9x9kwx`, `nnvby85ke` (comment of `EditionsStand`, title of `mtb4xp` in three places; no code changes, as ruling-606.md says).
- A glance, asks nothing of the code: `nx28nkd2q` (`focusOf` answers a bundle's projects as before; what prompted a hold is for whoever keeps the holds).
- Left open: `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5` (kernel/provenance): they wait for the export classes, claude/p16-copies-declared.

## Technical decisions
1. The edge is removed, not severed (`gse9ge`: retiring a document "removes the links to it"). An edge severed already stays: it stops nothing.
2. Who made an edge is read from the holder's versions, not kept in a new column. No migration; the cost is reading back each holder's versions to the one that made the edge.
3. Where an expunging took a version that would tell who made the edge, the edge stays. The limiting is then refused, which is safer than withdrawing a member's edge.
4. The checks read the record in no sight here, since a check in the caller's sight would fail on what the caller can't see. A holder the gate refuses keeps its edge, untold: a refusal would tell that somebody hidden holds one.
5. Every such link goes, one from a page limited to the same projects too, as the notice asks. `fitLinks` can write again those the call sees.
6. A document's link to itself stays: it stops neither act, and a new version would make the caller's base stale.
7. The record can't tell which package registered a kind (`Declared` says only whether one did), so that part rests on the caller. The bounds it enforces itself are bundles of the package's own types, and an operation of its own.

## Possible question for Bob (decided by the recommendation; `ca16ch` / `72kdx3`, "Do you agree, Bob?")
- Context: Bo limits a document to project B. A page limited to project A links to it. The system takes the link out, and the page's history, which only A's members see, names Bo as whoever's act it was, as every mechanical write names its caller. A's members can so learn that Bo acted on that document.
- (a) Keep the name: attribution is whole and as everywhere else; the cost is that hint. (b) Name the system alone: no hint; the cost is a write nobody answers for, and a change to how every mechanical write is recorded. (c) Remove the link with no history entry: breaks append-only history (`5sa174`).
- Chosen: (a), recommended. `canon questions` shows none open on `ca16ch`, `72kdx3` or `4ygd6e`.
