# Blind check of w10-docket-family at 35b4c5073

Read before these were written, by accident: a few changed lines of the builder's page, within `git show 4849679f8`. Neither the page nor the account was opened. `pnpm typecheck` passed (198 tasks). No test was run.

V1 (defect) packages/slice/docket-signing/src/conflicts.ts:213-219 `sidesOf`, used at :249.
Its second round calls the op `readCandidate` with `state.given.whole()`. The root gives there the scheduler's own context (app/plane/src/compose.ts:2166-2168), and `readCandidate` admits `interface` and `assistant` alone (slice/contradiction/src/declare.ts, LOOKERS), so that round is always refused and its comment is untrue. `undisclosedOf` asks in that context alone, so there both rounds fail.
Case: an edition states conflict A with both sides and conflict B, of the same own side, by that side alone; A is dismissed later. `undisclosedPage` finds A and B "possible" for one disclosure, and answers B as undisclosed with `whole: true`, though the edition discloses it. `docketOwes` for an owner who sees A says that B is disclosed. The two answers differ, and an owner who doesn't see A is told that B is owed.
Breaks: contract of `undisclosedOf` ("that neither the edition nor an entry of its docket discloses"; "`docketOwes` asks the same function"; `whole`), 1a89rd.

V2 (defect) packages/edge/words/src/words/acts.ts:1174 `delete_for_cause`.
"Nobody can read this document or this copy any more, and its files are destroyed." By `DeletionTold` a file that another published edition or entry carries stays readable there and is destroyed only with the last (`stays`), the edition's own signed words may still quote the document (`ownWords`), and the team's record still holds it (`held`). The warning before an act that is never undone promises more than the act does.
Breaks: contract of `deleteForCause` and `DeletionTold`; 3d7khy, 7jqj2r.

V3 (defect) packages/edge/words/src/words/acts.ts:1190 `place_entry`.
"If it carries a document, look in it first for somebody's home address: it is published as it stands. A later entry can take this one back". A statement's file and a document the team adds go as the cleaned or covered copy (`CarriedCopyTold`), and one with a home address or a person's number in it is barred (`home_to_cover`); the number isn't named; and an entry that gives or ends standing, or takes another back, can't be taken back (`EntryTold.final`, `HELD_TO` of prepare.ts), though it is placed by this same act.
Breaks: contract of slice/docket-signing (`EntryTold`, `CarriedCopyTold`), k8jkfx, vkn739 (item 756).

V4 (gap) packages/edge/words/src/words/codes/slice-docket-inbox.ts:70 `sent_before`.
"They sent the same before, and that was filed." The contract has it only where that is not withdrawn by them: the same sent again after a withdrawal is a response of its own. `setClaimAside` judges nothing of it, so an owner who goes by the words sets aside a response that the docket owes.
Breaks: `ClaimSetAsideFor` of slice/docket-inbox; 8p0q9n.

V5 (gap) packages/slice/docket-inbox/src/outside.ts:28-34, contract.ts `ResponseTold`, `subjectsOf`.
A member who files a response for somebody is told three things, and not how the sender takes it back (`tell_us_to_take_back`) nor that it may be listed before a member has read that. The canon: senders "are told too how to take it back: by writing to the team in any way, and that it may be listed before a member has read that. A member who files a response for somebody is told the same, so as to tell the sender."
Breaks: qvby4n (item 759).

V6 (gap) packages/slice/docket-signing/src/removed.ts, `removalsMet` (called by `learnedSince`).
Whenever files came in or a document was seen again, one firing of `docket-late` reads every removal the record ever had, page after page to the end of what was read, with the holders of each, and every deletion known with every edition it reached. Nothing bounds it by a batch, and it grows with the team's history.
Breaks: contract of `startDocketSigning` ("Each takes a bounded batch a firing").

V7 (gap) packages/edge/words/src/words/refusals.ts:3137 `receipt_not_fitting`.
"gives a home address or a phone number that is not to be public" and "first say what in it is not to be public" are the words of the earlier form, in which some of a person's addresses could be public. The rest of the words was changed for item 756. No person's may be, and an office's is none.
Breaks: vkn739 as item 756 has it; `HomeDetails`, `ReceiptNotFitting`.

