Wave 4 of the splits (harvest map §6 items 525, 528, 529 and 530): the users of `intake/capture` take the handles of its pieces before its new code lands. What is owed is in `docs/engineering/slices/port/owed/w4-capture-users-watch.md`.

## What it does

- `slice/operations` and `slice/following` take `gathering`, `reviewing` and `withholding` beside `capturing`, and give each call the handle of the package that will answer it. Their tests' worlds start by `startCaptureFamily`; `app/plane` gives the handles to both. The worlds of `slice/import` and `slice/registers`, which start them, give `capturing` for all four until their own units.
- `capture_stopped`, a new code of `intake/capture`, counts with `browser_stopped` as a stop of our own: no failure of the source, no end of a run of failures, no end of a turn. A sweep's listing page that our own browser or copy stopped at is no longer said to be out of reach, and a follow that isn't being read for that reason says `stopped_here`. `edge/words` has the words.
- The archive worker is bound: `ARCHIVE_WORKER` in `Installed`, `archives` among the fleet's clients, a line in the report, the binding in `dist/bundler`.
- `intake/capture` has `armCapture`, which sets the alarm for what a committed cut left to do. `intake/sources` calls it once the transaction that cut a paid address has committed.

## How it was checked

- Before main was merged in, `pnpm check` of the ten packages changed: 186 tasks, none failed.
- After it, a type check of everything: 158 tasks, none failed. Then `pnpm check` of the packages that both sides changed (`slice/following`, `app/plane`, `edge/words`, `slice/import`, `slice/registers`). In its first run six test tasks failed, while other work had this machine's memory at its limit: each with "Durable Object storage operation exceeded timeout which caused object to be reset", and in two of them a later case then never ended and was stopped by hand. Those six were run again on the same code with memory free, and all passed.
- The last merge of main (554) had no conflict and met this branch in `edge/words` alone.
- The key lists are what the canon says (`canon package-keys --check --since origin/main`).

## Contract changes, and who must act

`canon merged --dry-run`: the merge would raise no contract notice. Nobody must act on any of them:

- `intake/capture` `CaptureStopped`, `NotCaptured`: nothing answers the new code yet, and whoever tells the codes apart takes it. `armCapture`: new, called by `intake/sources`.
- `intake/gathering`: passes `CaptureStopped` on.
- `slice/operations` `OperationsStart`, `startOperations`; `slice/following` `FollowingStart`, `startFollowing`: the composition root and every world that starts them are in step.
- `slice/operations` `CannotTell`, `SweepCondition`; `slice/following` `FollowUnreadCode`, `FOLLOW_UNREAD`, `Follow`: the words are there, and fit.
- `slice/operations` `actsResting`, `watchedReader`; `slice/following` `followsResting`, `watchedReader`, `giveReading`: comments alone.
- `app/plane` `Installed`: `dist/bundler` binds the new name.

## Technical decisions, as the text of a §6 item

**`slice/operations` and `slice/following` take the handles of capture's pieces, and a stop of our own is no failure of the source** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For items 525, 528, 529 and 530. (1) Both take `gathering`, `reviewing` and `withholding` beside `capturing`, a field for each. *Tradeoff:* until the landing the four are one type, and only reading tells a call made with the wrong one. (2) `capture_stopped` has its place wherever `browser_stopped` is told apart, before anything answers it. `slice/operations` names the two once, since three files ask; `slice/following` asks in one place and spells both out. *Tradeoff:* a third such code is added in both packages. (3) The worlds of `slice/import` and `slice/registers` give `capturing` for all four handles. *Tradeoff:* two worlds are touched twice, and this change stays within its own unit. (4) The archive worker is bound and reported on, and `largeArchives` isn't given yet: `startGathering` takes it only at the landing. (5) The cases of a rebuild go on calling `captureRebuild`, which stays capture's own. (6) Of pull request 400's words only those true of `main` came over; its new wordings of `not_posted`, `words_malformed` and `page_unreadable` wait for the landing (a reading of what `main` refuses).

## Left open

