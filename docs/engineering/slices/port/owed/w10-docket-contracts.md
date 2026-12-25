# `w10-docket-contracts`: the contracts of `slice/docket`, `slice/docket-inbox` and `slice/docket-signing`, on paper

The papers are [`slice-docket.ts`](../../splits/contracts/slice-docket.ts), [`slice-docket-inbox.ts`](../../splits/contracts/slice-docket-inbox.ts) and [`slice-docket-signing.ts`](../../splits/contracts/slice-docket-signing.ts), made from the contracts on the branches of pull requests 407 (`b7a0c4d63`) and 410 (`6dda75095`), with what `main` changed in `slice/docket`'s since, as it stood at `6292a6ffb`. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `slice-docket.ts` | 87,766 | 89,655 |
| `slice-docket-inbox.ts` | 31,544 | 32,950 |
| `slice-docket-signing.ts` | 87,922 | 89,555 |

The first and the third have two checkers each: the halves part at "a filing as members see it" and at "placing it in public". Both stand within 500 bytes of the line where they would be cut again, so nothing is added to them without a cut first. No fourth piece is made now, since each fact has one holder as it is and a cut would cost a handle. **If the blind check adds more than it takes away,** the first cut in `slice/docket-signing` is letting in again with the settling of numbers (about 6 KB with `letMaterialIn`): members then read why a document was let in beside the placings and not in them. In `slice/docket` it is who has standing (3.4 KB), which only filing and the inbox ask.

Of the 111 items of the docket's source, 86 stand in `slice/docket`, 22 in `slice/docket-inbox`, and three are gone from the docket: `RegistrationRefused`, which the two others have, since the docket registers with nobody any more; `FilingRests`, divided between `RestsHeld` and `fileSubmission`; and `grantEnded`, for `endOfGrant` of `slice/public-docket`. Of the 72 of the signing's source 70 stand; `DeletionGround` and `AlreadyDeleted` are `slice/public-docket`'s, which says the same. 104 items read as they did, but for the title of an entry, a renamed type and how a constant is declared. Four types that `main` doesn't have take other names than on the branches, since other contracts use theirs for something else: `HomeDetailsPrinted` (`PrintedDetails`), `WeighedToPublish` (`Weighed`), `PublishBar` (`NotPublished`), `CarriedCopyTold` (`CopyTold`). The papers were type-checked together with every paper on `main` and the contracts they rest on. What stands under "Met" holds on `main` once the code has landed.

## Met

On paper, for the unit that writes the code to make true. The notices are closed by that pull request, not by this one.

