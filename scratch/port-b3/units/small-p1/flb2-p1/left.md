# flb2-p1: what is left (branch claude/sm-b3-p1, pushed)

## 1. First: where a fact is gone and nothing is told (not decided; whoever lands the unit)

The hiding is built, since the task and the design ask for it; only what is told there is left open. Nothing on main
calls `removePassage`, so nobody meets it before that call lands. "Now" is as for an expunged document, where these
packages tell nothing either.

| Place | What a member who may see the letter sees now | What could be told there |
|---|---|---|
| judgments, a proceeding's facet: caption, number, description | caption `null`, the others empty, the label the forum alone | "What was read here from this letter was removed", the day, on the facet |
| calendar, a recurrence and the meetings expected by it | neither is there | the same on the body's expected meetings |
| calendar, a progression based on the letter, in a search | not found (by its key it stands, basis withheld) | nothing, or found with the basis withheld |
| contracts, passages of a version's text, clauses, requirements; `clauseAt` | left out; `clause_unknown` | the same on the version; `clauseAt` a code of its own, since obligations cite clauses |
| contracts, a subcontract's join | not walked | the same on the contract |
| contracts, the contract in a search | not found, for good, though the text is read again (its old version stays) | found, with what is left |

- Told as withheld, as for an expunged document, but with no reason: a definition's basis (`withheld: true`), a period's
  bound (`stated: "withheld"`), the bundle's own files. The word otherwise means that the reader may not see the letter,
  which here they may.
- **The ground can't be told, only the day:** `originalsOf` says that the act was another document's and is told to no
  reader, and the letter's own history tells the day alone. The day is `originalsOf(...).gone.at(-1).at`.
- One thing changes for whoever may NOT see the letter: a facet's number and description, which they were shown, read
  empty (as after an expunging). They came from the letter, so nothing else hides them. Not told why.
- My recommendation: one field on each such answer, `removed: <day> | null`, given only to whoever may see the letter,
  and the same for a document that was expunged, so in all five packages at once. It changes what members see, so it
  would be Bob's.

## 2. contracts: the removal waits for kernel/record (`ndy655zg6`, raised by this unit)

`promote`'s `follows` and `expungeHistory`'s `follows` ask for the act that expunged the document whole. A letter that
stays has none: `fields_undeclared`, `expunging_unauthored`. norms (next unit) meets the same. contracts states
`files: false` till then; the hiding rests on none of it. Once it is mended (say, `until` beside `follows`):

- `src/tables.ts`: `EXPUNGED.gaveWay` into `TABLES` (no reading: it never leaves).
- `src/expunged.ts`: `files: true`, `stays: () => []` (`under` is empty); `goesWith(went, at)` as in calendar's.
  - `heldOf`: joins by `joinMade`, a bundle's versions by `versionMade`; only passages with words that go.
  - `remove`: the joins whose `made_at` goes (`null` goes); keep `made_at`.
  - `takeFromBundle`: `bared` and `withoutDates` over the versions that go alone; `follows` with `until` in both calls.
  - **A trap:** a row of `REWRITING` is by document and bundle, with no `until`. Where two files of one letter are marked,
    or a file and the letter itself, the first mark's removal takes the row, and the second then finds no bundle. So
    after a removal note the bundle again while another mark of that document is held (`gaveWay` with a later `until`, or
    `gone`) and words of it remain.
  - `contractsExpungedUnderHold`: `[REWRITING, EXPUNGED.gaveWay]`.
- The walk in `test/workers/files.cases.ts` ("what a contract read in a file that gave way ...") then goes on: removed
  once no hold keeps it, an act under a hold told of. Model: the same walk in calendar's `sight.cases.ts`.
- Comments: `contractsFollowExpunged`, CLAUDE.md's last sentence on it, and the page's "Owes".

## 3. calendar: what it rests on in substrate/time (the next unit's)

No new item. How a day read before is told from one after: each anchor in `overdue_raised` keeps when a scan first read
it (`Anchor.read`). That is right only if time does two things from the moment a file gives way:
1. `eventListed`, `eventOf`, `eventOffs`, `datedFactOf`, `teamTime`, `attestationSeen` give nothing read in the old file.
   Else the next scan reads the old day again, after the instant, and it counts as the copy's.
2. `seenOrGone` answers of such an attestation as of one whose document was purged (whether the sight could have seen
   it). Else a member's position in `overdueRaised` is refused as malformed.
calendar's test therefore gives the event another day from the copy. When both units are together, nothing is to be
changed here.

## 4. For whoever lands it

- flb2-k.md's "Owed by others" and its two "Must act" lines still name judgments and calendar, which are done here
  (contracts in part): take them out, or the merge raises notices that are met. `nyqcncy6a` is met too.
- Design and the whole table: design.md in this folder. The account: account.md.