- No case shows `capture_stopped` answered, since nothing answers it. The cases with `browser_stopped` show what a follow and a sweep's listing page then say; the page lists what the landing's case must show.
- The call of `armCapture` in `intake/sources` rests on reading: it stands after the commit and before the answer, but no test fails without it, because sources' own consumer wants a wake at the same instant. The case in `intake/capture` shows that a committed cut alone leaves the alarm unset and that `armCapture` sets it.
- What the landing owes by name is on the page.

Known faults: none. Questions raised for Bob: none.

## Open notices that it lands past (item 533)

Each was read on the packages that the branch changes. None is closed by it.

- A team's copy of two kinds, item 556, a job of wave 5; the branch touches no table that travels: n3np5ve7y nb9q994hh npf3wx2xw nbaka9n47 nwjcac1yq nsrappgfp n4hm1vaqs nrpr2h3xh nttfhpd3y
- How near an archive's copy must be and how a link's version is known, item 558 (b); not touched: n59vp8q4c n37hemscx n881bme8q n5vv9hhyn nv2rxb2e6
- A document destroyed alone, item 606; not touched: nwyam7e8z nz2svs4qt
- `intake/capture` and `intake/gathering`, met by their new code, which this branch only prepares for: nee07ts06 n9n5sk9q0 njh20b4hs n08atcwr5 n16sk35x1 n25pk42h3 nbdg78tnw newcerc1j nn8bgz41h ntrkq2gwa nvqj8gnc4 nvrs040ge n262pyq6z
- `intake/sources`, item 618, wave 5; only the call of `armCapture` changes there: n26n7j3pj n3zybwmx0 nr7txvtgv
- Streets in the lists of what agendas name, item 596; not touched: nxgkhyfaz nfzqbqfc9 nnzb0y2g2
- `slice/following`, which wave 8 writes anew: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/registers`, of which only the tests' world changes: n5xgxk5p4 neef2n7at new10q472 ndq3mkvfv nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y
- On packages that the branch only uses and doesn't change; none bears on a handle, a stop of our own or the archive worker:
  - `kernel/ops` nhn74j751
  - `slice/public-read` njxj772mg nacj7yq2f
  - `tool/team-copy` n5qwgj44g
  - `kernel/record` n5s9x9kwx nnvby85ke ngswt7a4y
  - `slice/inquiry` nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
  - `found/jurisdictions` nkm9b30wj
  - `intake/acquisition` nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n3rkpvz5n n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
  - `kernel/provenance` nc81j0dzq nzc2vycb5 nw5anc8mn
  - `slice/case-drafts` ny036h6wr nhaf189te
  - `slice/content` nc9mbjwqb nnvqx8dy3
  - `slice/contradiction` n0febwv3y
  - `slice/docket` nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
  - `slice/export` n3f7kadte ng9whkjat nmdz5sztv
  - `slice/looks` njkw330j4
  - `slice/network` nhznt452y
  - `slice/publication` nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
  - `slice/restore` neqnpx95g nzk02016z
  - `substrate/analysis` ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 na2d546sp nknvvhfdr nzw153r66 n1wwcd62w
  - `substrate/entities` nxztk9rnq
  - `substrate/judgments` ne9r878gq
  - `substrate/money` nppthsxwd
  - `substrate/norms` nq7rqpe67 nh928y9xq nz7s7ft7h njvk2213z
  - `substrate/obligations` nsara9n7a
  - `substrate/organisations` n210vpge2 n6tqctckp n3vszsy56 nwdcwq305 nv3n4x2k5
  - `substrate/ties` nbkrbrtgg
  - `substrate/time` n43kgk34e
  - `slice/case-facts` njmxs004w
  - `slice/case-document` nacsc5zn1 npm2gc6pc
  - `found/calc` nyx6sqxfa
  - `kernel/record-declared` n2jkf3f68
  - `tool/case-checker` nq2hqr0zk
  - `slice/case-judging` ntq7z3j2m
  - `found/reading` nc94tqyb9 n98w20rpg
  - `slice/action` nrc1mh7ag nneeqyyyj
  - `slice/filings` nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h
  - `found/readers-civic` nkbysawzf

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
