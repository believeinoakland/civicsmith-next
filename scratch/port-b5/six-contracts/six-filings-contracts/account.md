# Account: six-filings-contracts

Done, on paper. Two papers, the drawing of a cut and the unit's page, committed on claude/six-filings-contracts, with origin/main merged in at d85e8a665 (the papers of slice/determinations and slice/case-signing are merged, and are read there). Not pushed, no pull request opened. Nothing under packages/ is changed by this unit; the canon was not folded; nothing raised in the viewer; no notice closed.
- /home/user/six-filings-contracts/docs/engineering/slices/splits/contracts/slice-filings.ts
- /home/user/six-filings-contracts/docs/engineering/slices/splits/contracts/slice-counsel-packets.ts
- /home/user/six-filings-contracts/docs/engineering/slices/splits/filings.md
- /home/user/six-filings-contracts/docs/engineering/slices/port/owed/six-filings-contracts.md

**Sizes** (formatted / bound): source 79,486 / 81,905; slice/filings 86,132 / 88,492, two checkers, the halves part at "a text's sentences"; slice/counsel-packets 32,467 / 33,791. As one package some 105,000 bound, an estimate from the two papers, so it is cut by the line the design names. slice/filings has 1.5 KB of room under 90,000.

**Checked:** both papers type-check with every paper on main in a scratch copy; the slots both fill (holds, removals, resting, own words) and the receivers of both kinds of work were filled in the same check; the new slot of slice/import has no paper to check against. Errors left are known and none is in the two papers: the imports that w14's page divides in slice/plans and slice/escalation, TeamCopyKind, three types that slice/success-records took, and edge/words, which must act at the first landing. No cycle. No name used elsewhere for something else; Written and ActRefused are each package's own. No second reader has read the papers.

**Items.** 128 on main: 48 the same, 72 changed, 4 renamed (readOutgoing, OutgoingShown, TextPrepareRefused, setTheoryAside), 4 gone (OwnHiddenReader, NotOwnHidden, registerOpened, PointingStands).
- New in slice/filings: filingsRebuild, WordsRemoved, FaceDisclosure, TextWithheld, textsResting, exhibitsFor, disclosuresFor, stampFor, briefingOf (the last four for slice/counsel-packets).
- New in slice/counsel-packets: its binding and rebuild, PACKET_MAX, PacketActId, CounselShown, PacketMoved, the theories' work and ops, expungeFromPackets, actionOfPacket, packetsExpungedUnderHold, packetsResting.
- Users: slice/plans (Filings; TextOfAction.sent with its own paper), edge/words. Each change with its reason stands under "Met" of the page.

**Notices** met on paper, closed by the code: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h, ny5y1n583. None raised since.

**Owed beneath before the code:** one slot in slice/import, registerPublisherWordsCopied (words on the page). The paper of slice/filings counts on it: without it a publisher's words expunged there stay in approved files.

**Technical decisions, each with its tradeoff**
- A withheld cite is one per sentence, against the design's one each: nobody learns how many. Tradeoff: a colleague drops all or none.
- text_withheld goes by OutgoingShown.withheld, which covers anything of the action that is hidden. Tradeoff: wider than the cites alone, so somebody may be refused for a thing the letter doesn't mention.
- Words a member wrote in a question or a determination fill no blank. Tradeoff: the member writes them in.
- An approved file is withheld whole from a colleague who may not see all it holds. Tradeoff: they can't check its stamp.
- What a file says of another team's finding leaves out this team's own reasons. Tradeoff: one more type beside Disclosure.
- TextSeen is of the version read. Tradeoff: after reading an old version the latest must be read before an act.
- A template keeps the purpose of what it was made from unless the member states another. Tradeoff: an offer to fix can be turned into an ordinary letter.
- One proposal holds one theory. Tradeoff: more calls from the assistant.
- A packet keeps no words of others and reads a template's briefing anew. Tradeoff: a version may read otherwise later, and says so (moved, gone).
- A question in a packet has a letter on each axis, not one. A chronology lane is cut at 500 items and says so; 500 is a choice, not measured.
- The new slot of slice/action is filled by startFilings itself, not by the root.

**For Bob** (decided meanwhile; whoever lands raises them, text on the page, no open question asks them): C1 on vfprv3; C8 on mnvwe4; when a blank fills itself, on 0c0fxw; the cut, on g137f4.

**For the next worker:** the scripts are in /tmp/claude-0/s/952222146101/scratchpad/six-contracts/six-filings-contracts: build_lower.py and build_upper.py (source to papers), run.sh (builds and sizes), names.mjs (what changed), tc.sh (types; it remakes its own copy), cyc.mjs. The papers in the repository are what they write, so change them there and copy. A removal of old copies in that folder (overlay/) was refused by the permission check and left alone; lib.py reads them for the titles of citations alone. The code lands in four pull requests (page, "Owes").