- `slice/docket`, what a filing would be, judged before it is filed: `foreseeFiling`, which waits, before any transaction; then `fileFor`, which joins the caller's and waits for nothing. What is judged again in the commit stands as a table on `fileFor`. `fileToDocket`, `fileSubmission` and `takeUpResponse` go by it, and there is no other way in. `judgeOutline` judges what can be told of an outside response nobody has stated yet: a suggestion, and what was sent before it becomes a document. `filingOfItem` tells the inbox an act already done.
- `slice/docket`, the slot: `registerFilingExpunged`. Before it is filled, expunging a filing that the assistant had suggested throws; a throw in it undoes the whole act.
- The tables: "how a response came", "whether its sender withdrew a response" and "how a filing stands" in the head of `slice/docket`; "what becomes of what somebody sent" in that of `slice/docket-inbox`; "how a placing stands" and "the file a placing carried" in that of `slice/docket-signing`.
- Item 546 (`nrfdfpwrn`, `n74nm8zmk`): a response that its sender withdrew stays owed until an owner places `response_withdrawn`, with the day of `withdrawnOf`; no filing is declined for it. `mayPublish` judges that entry as a third way out (`not_withdrawn` alone bars it), and the filing keeps the day once it is placed (`withdrawal_listed`). What is told beforehand has one holder, `ResponseTold` of `slice/docket`: `docketDoor` tells the sender, and `subjectsOf` the member who files for somebody. A response already listed stays, and the sender is told that too, as the canon has it until `q7tgj9am9` is answered. One from anyone without standing isn't owed, so the docket says nothing of its withdrawal (`39yen6`): an owner declines it.
- Item 558 (`naw8jef0m`, `nv5nq3h98`, `ng6t9m0y6`): the member names the arrival where several fit; where one fits nothing is asked. One thing in the branches' rule didn't hold beside `intake/sources`: an arrival of which it can't be told whether the original of a copy came by it was refused outright, and is now taken as a member names it (`ArrivalGiven.fromCopy`).
- `nw64wzkr0` (`jp8djv`): a withdrawal that waits holds a response and its receipt.
- `nc2c5ew9c`, and OWED.md's row "A home address in a document the team adds": `HomeDetailsPrinted` for an order's copy, a disclosure and an outcome; `null` holds it (`home_not_looked_for`), and so does one still to be covered. `nmkxs8sep` asks nothing: the lists that keep streets are published by nothing here.
- `n0hpsbvde`, `nyfgf1s8y`, `ng4reptpa` (item 487), OWED.md's row "Send a member's document": what a member supplied, a public statement's file too, goes as the cleaned copy; a fingerprint stated alone is sealed where a case would seal it. The branches still had a statement go as it stood. `n94a77hjq` asks nothing any more: an entry's document is known to `casesBringing` of `slice/public-docket`.
- `ng4vytzhb`, OWED.md's row on `dropCarried`: the rule "the file a placing carried". A file that two placings carry goes with the last of them.
- Item 606 (`n6qvcnjc7`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nc11kfe82`, `nvctm8q8h`): `DeletedWhat` has one document of an edition, on either ground; an edition goes for an order alone that names it whole, which the type itself says. `DeletionTold` tells of a document which editions it leaves unfit to be checked whole, the findings that rest on it, its other forms, and whether the edition's own words still quote it. Words that an order names are withheld and no more (`q9v5vr4zg`).
- `n5cqa3wqb` (`xxcn1b`): `letMaterialIn`, by the entry that deleted it or by the document, since an entry has one cause. `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`: refused in either form (`PublishBar`), and told before an order: the other forms, the entries, and each document made of one it names (`CopyApart`), a register's part among them.
- `slice/public-docket` and `slice/publication`, a copy put back: `settleCaseNumbers`, `settleFindingNumbers` and `numbersSaid`, and a To-do for the owners of each case not compared yet, as decided on `qpbfggyy6`.
- OWED.md's row "Keep an expunging `terminal`", and what it left to be settled: `deleteForCause` is `attested` and never undone. It is public and takes the member's key, which `21ce86` calls attested; it publishes nothing, which is what irreversible is kept for. An act has one rung, so it can't be both. The password, the mark and the dialog stay as they were.
- `slice/docket-inbox`: who sees an item is answered for a member who is away as in a session of theirs (`w5-sources-contracts.md`).
- Asked by the designs: `pressureOf` in `slice/docket` (action C14); `undisclosedOf` in `slice/docket-signing`, by one function with `docketOwes` (understanding C9); `registerLateDisclosures`; `over` in the three feeds (action C3); `readInPart` on a conflict owed.
- `slice/docket-signing`: what was deleted from the published record under a litigation hold is told by `publishedRemovedUnderHold` of `slice/publication` alone. On the branch both told it, so the holds would have had it twice.
- Every refusal that names something tells it as a fact (rule: what a refusal tells, in the three heads).
- `n5e0wt0r1` (`j69h1r`, item 556): each piece says by its own readings which tables travel; none is a source's, and none is sorted into the class of a complete copy alone.

## Owed by others

- `ui/published`: `src/docket-ops.ts`, `src/docket.ts` and `test/published.test.ts` name `slice/docket-inbox` for `docketDoor` and `sendToDocket`. Its page shows the two new things a sender is told once the landing brings them, through `edge/words`.
- `app/plane`: `startDocket`, then `startDocketInbox`, then `startDocketSigning`; three packages and readings in the lists of `src/own.ts`; `RESPONSE_WORK` and `DOCKET_ITEMS` bound for `DOCKET_INBOX_PACKAGE`, `DOCKET_SIGNING_ITEMS` for its own; `restingReader(docket)` to `intake/withholding` as now; `publishedLane(signing)` to `substrate/time`; `whole` to signing. The docket loses the scheduler, work, items, `inbox`, `reviewing`, `contents`, `inquiries`, `contradictions` and `counselMatter`, and gains `renditions`.
- `edge/words`: `codes/slice-docket.ts` in three, and the imports of `refusals.ts` and `outside/refusals.ts`; new codes: `not_withdrawn`, `withdrawal_listed`, `withdrawal_is_told`, `stays_listed`, `numbers`, `numbers_to_compare`, and of a refusal `not_refused` and those that `slice/public-docket` brings; new acts: `file_submission`, `expunge_from_docket_inbox`, `let_material_in`, `settle_case_numbers`, `settle_finding_numbers`, `numbers_said`, `expunge_reasons`; the facts `edition`, `entry`, `case`, `part`, `file`, `bar`.
- `slice/public-read`: nothing. It reads the entry `response_withdrawn` with publication's second landing.
- `slice/action`, `slice/understanding`, contracts alone: `Docket`, `FilingId` and `PressureKind` stay in `slice/docket`, so nothing breaks at the landing. In their own waves: `slice/reevaluation` takes `signing: DocketSigning` for `undisclosedOf`, and `docket` for `docketMovedAfter`; `slice/litigation-holds` takes `docket` for `docketMovedAfter` and `pressureOf`, and is given three feeds by the root, `docketExpungedUnderHold`, `docketInboxExpungedUnderHold` (a claim or a suggestion) and `signingExpungedUnderHold`.
- `slice/action`, `slice/plans`, contracts alone: `fileFor` takes what `foreseeFiling` answered in the same call, asked before the transaction is open.
- `slice/case-preparation`, a contract alone: `docketSigning: DocketSigning` in place of `docket` in its start, for `registerLateDisclosures` (its C1), in wave 13.
- `slice/publication`, on paper: `publishedRemovedUnderHold` doesn't say what the hold was asked of (`over`), as C3 of `action-build.md` has of every feed. The root can fill it from the project, so it blocks nothing.
- **The plan of the splits, for the coordinator:**
  - `splits/ORDER.md`, the row of wave 10: "1 + 3 + 1", the one job for users **before** the code and none after; "What each wave makes stale": "before the docket the root, `ui/published` and the docket's own world". Likeliest to be compacted: `docket-signing` 88 (90 bound), its next cut "letting in again, with the numbers"; `docket` 88 (90 bound), "who has standing". "Without users to move": `docket-inbox` has one, `ui/published`.
  - `splits/README.md`, the row of docket: `docket` 88 (90 bound, two checkers), `docket-inbox` 32 (33 bound), `docket-signing` 88 (90 bound, two checkers), measured on the contracts; and both at 90 among those to which nothing is added without a cut.
  - `splits/docket.md`, at its head: "The contracts are in `contracts/`. `fileFor` takes what was foreseen; `FilingRests`, `grantEnded` and the signing's `DeletionGround` are gone: see [`w10-docket-contracts.md`](../port/owed/w10-docket-contracts.md)."

## Owes

For whoever writes the code, by piece. Nobody who writes it opens today's or the branches'.

**In what order, and in how many pull requests:** two, `main` whole after each. They come after the landings of waves 5 (both of publication), 7 (`slice/renditions`), 8 and 9 (contradiction), whose handles the pieces take.

1. *The users, one job, before the code.* `slice/docket-inbox`, new, passes on the items of what is sent, with its package, its readings, which name no table yet, and a start that is given today's handle and answers it; `ui/published` takes its two items there; `app/plane` calls the start; `tools/world-docket`, new, starts everything beneath the docket; and `slice/docket`'s own world takes it. Five.
2. *The three pieces together,* since the old package goes whole and what goes up can't be passed on from beneath: `slice/docket`, `slice/docket-inbox`, `slice/docket-signing`, `app/plane` and `edge/words`. Five, and what the starter then lacks. No user changes, and no other package's world: only the docket's own start it.

- *A starter for the tests' worlds is worth it,* as `tools/world-docket`, beside `tools/world`. Today's world of the docket has 1,147 lines, and three pieces need nearly the same. It holds what stands **beneath** `slice/docket`, by the starters of the families there, with a published case and owners' keys, and starts none of the three: so each of their tests can use it, and Turborepo has no circle to refuse. The worlds of `slice/docket-inbox` and `slice/docket-signing` start `slice/docket` over it by one call. *Tradeoff:* one more package, which waves 11 to 14 use again.
- `slice/docket`, writing it (130 to 170 KB) parts in two at "whether it may be published": first the arrival, `foreseeFiling` and `fileFor`, reads, acts, standing; then `weigh` and `mayPublish`, what is owed, the two slots, expunging and feeds. The first fixes the tables.
- `slice/docket-signing`, writing it (215 to 246 KB) parts in two at "deleting for cause": first entries prepared, placings and the file they carry; then what is owed, deletions, numbers, cited passages, items and the lane. `docketOwes` and `undisclosedOf` need what each entry answered, which the first part keeps.
- `slice/docket`: each table of the head is one table in the code. How a filing stands, and whether something is owed, are read by one function each; so is whether an arrival fits.
- `slice/docket`: `given` for `withdrawnOf` is `null` for what came through the inbox and for what a member brought in on the day the response came or before; else the start of that day. Where `reached` is `null` it is the start of the day the response came.
- `slice/docket`: which arrivals there are takes two reads: `arrivalsGiven` of `intake/sources`, and `arrivalsOf` of `intake/capture` for those no person gave, which the first leaves out and which count too. Take `whole: false` and a `null` in `fromCopy` for what they are: ask.
- `slice/docket`: a filing says `withdrawal_listed` with the day of its entry; `sender_withdrew` is asked anew at each reading and never kept.
- `slice/docket-inbox`: `fileSubmission` has three commits, in this order: the document (`fileItem`), the filing, the item recorded (`itemRecorded`). A stop between any two is mended by the same call: `filingOfItem` first.
- `slice/docket-inbox`: the package has no kind for what a sender takes back, since `intake/inbox` knows a sender of a docket's item by the item alone and gives them no secret. A member records it.
- `slice/docket-signing`: the placing's row is written before `beginCarrying`; its file goes by `dropCarried` after `abandonCarrying`, and only once no other row under way names it.
- `slice/docket-signing`: a withdrawn response's text is prepared again at the commit like any entry: another day, or a withdrawal ended since, and it is `entry_differs` or barred.
- Every expunging asks for the password (`asksPassword`, items 462 and 463), and so does every act that changes the public docket.
- The checkers get the faults already found, by `ORDER.md`: those on `claude/p11-evidence` and `claude/p9-docket-evidence`, once their own findings are written.
- Nothing here is put to Bob anew: `q7tgj9am9`, `q9v5vr4zg` and `qpbfggyy6` stand open, each built as decided there. Whoever writes the code looks for his answers first. An answer to the first changes `stays_listed` and one row of "how a filing stands".

## For the canon

By the architecture role, **right before the code lands and not with this paper,** since `main` has one docket until then. The change `ck2gak7bn`, which was backed out, is written again for three packages.

- `4wkpe7`, title: "`slice/docket`: what comes about a published case, and whether it may go out". Body: "What members file about a published case, by which arrival each response came, whether its sender withdrew it, how each filing stands, and whether it, or a document the team adds, may be published. What waits before it is filed is `slice/docket-inbox`'s, and what an owner signs is `slice/docket-signing`'s."
- `7j5xwa`, brought back under its key, title: "`slice/docket-signing`: what an owner signs for a published case's docket". Body: "What an owner signs for a published case's docket: what they place in public, that a response was withdrawn, standing granted to others, withdrawals, court orders obeyed openly, and, for cause, destroying one document of an edition, or the copy a docket entry carries, and deleting an edition that a court order names whole. An owner also lets a destroyed document in again here, and says of a copy put back whether something later was published. It tells an owner what the docket still owes."
- A new entry for `slice/docket-inbox`, in `z5e3v3`, tier slices, beside the two. Title: "`slice/docket-inbox`: what is sent to a published case's docket, and what waits to be filed". Why: "Together with `slice/docket` it passes the size that a contract is held to." Body: "What people outside the team send in answer to a published case, and what the assistant takes to be such an answer, until a member files it or sets it aside. Nothing here is a filing: `slice/docket` alone makes one."
- The keys that the one package implements today, divided by which paper cites an entry under each:
  - `slice/docket`: `56sarz`; of `5mwm51` the three it cites, `rmtktn`, `18rb1g` and `6vd4ys`. It has no consumer, so `d9hd76` goes.
  - `slice/docket-inbox`: `56sarz`, `5mwm51`, `d9hd76`.
  - `slice/docket-signing`: `56sarz`, `5mwm51`, `d9hd76`, and `kmjrr7`, which it alone implements.
- `71d1gb` goes with the code: its three points are built then. `399deg` and `wp95fe` go or are narrowed as `w5-publication-contracts.md` says, the owner's acts being these.
- `ORDER.md`, "Canon entries": none of the entries it lists names a package of this family, so none is reworded for it.

## Must act

- `slice/docket` * -> none: no contract on `main` changes; the papers are documents.
