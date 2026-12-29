# `slice/docket`: blind check of the contract

Checked at a2de92e4 against the canon entries it cites and those under `56sarz`, the contracts it rests on, harvest map items 309-357 and the four standards groups. No package test was run; there is none. Type probes of my own were run for V6, V7, V10, V12, V13 and V18.

**Found sound.** All cited titles match the canon. No old ids, TODOs or SQL. The reads and refusals examined tell nothing of a hidden document. There is no code yet, so no test and no Workers behaviour to judge; the clock and the day are passed in.

## V1 (defect)

**Where:** packages/slice/docket/contract.ts:486-513 (also 324, 443-446, 349-364, 180-183)

One member can make a claimed response of the subject's leave the inbox unlisted. The item's claim (`as: subject | holder`) binds only `discardItems` and `setClaimAside`. `fileToDocket` takes that same item with `from: {who: "other"}` and `where: {on: "record_only"}` from any contributing member; nothing refuses it or has an owner decide, and `MustBeListed` goes by what the filer states, never by the item's claim. The item is then recorded, the filing is not owed, and no owner is told. This defeats decision 15 of the notes ('Otherwise a true response could vanish on one member's click').

**Evidence:** Read from `FilingRests`, `FilingStated`, `MustBeListed` (455-458) and the op's refusals: no code or sentence covers a claim filed as another's.

**Breaks:** 8p0q9n, ta9082; contract 180-183; notes 15

## V2 (defect)

**Where:** packages/slice/docket/contract.ts:690-713, 719-735

The same loophole after filing. `restateFiling` is open to any contributing member and lets `from` go from subject or holder to other (only case, kind and document are fixed), after which `record_only` is accepted and the filing is no longer owed. `takeBackFiling` lets the filer, who need not be an owner, take back a response the docket owes; its item is already recorded in the inbox, so the owner's task disappears with no owner's act. The sentence 'the reason says how' is no check. Owed filings need an owner for both, as `declineFiling` and `setClaimAside` do.

**Evidence:** `restateFiling` has no `NotAnOwner`/`NotTheFiler`; `takeBackFiling` is 'Admitted to who filed it and to an owner'.

**Breaks:** 8p0q9n (each item a task for the project's owner until done); rule 4 of the package's CLAUDE.md

## V3 (defect)

**Where:** packages/slice/docket/contract.ts:1031-1048, 1292-1297; docs/engineering/slices/contracts/docket.md:36, 81

The contract deletes a docket entry (`DeletedWhat {entry}`), which a settled entry forbids in terms: 'An entry is taken back by a later entry with a reason. It is never deleted.' `mtb4xp` and Bob's answer (item 351) speak of an edition alone. The notes record this as a session decision going 'one step past his words', never name `5zc3q9` as the entry contradicted, and T2 proposes to reword only `mtb4xp`. The contract also cites `5zc3q9` while breaking it. Nor is it limited to entries that carry outside material: a withdrawal, a grant, a deletion's own entry or a court order's may be named, and nothing says whether an order's hold or a withdrawal's stamp survives. It needs a fold of `5zc3q9` as well (or Bob's word), and a limit on which kinds may be named.

**Evidence:** `canon show 5zc3q9`; harvest map item 351 (a); `DeletedWhat` accepts any entry number.

**Breaks:** 5zc3q9, mtb4xp, 0dzqr5

## V4 (defect)

**Where:** packages/slice/docket/contract.ts:1035-1039, 1071-1073

Any standing court order that 'concerns' the edition serves as ground for irreversible deletion, whether or not the court ordered deletion. `OrderNotFitting` tests only that the order stands and concerns what is deleted. An order's `effect` is remove, redact or seal, none of which says 'destroy', so an order to seal, or to redact one sentence, lets an owner delete the whole edition. Nothing has the owner state that the order requires it, and `DeletionTold` does not say what the order does require.

**Evidence:** publication `CourtOrder` (contract.ts:768) has no destroying effect; `t5w5rx`: 'withheld from readers, not destroyed, unless the order requires that they be deleted'.

**Breaks:** mtb4xp (where a court orders a published edition deleted), t5w5rx

## V5 (defect)

**Where:** packages/slice/docket/contract.ts:1258-1279, 1363-1366, 1385-1388, 197-198

After a deletion for unlawful material, nobody else who can act is told. The same file may stand in another project's published edition (`stays`) and be served there until that owner deletes it, and in documents of the team's record that the caller may not see (left out of `held` in silence). `StillPublishedCode` is raised only when the record's own document was removed (`documentsGone`), not by `deleteForCause`. So the other project's owners, and the holders of the hidden documents, never learn that material found unlawful is still held or published. Notes 24 says an order's entry hides it meanwhile; on the unlawful ground there is no order, so it stays readable.

**Evidence:** `docket-late` (197-198) and `DOCKET_ITEMS` (1385) name only what 'the record removed'. `beforeDeletion` tells the acting owner alone.

