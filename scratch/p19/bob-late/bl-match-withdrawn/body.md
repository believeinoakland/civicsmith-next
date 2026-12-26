Meets "A match withdrawn (754)" of `docs/engineering/slices/port/owed/bob-25-dec-late.md`: Bob's answer of 25 December 2026 (harvest map §6 item 754). What the unit met and owes is in `docs/engineering/slices/port/owed/bl-match-withdrawn.md`.

## What it does

- **`intake/review`**
  - `withdrawMatch`: a member who holds contribute withdraws a match of a document in hand with a posted copy, whoever recorded it, with a reason. From then on the match corroborates neither document and holds back no retiring, and it can be recorded again. How either document stands refuses nothing. New code: `not_matched`.
  - `matchesRecorded`: by pages, each recording of a match on either side of a document: who recorded it, when and in which words, and who withdrew it, when and why. One with a document the caller can't see is left out, and nothing says so.
  - Table `match_act`, append-only. The edge alone says whether a match stands; the table alone says who, when and why, which no read of the record told. It goes in both kinds of a team's copy. When the document in hand is expunged, its acts go and leave a tombstone. When the posted copy is expunged, they stay with the edge, told to nobody.
- **`ui/document`** lists the matches where one is recorded, with "Take back this match" beside each that counts, and beneath them those taken back. A document that can't be matched from there, such as the posted copy, has them under "What it was matched with", and nothing where there are none.
- **`edge/words`** has the words of the act, the refusal and the screen.

## How it was checked

- `pnpm check` passed for the three packages as built, and again for `intake/review` after its fix.
- Three cases in `said.cases.ts` for the act and the look, one more for what an expunging takes and leaves, and one in `document.test.ts`.
- A blind check's two findings are mended, the first with a test.
- The screen was looked at in Chrome at 1280 and 390 px wide, with made-up answers and not a real installation.
- main was merged in, with #739, #746, #747 and #749. Two import lists of `ui/document` conflicted, so every package was type-checked; `pnpm check` passed for `ui/document` and `edge/words`, which both sides had changed. `intake/review` was not run again, since main hadn't changed it.
- `canon package-keys --check --since origin/main` finds every key list in step.

## Contract changes and who must act

`canon merged --dry-run`, after main was merged in, says that the merge raises no contract notice. In `intake/review`:

- `withdrawMatch`, `NotMatched`, `MatchRecorded`, `matchesRecorded`: none. New; `ui/document` and `edge/words` are in step here.
- `corroborateCopy`, `corroborationOf`, `cutReviewed`, `forgetReviewed`, `REVIEW_PACKAGE`: none. Comments alone. `corroborateCopy` now says that a match that stands already stays as recorded and nothing is added, which the code always did.

## Technical decisions, as the text of a harvest map §6 item

> **A match taken back: whose the acts are, and what is told of them** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; it follows item 754; none of it Bob's words). (1) Who recorded and who withdrew a match, when and why, stand in an append-only table of `intake/review`, and belong to the document in hand, as the edge does. When that one is expunged they go, with a tombstone; when the posted copy is, they stay, told to nobody. *Tradeoff:* the posted copy's id and the member's reason then stay in the rows of the document in hand, as they do on the edge, and go along in a team's copy. (2) The look answers each recording and not each pair, so a match withdrawn and recorded again is two items. *Tradeoff:* a longer list, and no history lost. (3) It reads every act on the document, then leaves out what the caller can't see and cuts the page, as `repeatsOf` does. *Tradeoff:* more is read for a copy matched very often. (4) Where no match of the two stands, the refusal says only that, and its words send the member to the list. (5) How either document stands (held out of use, limited, set aside, retired) refuses no withdrawal: a reading of item 754, which names no such bar.

## What is left open

- No drawing shows a match or taking one back; `ui-drawings.md` says how it was laid out.
- No question for Bob: item 754 settles who may withdraw and what is kept.

## Known faults

None of this branch.

## Notices

Met here: `nertrs32t` and `nnkdsm40d`, on `intake/review`.

Open on the packages changed here, and not touched:

- `nxg0s1r7p`, `intake/review`: a flaw on main before this branch, raised by it. Expunging a document removes the verdicts on other pages' links that rest on it, and no tombstone says so. This branch changes nothing of verdicts, and mending it is a choice between two designs, which the notice gives.
- `n7n3ysmtm`, `ncryymspt`, `intake/review`: what a team's copy locks or leaves out, `claude/tc-names-words`' work.
- `nd2ht9d8p`, `nnak31929`, `nwyqa6qhe`, `ui/document`: the screen of two documents in tension, which this branch doesn't change.

Open on packages that these only use, none of which this branch changes, and none about a match with a posted copy:

- `intake/gathering`: `nrwahawp8`: expunging a request to capture, not a match.
- `kernel/provenance`: `nzc2vycb5`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `kernel/store`: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `intake/interpretation`: `n16etbncm`: a reason for declining a reading, not one for a match.
- `intake/source-parts`: `nwyrwq1dw`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `intake/sources`: `nkrpg6nww`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`: how two sources that differ are paired and settled.
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`: its own questions, versions and legs; `nafkzvvdn` is the same requirement as `nertrs32t`, on what it cites for a question.
- `intake/file-safety`: `n3dq9nmbv`: the weekly scan.
- `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`: how amounts are added and compared.
- `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`: home addresses and phone numbers in what is published.
- `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`: home addresses and phone numbers in what is published.
- `substrate/analysis`: `n2wrjj1pq`: how amounts are added.
- `slice/standing-acts`: `nmdg8vjsh`: limiting material to named projects.
- `slice/public-read`: `nkj0kn8ec`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `tool/case-checker`: `nht6agymd`: home addresses and phone numbers in what is published.
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`: its own package's acts, none of which reads or makes a match.
- `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`: home addresses and phone numbers in what is published.
- `slice/determinations`: `np71q4whx`: its own package's acts, none of which reads or makes a match.
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`: its own package's acts, none of which reads or makes a match.
- `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `nk66nvtqq`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`: its own package's acts, none of which reads or makes a match.
- `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`: its own package's acts, none of which reads or makes a match.
- `slice/import`: `nwyam7e8z`: its own package's acts, none of which reads or makes a match.
- `slice/network`: `nhznt452y`: its own package's acts, none of which reads or makes a match.
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`: its own package's acts, none of which reads or makes a match.
- `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`, `nbvwbmnzw`: what a team's copy locks or leaves out, or who opens it, which is not changed here.
- `slice/review-copies`: `nzp6r9we3`: home addresses and phone numbers in what is published.
- `substrate/people`: `nqw6n8g1n`: the link from a source to a person.
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`: the advocacy check, and who opened a project.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emo7ZpmN9Vde1ZVC14
