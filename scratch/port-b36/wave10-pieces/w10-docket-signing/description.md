# From w10-docket-signing (branch claude/w10-docket-signing) for the pull request of claude/w10-docket-family

Title proposed: slice/docket-signing: what an owner signs for a published case's docket, written anew

## What it does

`slice/docket-signing` is written anew from its contract (harvest map §6 items 525, 528, 529, 530, 661). It holds all that an owner signs for a published case's docket, and what the docket still owes.

- An entry is prepared, with what its owner is told, then signed and placed. Every signed placing is kept before its file is put and before the public docket has it; `docket-placing` finishes what a stopped call left, and a stopped placing's file is dropped.
- What the docket owes (`docketOwes`), and passages of a published case that have changed since (`citationsMoved`), with their To-dos.
- Withdrawing editions, deleting for cause (told first by `beforeDeletion`, refused where that has changed), and letting a deleted document in again with a reason members read.
- The numbers of a copy put back, and expunging a reason.
- No court order (items 727, 731), no taking back by a receipt (759), no person's home address or phone number (756). A reason nothing could cut later that begins with a web address is refused (`pv4be6`, 769 (e), 790).

## How it was checked

- `pnpm check packages/slice/docket-signing` passes with claude/w10-docket as of ffaa4802a: 61 tests over the real `slice/docket`.
- Two blind checkers read it: 20 findings, 18 mended, and two that rest on `njjmwtr9r` (below). **The mend itself (433559aa9) was read by no blind checker.**
- Not tested: a deletion stopped mid-call and then refused as `deletion_moved`; what of a calculation goes with a document; two owners' placings of the same words both left by one stop; that `kept` and `conflicts` are made again from the feeds (judged only).
- Not run: `packages/edge/words`, whose words for the new codes the family writes. main was not merged in: `slice/contradiction` and `slice/question-reading` changed there, and the family's check meets that.

## Contract changes, and who must act

`contract.ts` is 78,458 bytes. `slice/docket-signing` * -> none: a new contract, which `app/plane` and `edge/words` take in this same pull request. Since the ground, one sentence: `pointsToOriginal` of `EntryTold` is always `true` of a file cut from an archive the owner may not see.

docs/engineering/slices/port/owed/w10-docket-signing.md has what `app/plane` starts and in what order, and each code and act for `edge/words` with a proposed sentence.

Fold `@signing` (fold-529-w10-docket-2-pieces-WAITS.json) before the merge: until it has its entry, `canon merged --dry-run` says of every contract changed that who must act isn't stated. Then run `canon package-keys packages/slice/docket-signing`. `wp95fe` and `0yrydr` are for the canon too ("For the canon" on the page).

## Known faults: nothing lands with these open

1. **`undisclosedOf` answers no conflict and `whole: false` for every finding, and `docketOwes` tells an owner who may not see a conflict's other side that it is owed though the edition states both sides** (`1a89rd`). The cause is `njjmwtr9r`: `conflictsToDisclose` of `slice/contradiction` refuses the system's own context. main's code (9c1f704d3) still has it. Nothing here need change once it is mended; a case of this package shows both, with a member's context that sees the conflict standing in. The notice says `docketOwes` isn't touched; it is, in that one case. `slice/reevaluation` (wave 11) rests on `undisclosedOf`.
2. **An owner whose entry was refused since the file store didn't answer may be refused again for up to an hour, over a file that is gone.** The cause is `n1cpcbc4n`: `dropCarried` of `slice/publication`, a package this branch changes.
3. **A conflict that a case disclosed in other words than the record's is said to be owed again.** The comment on `CarriedSide` (`slice/case-document`, which this branch changes) doesn't ask for the record's words: `nv96jkexf`. The mend is that comment; no code writes such disclosures yet (`slice/case-checks`, wave 13).

## Notices (each read)

Met here, all or the last part of them:

- `n9w9wk5np` and `nj9dh2yzk` (wp95fe): `letMaterialIn`. What they say of screens for an imported edition asks nothing of the docket.
- `n5cqa3wqb` (xxcn1b): refused when brought again, let in by an owner's reason; with `slice/docket`.
- `ng4vytzhb` (placeEntry): the file of a refused or stopped placing goes by `dropCarried`. What is left is fault 2.
- `nyfgf1s8y` (EntryCapture), `ng4reptpa` (EntryBody), `n0hpsbvde` (k8jkfx): the entry carries the cleaned or covered copy, says so, and states a sealed fingerprint where a case would; with `slice/docket`.
- `nrfdfpwrn` (39yen6): the entry that a response was withdrawn, with its day alone.
- `ng6t9m0y6` (71d1gb), `nv5nq3h98` (eft97f): `senderUntold` is told before the owner signs.

Ask nothing of this code: `nafjzt039`, `nc1h47c9t` (399deg, retired); `nzyemasvp`, `nzbkxxm8v` (a74mwp: no such act here).

Left open, all three raised by this unit: `njjmwtr9r`, `n1cpcbc4n`, `nv96jkexf`, the faults above. Each is another package's, which this piece may not change. The other notices of the docket are in the accounts of `slice/docket` and `slice/docket-inbox`; the rest on `slice/case-document` and `slice/publication` (home addresses, item 756) are for the family.

## Technical decisions, as a harvest map §6 item (number from the discussion session)

NNN. **How `slice/docket-signing` places, tells and deletes** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) A placing not yet public stands in a table that never leaves the team; once public, in another that is only added to. *Tradeoff:* a copy put back knows nothing of what was going on. (2) Which conflict an edition disclosed is known by the words of its sides, since the edition names no candidate. *Tradeoff:* it holds only while cases state them as the record does. (3) An entry that answers a conflict or a late key counts for every edition of the case, and is owed only on the newest standing one. *Tradeoff:* an older edition isn't told of apart. (4) What `beforeDeletion` told is held to in the signer's own call; one a stop left is held only to the editions and forms it reaches. *Tradeoff:* it may finish though a finding came to rest on the document since. (5) Expunging reasons of several projects asks the hold of the whole team. *Tradeoff:* it may wait for a hold on something else. (6) A file over 10 MiB goes on after the call. *Tradeoff:* the owner reads `going_on` for a minute or more. (7) Where a later edition is lost, no conflict or late disclosure is said to be owed, and `untold` names both. *Tradeoff:* an owner learns of none until the numbers are settled.

Smaller ones, for the description alone: a new edition's entry concerns the edition before it; a receipt fits any filing from outside that names a private person; barred and deleted as unlawful too is `material_unlawful`; a form refused in the owner's own words is `text_malformed`, elsewhere a defect; a hold placed or released since refuses as `deletion_moved`; the case file's own archives are left out of `goes`; whoever may contribute may expunge a reason about a document no longer held; files that came in are compared 100 a firing; the published lane reads every published case at each asking; a newer copy still being read shows as an item until it is read.

## Left open

- `EntryTold.persons` covers the words the owner wrote, as its comment says, and not a member's words in a filing. Recommended: "the team's own words".
- `citationsMoved` goes by the newest edition held where a copy put back lacks a later one, as each answer says. Recommended: the contract's rule of the newest standing edition says so.
- `day_malformed` of `PrepareRefused` can be met by nobody.

Questions for Bob: none raised.