**Breaks:** 3d7khy (on the other three grounds whoever may act on a document that still holds the bytes is told the ground and the date), 25dvvb, etn4a5

## V6 (defect)

**Where:** packages/slice/docket/contract.ts:1408-1414, 1484-1502

`expungeFromDocket` can remove a suggestion while a litigation hold stands, but `docketExpungedUnderHold` can name only a filing or a placing. The promise 'returns what was expunged here ... while a litigation hold covered it' cannot be kept for a suggestion, so whoever placed the hold is not told.

**Evidence:** Type probe: `{ suggestion: "x" }` is not assignable to `what` (TS2353).

**Breaks:** 5qbxm3

## V7 (defect)

**Where:** packages/slice/docket/contract.ts:1163-1170, 1205-1209, 1058-1065, 1076-1079; packages/slice/docket/CLAUDE.md rule 6

'A court order never waits' is not kept. (a) `Placed` may answer `going_on` for `enterCourtOrder` ('As `placeEntry` in all else'), and 'Until it is public nothing of it is': with a large copy of the order, the material stays readable until the file has been carried. (b) The order's document is always 'public with it', and `DocumentBarred` refuses one that is limited to projects, out of use or given by a protected person, so such an order cannot be complied with at all. Publication's `EntryCapture.carried` is free on an order's entry for this case, stating digest, origin and grade; the docket offers no such choice and does not say why.

**Evidence:** Publication's `court_order` body has `captured: EntryCapture` (`carried: boolean`), while a response's is `carried: true`; type probe: `OrderAsked` has no such field.

**Breaks:** 0dzqr5, t5w5rx; package rule 6

## V8 (defect)

**Where:** packages/slice/docket/contract.ts:275-276, 967-969; docs/engineering/slices/contracts/docket.md:17

The sender is told that a reply naming a private person 'is listed by its date alone' (`private_person`), and the notes say 'by date alone, with the reason'. The receipt publishes who it is from, under the name they gave, with the day and a reason. A sender who relies on what they were told has their name published.

**Evidence:** `ListingAsked.receipt`: 'its day, who it is from and why its text is not shown'; publication's `receipt` body has `from: EntryFrom`.

**Breaks:** ytjbfz, 8z96g9; the contract's own promise ('each a fact of how a docket works')

## V9 (gap)

**Where:** packages/slice/docket/contract.ts:443-446, 469-481, 489-491

An item sent about one case or edition can be filed on another. No sentence says that what a filing states must match the item's case and edition, and no code refuses it; for a suggestion `SuggestionOther` does. An 'item already filed is answered as it was', so the mistake is found only by reading, and the right case's docket no longer has it waiting.

**Evidence:** `StatedRefused` and `fileToDocket`'s codes have nothing for it.

**Breaks:** 9e8382, 8z96g9 (names its edition), 8p0q9n

## V10 (gap)

**Where:** packages/slice/docket/contract.ts:1081-1097, 1152-1161, 982-984

No code for an entry past the format's length. An entry's text is bounded by `DOCKET_ENTRY_MAX` (64 KB) and publication refuses a longer one as `entry_malformed`. `new_edition` quotes the whole statement of what changed, which has no bound, and an order may name any number of parts. `PrepareRefused` and `PlaceRefused` have no such code, and `TextMalformed` is about words given here. Such a new edition would be owed for ever and refused without a listed reason.

**Evidence:** Publication src/entry-format.ts:44,153; `verifyDocketEntry` refuses `EntryMalformed`; type probe: "entry_malformed" is in neither union.

**Breaks:** 8p0q9n, 19f91f, xh1y8s

## V11 (gap)

**Where:** packages/slice/docket/contract.ts:921-950, 906-909

Conflicts held irreconcilable since signing are owed by nobody. `Owed.contradiction` is 'a conflict ... unresolved', while `LateDisclosures` leaves 'contradictions' out 'which the docket asks for itself'. `slice/contradiction`'s `conflictsToDisclose` returns `held_irreconcilable` too, as something a signing must disclose.

**Evidence:** slice/contradiction contract.ts, `ToDisclose.standing` and `Disclosures`: 'each a duty not resolved or a conflict held irreconcilable'.

**Breaks:** 8p0q9n (anything the case would have had to disclose at signing), jg1cyx

## V12 (gap)

**Where:** packages/slice/docket/contract.ts:925-927, 943-948, 985-995

The docket drops `otherLimited`. Where the owner sees the other side of a conflict and not every member may, the case must state it as a record not shown, never naming it. `Owed.contradiction` gives the candidate with no such mark, and the disclosure is in the owner's own words, so an owner is led to write a hidden project's content into a public entry with no warning. `EntryTold` has nothing for it either.

**Evidence:** `ToDisclose.otherLimited` in slice/contradiction; type probe: no such key on `Owed`.

