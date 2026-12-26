# From w10-docket (branch claude/w10-docket, ffaa4802a) for the pull request of claude/w10-docket-family

Title proposed: slice/docket: what comes about a published case, and whether it may go out, written anew

## What it does

`slice/docket` is written anew from its contract (harvest map §6 items 525, 528, 529, 530, 661). It keeps what members file about a published case: who each filing is from, the document it rests on, by which arrival a response came, whether its sender withdrew it, how it stands, and whether it, or a document the team adds, may be published. What waits before it is filed is `slice/docket-inbox`'s, and what an owner signs is `slice/docket-signing`'s.

- One way to file: `foreseeFiling` before the transaction, `fileFor` inside the caller's.
- The three tables at the head of the contract stand once each as data, and a test walks each.
- Two slots are filled from above: `registerPlacings` (signing) and `registerFilingExpunged` (inbox). Both are needed: what rests on one throws until it is filled.
- Nobody takes a response back by a receipt (item 759). No home address or phone number of a person goes out, the sender's own included (item 756). An expunging's reason that begins with a web address is refused (`pv4be6`, items 769 (e) and 790).

## How it was checked

- `pnpm check packages/slice/docket` passed on ade863a71 (tests 103 s), after two blind checkers and the mend of all they found. Since then only two comments of `contract.ts` and the unit's page have changed; Biome passed on `contract.ts`, and no test was run again.
- Not run here: `pnpm check packages/edge/words`. `cause_not_so` is a new code without words. Whoever words it runs that.
- main was not merged in. `intake/capture` changed on main since this branch began: its contract, and the facts, removed documents and tables it keeps. The docket uses it, so its type check and tests meet that at the family's merge.

## Contract changes, and who must act

`contract.ts` is 86,245 bytes. All its users are brought into step in this one pull request, so its "Must act" line says `slice/docket` * -> none. What was written with the code, beyond the contracts' page:

- `FilingExpunged`: `gone` has `hold: HoldAnswer`. `slice/docket-inbox` expunges the suggestion's words by it, leaving a tombstone, and `suggestion_words` becomes a table that is only added to.
- `declineFiling`: a new code, `cause_not_so` (`CauseNotSo`), with the field `because`. `edge/words` words it.
- `FilingNow`, `FilingShown`: `document` is `null` too where a purge took the one in force. `slice/docket-signing` takes that.
- Comments alone: `expungeFromDocket` (of which document the hold is asked), `fileToDocket`, `ExpungedPlace`, `PlacingBar` (a link alone is `copy_impossible`).

`canon merged --dry-run` says "who must act is not stated" of slice/docket, and of every other contract the branch changes. The one cause is a line of `w10-docket-pieces.md` on `slice/docket-signing`, which has no entry in the canon yet. It ends for `slice/docket` once that entry, or `7j5xwa` brought back, is folded; so fold it before the merge.

The sentences proposed for `edge/words`, and what `app/plane` must start and in what order, are in `docs/engineering/slices/port/owed/w10-docket.md`, "Owed by others".

## Notices met (each read)

Met by `slice/docket` alone, or with what is named:

- `n0hpsbvde` (k8jkfx), `nyfgf1s8y` (EntryCapture), `ng4reptpa` (EntryBody): what a member supplied goes as the cleaned copy, a statement's file too; a fingerprint stated alone is sealed where a case would seal it. The entry itself is signing's.
- `nc2c5ew9c` (HomeDetails): what the team adds is held until somebody has looked for a home address, and until each is covered.
- `nw64wzkr0` (PlacingBar), `nftkqxdkn` (jp8djv): a withdrawal given by a source's own secret holds the response, and a receipt of it, until a member records it; no other message holds it.
- `naw8jef0m` (37xj01): the member is asked by which arrival a response came where several fit.
- `ng6t9m0y6` (71d1gb), `nv5nq3h98` (eft97f): `senderUntold` on the filing and in `MayPublish`. Telling the owner before they sign is signing's.
- `nrfdfpwrn` (39yen6): a withdrawn response stays owed, and goes as `withdrawn` alone with its day. The entry is signing's.
- `n5cqa3wqb` (xxcn1b): `mayPublish` tells of what was deleted as unlawful to hold. Letting it in again is signing's.
- `nwmx1y059` (yq4kcs): a response with a person's home address or phone number goes as a receipt alone.
- `n5e0wt0r1` (j69h1r): each table's export class, and the readings.
- `n8yhy393x` (FilingExpunged): the docket's part is done. **Close it only once `slice/docket-inbox` expunges by `gone.hold`.**

