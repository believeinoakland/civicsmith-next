**A copy of the team's record no longer pairs cover names with handles in the open** (`0mywrp`, `5871np`, `e02e5x`, `m99y27`)
- Each cover stands apart from its member's row. A complete copy carries them locked, in the parts of the administrators who chose a passphrase; a reduced copy carries none and says so. What an installed team holds is moved once, at its next start; a copy from before is put in order as it is put back.
- Your account says that whoever holds the hosting account can read everything kept there.
- Tradeoff: covers that no administrator has locked by the day named, or that stayed out of a reduced copy, are lost and have to be given anew.

**An administrator gives a cover name to a member who has none** (new act, `giveCover`), from that member's row on Members. It changes none that is held. It refuses one that another member has or, as far as the record knows, joined by. The administrator reads first that published cases go on crediting an earlier one, and that a reduced copy doesn't hold it. The member is told, and sees it on Your account; nobody else learns that one was lacking or given.

**A copy says what it leaves out of what members wrote** (`j69h1r`, `j328nb`): ties, contacts of people, standing questions, reminders, security tools, in every copy alike, and that these are entered anew after a move. The page of copies also says that votes to remove an administrator go along with their reasons, and "Your ties" that a copy leaves ties out.

**Only the latest of those who ceased to administer is told as what left one administrator** (`wt1d2f`). **An invitation that was withdrawn is told no more** (`0ww3af`).

For the fold (files and lines on d39067b23d):
- the cover apart and locked: kernel/members src/tables.ts:95 (`COVERS`), src/covers.ts:39 (`setApart`), 54 (`membersRebuild`), 108 (`membersLocked`), src/state.ts:67 (read back into the row), src/members.ts:442 (an addition's cover emptied at joining).
- giveCover: kernel/members contract.ts:1059, src/handles.ts:135, src/covers.ts:136 (`isAnothers`), 149 (`provideCovers`), 168 to 210 (the member told); ui/settings src/one-member.ts:494 and 532 (what is read before, and the act), src/account.ts:164.
- what a copy lacks: slice/export src/lacks.ts, contract.ts (`LacksCode`); ui/settings src/copies.ts:382.

Must act
- `app/plane`: register `membersLocked`, `COVER_GIVEN_ITEMS` and `membersRebuild` of kernel/members (done in this landing).
- `edge/words`: words for `give_cover`, `cover_held`, `cover_taken`, `cover_given` and six codes of `LacksCode` (done in this landing).
- `tool/team-copy`: six new `lacks.` lines (done).
- `ui/settings`: `MemberFacts.cover` and the roster's may be `null` for an administrator too: none is held here (done).
