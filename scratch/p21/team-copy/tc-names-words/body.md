In a team's copy put back, a signed account of a capture stood without its words, and what shows a document genuine stood as a kind alone, since the words may name whoever gave something. Now both leave in a complete copy, locked with the parts of the members who may see the document, and come back beside their account and their statement as a part is opened. It is the third of the four units of `docs/engineering/slices/port/owed/tc-names-contracts.md` (harvest map §6 items 556, 736, 737, 753 and 767).

## What it does

- `intake/review`: the table `account_words` is `leaves_locked`. `reviewLocked` answers its rows member by member and puts each back beside the account of the same document, number, member and instant, where that account is here and has no words.
- `intake/sources`: the table `genuine_words` is `leaves_locked` and joins `sourcesLocked`. An address cut here since comes back cut, the document is told of where who or how came back, and nothing comes back of a document that is gone. The statements removed with their documents are counted, so that parts read before are made anew.
- `app/plane`: registers `reviewLocked` after `captureLocked` and before `provenanceLocked`. Every owner of that order is now registered.

What was built otherwise than the page of the contracts is in `docs/engineering/slices/port/owed/tc-names-words.md`.

## How it was checked

`pnpm check` of the three packages passed on the branch, and another worker read it blind against the contract and found nothing to mend. Main was then merged in without a conflict; it had changed only `slice/operations`, beside documents, so nothing was run again.

New cases: an account's words come back with a part, with who sees them, a purge, an expunging, a second opening, an unreadable row, and a row of another account of the same number; the words that show a document genuine come back, those of a limited document only to who may see it, an address cut as here, the document told of, and nothing of one that is gone, before and after the consumer's run, with the count of what was removed.

## Contract changes, and who must act

- `intake/review` `reviewLocked`, new: `app/plane` registers it here. `REVIEW_PACKAGE`, `CaptureAccount`: comments alone. Nobody must act.
- `intake/sources` `SOURCES_PACKAGE`, `sourcesLocked`, `GenuineKept`, `GenuineStated` and the rule "a copy put back": comments alone. Nobody must act.

`canon merged --dry-run` says that the merge raises no contract notice.

## Technical decisions, for harvest map §6

**How an account's words, and those that show a document genuine, leave locked and come back** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). On items 753 and 767. (1) Where the words of a statement are here already and an address alone is cut back in either part, the shorter governs, as for every other text of sources. *Tradeoff:* one comparison more for each row. (2) A document is told of where who or how came back, and not for a reason alone, which goes to no package. *Tradeoff:* none that a case could notice. (3) A row whose account or statement isn't here, or whose document is gone, is passed over and counts as read, or the part would stay closed for good. *Tradeoff:* a damaged row that names the wrong document isn't counted as unread. (4) `sourcesLocked` has no `seesAny`. *Tradeoff:* a look at a queue also reads the words of the documents that the member sees. (5) A statement counts as removed from the moment its document is gone, and the number stays as the consumer's run removes it. *Tradeoff:* the removals that the run hasn't reached are read each time, and right after a copy is put back that is every removal ever made, until it has run.

## Left open

- `screen.source.genuine-words-stayed` and `screen.document.account-stayed-behind` still say what was true before; both sentences are claude/tc-names-copy's.
- The words by which a complete copy is asked for and described stay with claude/tc-program. No complete copy can be taken before it lands, so until then those sentences mislead nobody.

Known faults of this branch: none.

## Notices

Closed by this pull request: `n7n3ysmtm`, `ncryymspt` (`intake/review`); `nkrpg6nww`, `npc07zkge`, `nbdebx2wz` (`intake/sources`). Of `nbdebx2wz`, what item 769 (b) and (d) say of the marks of what was removed for good was built so already.

Met and landed past, none on what this branch changes:
- `intake/review`: `nxg0s1r7p` is on verdicts on a page's links that rested on an expunged document, which has a job of its own; here only an account's words change.
- Items 753, 767 and 769, each its own unit's: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq` (`slice/export`); `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw` (`slice/restore`).
- On packages that the three only use, about other matters:
  - questions: `nsebscrpg`, `n67v3w6ae`, `nwcd1neqz` (`slice/inquiry`)
  - file safety's weekly scan: `n3dq9nmbv` (`intake/file-safety`)
  - contradictions, and the rule on figures: `np4yqcjs2`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `nmvekp1jh` (`slice/contradiction`); `n2wrjj1pq` (`substrate/analysis`)
  - public registers: `ncayvgnvg` (`slice/following`); `nkd028mj3`, `ns51gq5c6` (`slice/registers`)
  - home addresses in what is published: `nh4r66rgp`, `nn0bvdwv0` (`slice/publication`); `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (`slice/case-facts`)

Questions raised for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