Ask nothing of this code as it is, so closed by the same pull request:

- `n94a77hjq` (casesResting): an entry's document is known to `casesBringing` of `slice/public-docket`.
- `nab5ntm9r` (7g44pt), `ne7b6y98g` (t5w5rx), `nzbkxxm8v` (a74mwp): court orders are out (items 727, 731, 734).
- `nmkxs8sep` (vkn739): the lists that keep streets are published by nothing here, and what else it says is met under `nc2c5ew9c` and `nwmx1y059`.
- `nc1h47c9t` (399deg): the entry is retired.

On `slice/docket`, but not met by this piece:

- `n74nm8zmk` (qvby4n): what a sender is told is `slice/docket-inbox`'s.
- `ng4vytzhb` (placeEntry): that a carried file goes with its placing is `slice/docket-signing`'s.
- `nj9dh2yzk` (wp95fe): lifting the refusal of a deleted document is signing's (`letMaterialIn`). The screen for an imported edition is no docket's.

On `slice/docket-inbox`: `na5typa2r` and `nz2gdxf2h` are met there; `nafjzt039` and `nzyemasvp` ask nothing; `n9w9wk5np` waits for signing's `letMaterialIn`.

`canon notices --below packages/slice/docket` also names `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0` and `nwygsmhfd` on `slice/case-facts` (a home left visible, item 756). The branch these pieces stand on took `LeftVisible` out (70e347f58); the family confirms them against that package before closing them.

## Technical decisions, as a harvest map §6 item (number from the discussion session)

NNN. **How `slice/docket` keeps and judges a filing** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). (1) How a filing stands is not stored: it is read from the newest act that moved it. *Tradeoff:* about five small reads a filing. (2) A member's word on the arrival stands, "can't tell" too. *Tradeoff:* they can name a wrong one; where they can't tell, the owner is told that no withdrawal could be seen. (3) What a sender withdrew may be filed again by another arrival, though nobody said who gave that. *Tradeoff:* it is published with that warning. (4) The litigation hold is asked of the filing's document where all its words were said on that one, else of the whole store. *Tradeoff:* a confidential expunging may then wait for any hold in the team. (5) A document counts as signed in where any of its ways was, or can't be told. *Tradeoff:* an owner is warned of some that hold no key. (6) A reaction's fingerprint is sealed where a copy would leave something out, or that can't be told. *Tradeoff:* readers can check fewer of them. (7) A subject's name is looked for as a whole word, in the case of letters given. *Tradeoff:* "kim lee" for "Kim Lee" is refused. (8) `names_private_person` bars a reaction too. *Tradeoff:* it can go as a receipt alone.

Smaller ones, for the description alone: whether an arrival came through the inbox, and its local day, outlive the document; a link alone is `document_missing` when filed; "watch" is said where the first arrival is a fetch no member stood behind; an outline of a reaction by the subject is `must_be_listed`, of a statement by anyone else `no_standing`; a copy that takes a document's place is made from the one in force; a position of `filings` is good for its own filter alone; the archive copy is the one the bytes were captured from, else the newest; `since` of `filingsOwed` is when a filing began to wait; what the public docket has is kept though another placing goes on, which signing stops.

## Left open

- Nothing in `slice/docket`. What the family wires and words is on the unit's page.
- The canon's entries `4wkpe7`, `7j5xwa` and the inbox's, and the retiring of `71d1gb`, are folded right before the landing, with the words of `w10-docket-contracts.md`, "For the canon".

## Known faults

- None known in `slice/docket`.
- Until `slice/docket-inbox` takes `hold`, the words of a suggestion that go with an expunged filing leave no tombstone (`n8yhy393x`; 2tmbhk, d5kpaf, 5qbxm3). The three may not land before that.

Questions for Bob: none raised.