**Breaks:** w6sevv, yw3b6b

## V13 (gap)

**Where:** packages/slice/docket/contract.ts:606-631, 545-553, 1420-1422, 921-923

An expunged filing still `to_place` is left undefined. It 'keeps ... how it stood', so it stays owed and to be placed with nothing to place: `PlacingBar` has no bar for it, no code of `PrepareRefused` names it, and `declineFiling` of an owed response allows only `redacted`, which would be untrue. The owner's To-do could end only by an untrue decline or by a take-back 'as filed wrongly'.

**Evidence:** Type probe: no such member of `PlacingBar`; `FilingShown.states` is `null` once expunged.

**Breaks:** d5kpaf, 8p0q9n

## V14 (gap)

**Where:** packages/slice/docket/contract.ts:921-930, 562-571

What a taking back does to what is owed is not said. A disclosure, or a newer edition's entry, that was taken back still 'quotes' or 'discloses' by the letter, so the thing may read as no longer owed though the public docket has withdrawn it; and a subject's response placed and then taken back is 'placed', never owed again. An owner can so end a core item with any reason.

**Evidence:** `Owed` says 'that no entry quotes', 'that no entry discloses', 'not yet placed'; none speaks of an entry taken back.

**Breaks:** 8p0q9n, 5zc3q9

## V15 (gap)

**Where:** packages/slice/docket/contract.ts:378-384, 565-568, 685-688, 966-968

Whether an owner may place a filing a member kept to the record (`record_only`) is not said. `FilingSettled` does not list it, `ListingAsked.filing` does not exclude it, and `FilingStands` has it apart from 'for an owner to place'. The implementer must guess whether a member's choice binds the owner. `declineFiling` has the same doubt.

**Evidence:** The four definitions read together.

**Breaks:** 8ja28f, x05w58, 3r4djs

## V16 (gap)

**Where:** packages/slice/docket/contract.ts:966-968; docs/engineering/slices/contracts/docket.md (absent)

The canon has an entry 'listed on the shelf an owner chooses'. The contract places a filing 'on the shelf its kind goes to', the kind is fixed by the member who filed it, and `restateFiling` refuses another kind. The owner's only way is to have it taken back and filed again. Publication's form ties shelf to kind, so this may be settled there, but the departure is in neither the notes' decisions nor their technical questions.

**Evidence:** `canon show 3r4djs`; publication `EntryBody` (`shelf` fixed for each kind); `KindFixed` (715).

**Breaks:** 3r4djs

## V17 (gap)

**Where:** packages/slice/docket/contract.ts:1363-1366, 1385-1388; docs/engineering/slices/contracts/docket.md:38

On a lawful demand the owners of a published case that still carries the removed document are told nothing. The canon has it told on all three grounds other than the confidential one. The notes put it aside with K1493 and `ngdkqw`; the contract does not say so at all, speaking only of the confidential ground, and no technical question asks for `3d7khy` to be narrowed.

**Evidence:** `3d7khy`: 'On the other three grounds, whoever may act on a document that still holds the bytes is told the ground and the date'.

**Breaks:** 3d7khy

## V18 (gap)

**Where:** packages/slice/docket/contract.ts:985-995, 1020-1029; compare 401-436

Words that began as a machine's draft lose their mark when an owner asks for an entry directly. `FilingStated` carries `drafted` for a disclosure and an outcome; `ListingAsked.disclosure.says` and `OrderAsked.says` carry none, though the docket screen offers 'Help me write this'. Decision 29 promises members the mark, for a summary only.

**Evidence:** Type probe: `drafted` is no key of the disclosure asked.

**Breaks:** 0xnnfv, 711200; screen bpbtr1

## V19 (gap)

**Where:** packages/slice/docket/contract.ts:294-310, 259-267

`docketDoor` answers the bounds but not whether one is in effect. The doorbell gives `BoundTold` for exactly this. The notes ask `intake/sources` to tell it, yet the answer's type here has no place for it, so adding it later changes this contract. `SUBMISSION_BOUNDS` also does not state its figures (5 and 60 an hour stand only in the notes), while `KNOCK_BOUNDS` does.

**Evidence:** intake/sources contract.ts: `BoundTold`, `doorbell`, `KNOCK_BOUNDS`; docket.md 'What other packages must change first'.

**Breaks:** 3w96wr, wphg6m

## V20 (standard)

**Where:** packages/slice/docket/contract.ts:1360-1362

Two codes have no meaning stated. `newer_copy` and `by_comparison` are in `PublishedCitationCode`, whose comment says only 'how it stands in the newer copy', which is true of the other three. Whoever writes the words must guess, and `newer_copy` reads as telling owners of a copy that leaves the passage unaffected, which is not to be told.

**Evidence:** The doc comment against the union; `0tm14p`: A and B raise no notice.

**Breaks:** xh1y8s (each code's meaning is a doc comment on its declaration), kmjrr7