V8 (gap) packages/edge/words/src/words/screens.ts:42 `screen.deletion.stays`.
"Only what publishes it there can delete it" doesn't say who can: the owner of the project that published it there. That the owners of a place marked `cause` are then told is said nowhere.
Breaks: `DeletionTold.stays` of slice/docket-signing; 25dvvb.

V9 (gap) packages/slice/docket-signing/src/items.ts:324 `dayOf`.
The day that `removed_still_published` and `deleted_still_held` tell is cut from the UTC instant. A deletion placed in the evening in the team's zone bears one day in its public entry (`today`, the team's) and the next in the To-do. The other days of the docket are counted in the team's zone.
Breaks: contract of `DOCKET_SIGNING_ITEMS` ("naming the ground and the day").

V10 (standard) packages/edge/words/src/protected.ts:20-25.
Of what a sender reads before an act that makes their words public, `subject_is_listed`, `private_person` and `tell_us_to_take_back` ("It can still be listed before somebody has read that") are not protected, while the six beside them are. They warn before an outward act and say who can see something.
Breaks: 3t497w.

V11 (standard) packages/slice/case-checks/CLAUDE.md:31.
It says that `slice/docket-signing` "isn't a package yet", which is untrue once this lands.
Breaks: rgtx4a (a change leaves what it touches true).

V12 (gap) docs/canon-index/population/rulings/fold-529-w10-docket-2-pieces-WAITS.json:3 and :37.
The fold that lands with this unit gives the new entry of slice/docket-signing the source docs/engineering/slices/port/owed/w10-docket-contracts.md, "For the canon", a file that this branch deletes. The entry would name a source that isn't there.
Breaks: the unit's own step on the folds; the page took the paper's place as w10-docket-family.md.

Confirmed: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` on slice/case-facts look met as far as read (no home left visible in the format, both details covered). Nothing outside docs cites `7j5xwa`. The names on court-orders.md's list and `leftVisible` are gone from the four import packages and their world.

# From the account and the page, read after the above

A1 (gap) packages/slice/docket-signing/src/placing.ts, `settleCopy`/`fromCopy` (account, "A flaw that case 4 found, mended here", decision 9).
The mend goes by rows of `under_way` alone. A copy's tables are each read at a moment of their own, over minutes, and an added row makes no table be taken again (kernel/store `ExportedRows`). Where slice/docket's acts were read before an entry was followed and signing's tables after, the copy has the entry public and the row in `placed`, no act on the filing and no row in `under_way`. Nothing then says so to the docket: the filing stands `to_place`, is owed though listed, and `prepareEntry` lets it be listed twice. That is the flaw said to be mended, over a wider window than the one between two commits. `isKeptOf` meets the tear for signing's own tables only. By reading, not run.
Breaks: contract of `DOCKET_SIGNING_PACKAGE` and of `FilingStands`; p5p0rd, 8p0q9n.

A2 (gap) packages/slice/docket-signing/src/citations.ts, `citationsMovedRun` (page, "Owes").
Where a copy put back lacks the newest edition (`later_lost`), the code answers by an older one held, against the contract's rule that an older one never takes its place. Where nothing of that one moved, the answer is empty with an empty `untold`, and nobody is told that the newest edition couldn't be looked at. `docketOwes` names the same in `untold`. The page leaves it as a recommendation.
Breaks: rule "newest standing edition", `citationsMoved` ("never read as nothing moved"), 8ghvb1.

A3 (gap) packages/edge/words/src/words/outside/refusals.ts, no `text_malformed` under "docket-inbox"; remedies.ts `expunge_from_docket_inbox` (account, decision 5).
A reason that begins with a web address is refused with the condition "The text is empty, longer than fits, or has more lines than it may.", of which none is so. Only the advice speaks of an address.
Breaks: bectt8 (a refusal reads as the standard sentence for its condition), pv4be6 as `expungeFromDocketInbox` states it.

A4 (gap) packages/slice/case-signing/contract.ts:441-442 (page, "Owed by others").
"while a file it carries is being destroyed with an edition deleted": a sentence of an edition deleted whole is left on main. The page lists it and raises no notice, and the same holds of the fault it names in tools/template.
Breaks: item 734 (court-orders.md), BUILDERS.md rules 6 and 7.
