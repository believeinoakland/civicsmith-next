# Blind findings, before the builder's page was read
The change is one page of paper, which the task keeps unread until now, so there is no code to fault. No V finding.
What the sources force, to try on the page:
1. kernel/provenance, src/cut.ts: an address cut back here before a part is opened is not in `givers` (no row yet). A part opened later would bring the longer address back as `name`. Same for `genuine_words` (paid.ts UPDATEs) and its CUT.
2. OwnerLocked.expungings must count each expunging AND cut of the four tables; a count of rows that can fall (GONE deleted, purge) isn't one.
3. A row whose document was expunged, purged or whose parent row isn't here: dropped, not `unread`, else the part stays closed for good.
4. givers, account_words are append-only with no UNIQUE on givers: the same rows again must change nothing.
5. source-parts "who is told what": every reader now counts as one who may see something; `partsAsked`, SOURCE_PARTS_ITEMS, COPY_NOT_ASKED; a member who sees one only through a later-limited document.
6. "seen by nobody who couldn't have seen it where it came from": document opened to the team in the new Civicsmith before the part is opened.
7. Words absent until opened are read by: GiverNotCarried, CaptureAccount.words null, DocumentSeen.note null, GenuineKept: each comment says reduced copy only. captureUnstated treats an absent giver as attested.
8. A part's length: "all that is held of sources, everything once" grows by the four tables.
9. Order of owners; root registration; slice/export lockedOwners.
10. Users of each changed class/wording: slice/export COPY_LACKS, edge/words.

# After reading the page and the account
A1 defect: provenance row carries came_at (whole address); expungings counts tombstones of givers alone; cutReceiptAddress replaces only receipts unless the giver is that address, so a cut address can stay in a completed copy's parts.
A2 defect: a closed note reads null "as where there was none", told at no document; Bob's option 1 says members see that such words exist; j3d8gp.
A3 defect: source-parts items CopyNotAsked, partsAsked, lockMyPart still say "of a source"; page says every other item stands.
A4 gap: single-bundle purge clears the three new tables without tombstones; not counted by expungings.
A5 gap: withholding "an in-hand locator with no notes as custody": redacted copies have custody "" and never had notes; must be custody null.
A6 gap: file cut here from an archive expunged before opening loses its giver for good, unsaid; Receipt/GiverNotCarried words promise it.
A7 gap: slice/export LacksCode comment not given; sources_unlocked defined of a source alone.
