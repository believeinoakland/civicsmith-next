On the screens of money, a figure now shows how settled its source calls it, in that source's words, and its other states; a member can say whether two figures state one payment or two; and a contract's checks show what a sum waits for and let a member choose. It is the screens' part of harvest map §6 item 714 (Bob, 25 December 2026: one rule for all figures), after #778, which built it in `substrate/money`. It is the unit claude/fg-money-shown.

## What it does

- Recording a figure (Money trail, Find in this) asks how settled its source calls it, and nothing is chosen beforehand. Nothing chosen, or "I haven't looked", is held as nobody having looked; "Its source doesn't say" as undetermined; one of the four standings asks for the source's words, with the figure's own passage unless another is chosen.
- Money trail, the list and beneath a figure: the standing stands under the amount, or why it is undetermined. The sources of one payment stand together, the latest first, or it is said that the order can't be told. Beneath a figure stand every state, what may be the same payment, and who said what; "They state one payment" and "They state two payments" are offered there, and for up to 100 picked rows.
- A contract's page and "Committed against paid": what a check waits for, and the sources to choose among, none leading. A member counts one, the latest, or those of a standing; accepts a suggested period or asks for one; and sees what was chosen, what was left out and why, and what was counted. The choice can be taken back.
- Two figures compared: one payment (and which is the earlier, or why this isn't told), two, or nobody has said.
- `edge/words` has the sentences. What is owed: `docs/engineering/slices/port/owed/fg-money-shown.md`; where the screens go beyond their drawings: `ui-drawings.md`.

## How it was checked

- `pnpm check` passed for `ui/subjects`, `ui/find` and `edge/words` after the last change of their code. After #789 was merged in, it passed again for `ui/find` and `edge/words`, which both changed; the one conflict was in `ui-drawings.md`.
- Another worker read the unit blind against its contract and the canon. Its eleven findings are mended; the mends had no second blind reading.
- Seven new tests. One older expectation follows the new key of a choice; no assertion is weaker.
- Drawn in a browser from made-up answers: the contract's page at desktop and phone width; a choice made and two figures' panels at desktop width. Find in this was not looked at in a browser.

## Contract changes, and who must act

None. `canon merged --dry-run` says that the merge raises no contract notice.

## Technical decisions, for harvest map §6

**What a member sees and chooses of a figure's standing and states** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out item 714 in `ui/subjects` and `ui/find`. (1) A choice is kept in the screen alone, by contract and check, and dropped on leaving; the checks are asked again for each check with a choice. *Tradeoff:* one more read each, and a choice is made anew at the next visit. (2) Figures with other sources are read whole, since only that tells their order: up to 100 on a figure's own page and for a contract's checks, up to 10 for each figure of a list. *Tradeoff:* those reads; beyond them the line says that its source stands on its own page. (3) A fiscal year is asked for by its first and last day, since its name means another year for another body. *Tradeoff:* two dates to give. (4) A standing or a period is chosen on a contract's checks alone; no screen asks `summable`, as a trail's total is a calculation. (5) No date is printed beside a source: which of a document's dates count is `substrate/time`'s rule, and the order comes from there. (6) In the picture each source of one payment keeps a line of its own, and nothing is added up there. *Tradeoff:* one payment may be drawn as several lines.

## Left open

- A total of a trail's figures still takes no choice of standing or period: `substrate/analysis` (`claude/fg-analysis`).
- For the canon: the last sentence of `nj9e72` ("No screen yet offers ...") is untrue once this merges. The unit's page has the sentence to put in its place.

Known faults of what this branch adds: none. No question was raised for Bob.

## Notices

Closed by this pull request: `nspvm8hev`, `nemnw7nyv` (`ui/subjects`), which ask for these screens.

Met, read (most by their heading and cause alone) and landed past, as none bears on what this branch changes:
- `ui/find`: `n8069cb71`, `ny06faz37`: the registers' screens (item 713), the job of that family.
- Of packages that this branch doesn't change, and that only `edge/words` words or a package beneath uses; each asks a change of that package's own code or contract, and is its own job: `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `intake/acquisition`: `n49q578sx`; `intake/capture`: `ndjebgje8`; `intake/review`: `nqykt2xjb`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/determinations`: `np71q4whx`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export`: `n7gkjtvqd`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`; `slice/import`: `nwyam7e8z`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`, `nd8ap6bdj`; `slice/question-reading`: `nxmts7eb0`; `slice/network`: `nhznt452y`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `slice/review-copies`: `nzp6r9we3`; `substrate/analysis`: `n2wrjj1pq`, `nvabg0vgc`; `substrate/norms`: `n9b2p9a74`; `substrate/time`: `n4ekap81t`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
