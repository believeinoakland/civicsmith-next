**A copy of the team's record no longer pairs cover names with handles in the open** (`0mywrp`, `5871np`, `e02e5x`, `m99y27`)
- Each cover stands apart from its member's row. A complete copy carries them locked, in the parts of the administrators who chose a passphrase; a reduced copy carries none and says so. What an installed team holds is moved once, at its next start; a copy from before is put in order as it is put back.
- The cover of somebody proposed or invited as an administrator never leaves either: two copies, from before and after they joined, would tell whose it became. In a copy put back such a proposal is over and is made anew.
- An administrator's opened part gives nobody a cover that somebody else was given meanwhile.
- Your account says that whoever holds the hosting account can read everything kept there, and that what went out under the cover goes along in every copy and may tell.
- Tradeoff: covers that no administrator has locked by the day named, or that stayed out of a reduced copy, are lost and have to be given anew.

**An administrator gives a cover name to a member who has none** (new act, `giveCover`), from that member's row on Members. It changes none that is held. It refuses one that another member has or, as far as the record knows, joined by, or that somebody yet to join is invited or proposed under. A yes to publishing the pairing was said of the earlier cover and ends; a no stays. The administrator reads first that published cases go on crediting an earlier one, and that a reduced copy doesn't hold it. The member is told, and sees it on Your account; nobody else learns that one was lacking or given.

**A copy says what it leaves out of what members wrote** (`j69h1r`, `j328nb`): ties, contacts of people, standing questions, reminders, security tools, in every copy alike, and that these are entered anew after a move. The page of copies also says that votes to remove an administrator go along with their reasons, and "Your ties" that a copy leaves ties out.

**Only the latest of those who ceased to administer is told as what left one administrator** (`wt1d2f`). **An invitation that was withdrawn is told no more** (`0ww3af`).

For the fold (files and lines on d39067b23d):
- the cover apart and locked: kernel/members src/tables.ts:95 (`COVERS`), src/covers.ts:39 (`setApart`), 54 (`membersRebuild`), 108 (`membersLocked`), src/state.ts:67 (read back into the row), src/members.ts:442 (an addition's cover emptied at joining).
- giveCover: kernel/members contract.ts:1059, src/handles.ts:135, src/covers.ts:136 (`isAnothers`), 149 (`provideCovers`), 168 to 210 (the member told); ui/settings src/one-member.ts:494 and 532 (what is read before, and the act), src/account.ts:164.
- what a copy lacks: slice/export src/lacks.ts, contract.ts (`LacksCode`); ui/settings src/copies.ts:382.

**No cover stands beside a handle in what a case credits or a letter's stamp says** (`0mywrp`, `e02e5x`)
- slice/case-evidence and slice/filings keep that a member chose to go by their cover, and when; which cover it was is asked of the roster at each read, as it was at that instant. What was kept is emptied as the program starts. In a copy put back without the covers such a credit is asked anew, and a letter says that its author's cover name isn't held here.
- Tradeoff, said on the page of copies: what was sent or published under a cover name goes along as it went out, so whoever compares it with who wrote it may still tell whose it is.

**To anybody but whoever approved a letter under their cover, its page says that they went by one and not which** (`0mywrp`): until now a teammate read handle and cover side by side there. The file to send, which prints the cover, is offered to the approver alone, who alone records the sending.

**An answer given to other projects over a contradiction keeps that its writer shared their cover name, and not which** (`0mywrp`, `pqp2ac`): until now the handle and the cover stood in the open in every copy, and a project's own members read both on one row. The other projects still read the cover; whoever takes part in the writer's project reads that one was shared. Two members who had one cover name when a copy was taken have it again once a part is opened.

**Your account, and every place where a member chooses to go by their cover name, a tie they declare or tell a project of too, says that a teammate who compares it with the record may tell whose it is** (`0mywrp`). That can't be closed.

**A review copy names a finding as moved only where it moved for all who read it** (`8vc2p7`, `aqdamk`): what only another project may see is told to nobody by it.

**Of a covered copy an owner is told where something covered can still be read, such as a last name by itself** (`grd3vj`); of one made before, that it isn't known (`8ghvb1`). Of a cleaned copy it is said, in a case and on a docket, that it may still hold what no page shows.

**An empty file ends at once as one of which no copy is made,** and one document's fault keeps no other waiting.

**The steps suggested for a project stand on its page, each to be accepted or declined** (`w4erjg`, `b386fv`), and ui/projects tells those of one name apart by ui/apart (`y247nv`).

Must act
- `app/plane`: register `membersLocked`, `COVER_GIVEN_ITEMS` and `membersRebuild` of kernel/members (done in this landing).
- `edge/words`: words for `give_cover`, `cover_held`, `cover_taken`, `cover_given` and six codes of `LacksCode` (done in this landing).
- `tool/team-copy`: six new `lacks.` lines (done).
- `ui/settings`: `MemberFacts.cover` and the roster's may be `null` for an administrator too: none is held here (done).
- `slice/case-evidence`, `slice/filings`: `CoverReader` takes an instant; keep that and never the cover (done in this landing).
- `slice/case-checks`: gives `DraftComposer.moved` (done).
- `ui/action`: `Approval.stamp.author.name` is `null` to all but the approver (done).
- `ui/case`: `CoveredCopy.stillShown` is shown to owners, `null` as not known (done).
- `slice/contradiction`: takes `cover`, which app/plane's `common` gives already; `ConflictResponse.cover` is `{ name }` or `null` (done).
- `ui/document`: draws that (done).
