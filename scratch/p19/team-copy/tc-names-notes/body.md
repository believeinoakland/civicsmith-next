A stranger's note, sent with a file through the doorbell, may name somebody. Until now no copy of a team's record carried it, and once a copy was put back nothing said there had been one. Now it leaves in a complete copy, locked with the parts of the members who may read it, and every document says that a note was sent where its words aren't here. It is the second of the four units of `docs/engineering/slices/port/owed/tc-names-contracts.md` (harvest map §6 items 556, 736, 737, 753 and 767).

## What it does

- `intake/capture`: the table `note` is `leaves_locked`, and `captureLocked` answers its rows member by member and puts them back beside their arrivals. A new table, `noted`, holds which arrivals had a note and travels in every copy; its first migration fills it from `note`. `documentsSeen` and `observationsOf` answer `NoteNotHere` where a note was sent and its words aren't here.
- `intake/withholding`: opening a limited document to the team names a stated giver, custody notes and a note also where they aren't here, since a part opened later would show them to everybody.
- `intake/review`: `HeldDocument` passes `NoteNotHere` on.
- `ui/document`, `ui/intake`: the head of a document, a second sighting and Held captures say that a note was sent and isn't here.
- `edge/words`: that sentence.
- `app/plane`: registers `captureLocked` after `peopleLocked` and before `provenanceLocked`.

What was built otherwise than the page of the contracts is in `docs/engineering/slices/port/owed/tc-names-notes.md`.

## How it was checked

`pnpm check` of all seven packages passed on the branch, and of `intake/capture` again after the mends of a review by another worker: a slow reading of notes, which passed over the whole table for each document and now goes by an index, and a comment's wrapping. Every package that uses `intake/capture` or `intake/review` type-checked. After main was merged in, without a conflict, the four packages both sides changed passed again: `intake/review`, `ui/document`, `edge/words` and `app/plane`.

New cases: a copy put back, before and after a part is opened, with what was removed here staying away; the migration on the tables as they were; and what opening a document tells in a copy put back.

Not covered by a case: the new sentence on the three screens. The compiler makes them handle such a note, and no case reads what they show.

## Contract changes, and who must act

- `intake/capture` `NoteNotHere`, `captureLocked`, new; `DocumentSeen.note` and `ObservationNoted.note` take `NoteNotHere`; `CAPTURE_PACKAGE`, its comment. Nobody must act: `ui/document`, `intake/review` and `intake/withholding` use the note and are in step here; no other package does.
- `intake/review` `HeldDocument.note` takes `NoteNotHere`. Nobody: `ui/document` and `ui/intake` are in step here.
- `intake/withholding` `OpeningTells`, its comment. Nobody: the codes are the same, told in one case more.

`canon merged --dry-run` says that the merge raises no notice.

## Technical decisions, for harvest map §6

**How a stranger's note leaves locked, and what a document says without it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). On items 753 and 767. (1) A member's part leaves out the note of an arrival whose receipt is kept from them, though they see the document, as every reading does. *Tradeoff:* the arrivals of each document with a note are read. (2) Putting a note back also writes that it was sent, where that isn't here yet, since a copy's tables are read one after the other. *Tradeoff:* one statement more for each note. (3) Of several notes with one document the first arrival's governs, also where its words aren't here and a later one's are. *Tradeoff:* the head of the document then says that the first isn't here, while the later one shows among the sightings. (4) `expungings` grows by one for each expunged document that had notes, not for each note, and by each purge; it only tells that parts are to be made anew. (5) `noted` has an index by document, and every reading of a document's notes goes through it. *Tradeoff:* one index more to keep. (6) Held captures and the head of a document say the same sentence as a second sighting does, which the contracts' page didn't name; turning such a note into none there would hide that one was sent.

## Left open

- An account's words and what shows a document genuine, with `reviewLocked` registered after `captureLocked`, are claude/tc-names-words'.
- The words by which a complete copy is asked for and described stay with claude/tc-program. No complete copy can be taken before it lands.

Known faults: none.

## Notices

Closed by this pull request: `n34k21hed` and `nf069ez2x` (`intake/capture`); `n047jhjtw` (`intake/withholding`).

Met and landed past, none on what this branch changes:
- Packages this branch changes:
  - `intake/capture`: `nrnjhygqn` asks a reason for a document less final than one held, a new requirement on bringing one in; `nfbztdag1` is on the clock that many packages' cases keep.
  - `intake/review`: `n7n3ysmtm`, `ncryymspt`, item 753 for an account's words, are claude/tc-names-words'; `nxg0s1r7p` is on the verdicts of a page that rested on an expunged document. Here only the type of a note changes.
  - `ui/document`: `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe` are on how contradictions are settled.
- Items 753, 767 and 769, each its own unit's: `nkrpg6nww` (`intake/sources`); `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq` (`slice/export`); `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw` (`slice/restore`).
- On packages that `app/plane`, `edge/words` and the screens only use. They are about questions, contradictions, registers, follows, amounts, filings, dockets, home addresses, holds, file safety and an administrator's powers; none is about a stranger's note:
  - `intake/gathering`: `nrwahawp8`
  - `intake/interpretation`: `n16etbncm`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`
  - `intake/file-safety`: `n3dq9nmbv`
  - `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`
  - `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`
  - `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`
  - `substrate/analysis`: `n2wrjj1pq`
  - `slice/standing-acts`: `nmdg8vjsh`
  - `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`
  - `slice/public-read`: `nkj0kn8ec`
  - `tool/case-checker`: `nht6agymd`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`
  - `slice/determinations`: `np71q4whx`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`
  - `slice/import`: `nwyam7e8z`
  - `slice/network`: `nhznt452y`
  - `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`
  - `slice/review-copies`: `nzp6r9we3`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

Questions raised for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
