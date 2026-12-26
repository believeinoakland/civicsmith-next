Where a list finds a document whose figures the team also holds in a later or more final state, the list now says so, puts the later one first, and shows why the lesser one was brought in or that nobody has said. What a sweep passed over is listed, and a member can bring it in all the same. It is the last stage of harvest map §6 item 715 (Bob, 25 December 2026, "agreed"; `q81vzvvec`), as the canon's `b7098j`, `9pvqmf` and `dk2vmd` have it; the stages before it were #739, #765 and #783. It is the unit claude/rs-shown.

## What it does

- `slice/find`: `DocumentTold.data` and `Listed.data` (`DataTold`) tell how settled a document says its figures are, why it was brought in, and the later states that the call may see. Both are read for each answer and kept in no index. Documents of one page that hold the same data stand together, the later first: in the lane of documents, and in the list of everything held where no order is asked.
- `ui/find`: the standing, the later state with the way to it, and the reason or its lack, on documents, passages, marked passages, Find in this and the list of everything held. What nobody has said, what can't be told and what wasn't looked for are each said as that.
- `ui/intake`: "Show what it passed over" on a sweep's run, and "Bring it in all the same" with a reason that may be left out; the form says first that whoever reads the document reads the reason. Held captures show the later state and the reason. Of a better document that the member may not see, or that was removed, nothing is told, nor that there is one.
- `edge/words`: the sentences for these, in `screens.ts`.
- `ui-drawings.md` says where the screens go beyond their drawings. What others owe: `docs/engineering/slices/port/owed/rs-shown.md`.

## How it was checked

- `pnpm check` passed for `slice/find`, `ui/find`, `ui/intake` and `edge/words` after the last change of their code. `slice/standing`, `ui/subjects`, `ui/document`, `ui/settings` and `app/plane` type-check.
- Another worker read the unit blind against its contract and the canon. Its six findings are mended; the mends were read once more by the worker that opened this pull request, and had no second blind reading.
- A probe in workerd searched pages of 10, 20 and 40 documents that hold the same data: 23,250, 84,735 and 93,519 SQL statements, the 40 in 3.1 seconds (before the bound: 169,095 and 5.9 seconds).
- No test covers the bound of 400 holders; only that probe showed it. Not looked at in a browser: what was changed after the blind reading, what a bring-in came to, and Find in this.
- The branch holds all of main (1c201fa9a). The key lists are what the canon says.

## Contract changes, and who must act

`canon merged --dry-run` says that the merge raises no contract notice.

- `slice/find` `DataTold`: nobody; new.
- `slice/find` `DocumentTold`, `Listed`: nobody; `ui/find` shows what is new here, and `ui/subjects` takes `name` and `address` of `DocumentTold` alone.
- `slice/find` `browse`, `OrderTold`: nobody; comments, and the order within a page, which no user counts on.

## Technical decisions, for harvest map §6

**A lesser document stands behind the later one on its page, and says why it is here** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). It carries out item 715 in `slice/find`, `ui/find` and `ui/intake`. (1) One answer goes through at most 400 other holders of the same data, and each document after that says that a later state wasn't looked for. *Tradeoff:* on a page of 40 documents that all hold the same data, 10 are told; without it one search held up the whole store for some 6 seconds. (2) Only the lane of documents and the list of everything held are put together, and only within a page; passages, records and Find in this show the link alone. (3) Where the member orders by a field, two states are linked and not moved (`t144kd`), so the later may stand further down. (4) Documents linked by any shared data form one group at the place of the first, so a third may move up with them. (5) A document whose figures nobody has read says so (`8ghvb1`): a line more on most rows. (6) A reason given is shown to whoever reads the document; that none was given, only beside a later state that the member may see. (7) Bringing in what a sweep passed over asks what Add asks, its defaults in sight, and not the sweep's own archive setting: a longer form.

## Left open

- `intake/review` asks for later states one document at a time (`nqykt2xjb`, a flaw of main, raised by this unit). Once it is mended the bound of 400 can go. `whyBroughtIn` has no such bound, and Held captures now asks it for a page of up to 25 documents: by the figures above a page that all holds the same data would take some seconds. No error was seen.
- Add has no field for a reason: nothing can be told of a file or an address that nobody has read, so the reason is given on the document's page once it is read. `captureAddress` and the acts for a file take one, should it be wanted.

Known faults of what this branch adds: none. No question was raised for Bob.

## Notices

Closed by this pull request: `n4raxqx45` (`ui/intake`): the list of what a run passed over shows the document held.

Met, read and landed past, as none bears on what this branch changes:
- `ui/find`: `n8069cb71`, `ny06faz37`: the registers' screens, the job of that family.
- `intake/review`: `nqykt2xjb`: said above; it asks a change of that package's contract, and of `intake/interpretation` and `app/plane` with it.
- Of packages that this branch doesn't change, and that only `edge/words` or a package beneath uses; each asks a change of that package's own code or contract, and is its own job: `intake/acquisition`: `n49q578sx`; `intake/capture`: `ndjebgje8`; `substrate/time`: `n4ekap81t`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`, `nd8ap6bdj`; `slice/question-reading`: `nxmts7eb0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`; `substrate/norms`: `n9b2p9a74`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `substrate/analysis`: `n2wrjj1pq`, `nvabg0vgc`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/determinations`: `np71q4whx`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/export`: `n7gkjtvqd`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/import`: `nwyam7e8z`; `slice/network`: `nhznt452y`; `slice/review-copies`: `nzp6r9we3`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
