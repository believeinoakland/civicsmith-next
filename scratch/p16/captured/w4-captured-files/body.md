`intake/captured-files` is the first piece of capture written anew from its contract, and the other four stand on it (harvest map §6 items 525, 528 to 530 and 593; wave 4 of `ORDER.md`).

## What it does

It keeps each captured file under its digest, whole or as its parts come. It says what a file is and holds it to its kind's limit. It keeps the one index of who names a file, by which one is kept, cleared or found again, and it gives every file taken in to be judged for safety.

Its consumers are `capture-read-back`, which reads back a file made of parts, and `capture-clear`, which removes what nothing names.

**Nobody starts it yet.** `main`'s `intake/capture` keeps the files itself, under a consumer with the same name, until the unit that brings the new code of `intake/capture`. The other changes are small:
- `app/plane`: one test names the package as not started yet.
- `edge/words`: the dependency, and where the package's types stand.
- What is owed is in `docs/engineering/slices/port/owed/w4-captured-files.md`.

## How it was checked

- Before `main` was merged in, `pnpm check` passed on the three packages (141 tasks). 24 cases of `intake/captured-files` run in workerd.
- A second worker checked the first version against the contract. All ten of its findings were real and are mended, eight of them with a new or extended case.
- `main` merged without a conflict. `pnpm check` then passed again on `app/plane` and `edge/words`, which both sides changed. `intake/captured-files` was not run again, since the merge changed nothing in it.
- The key lists are up to date, and `canon merged --dry-run` raises no contract notice.

## Contract changes, and who must act

The contract is the paper with its values bound, but for these. Nobody has to act today, since nobody uses the package.
- `KeptFiles.finish` also answers `file_absent`, where the file begun was dropped before or its whole was cleared since. Whoever writes `finishUpload` of `intake/gathering` answers it as `upload_unknown`.
- `KeptFiles.drop` returns a promise and wakes the alarm. The same unit awaits it after its commit.
- `KeptFiles.begin` returns the file begun and no refusal, since it asks the bucket nothing.
- The comment of `FilesUnavailable` says that it is also answered while the same bytes are being cleared.

## Technical decisions, for harvest map §6

**`intake/captured-files`: how bytes are put, made whole and removed** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A part is itself a file under its own digest, and the whole is made from the parts. `finish` makes at most 64 MiB a call, and `capture-read-back` reads at most 128 MiB a run. (2) Bytes are removed in one module, under a claim of 15 minutes. *Tradeoff:* after a stop in the middle of a removal, those bytes are `files_unavailable` for up to that long. (3) A trigger on each table of names sets a file to be cleared as its last name goes, so a purge needs to tell this package nothing. *Tradeoff:* three index lookups for each name removed. (4) What the bucket already holds is read against its digest before it is trusted, and replaced if wrong, the right bytes being held in two parts first. *Tradeoff:* a part sent again is read once, and a replaced file is stored twice for a while. (5) A purge spares the tables of files and parts, and what waits outside the record. *Reading:* they say what the bucket holds, and nothing of a person. (6) A ZIP whose directory hasn't come yet counts as an archive until it has. (7) Whoever puts a team's copy back puts the files in before the rebuild.

## Left open

- `app/plane` starts the package with the new code of `intake/capture`, and the test's exception goes then.
- A held file of a single byte can't be set aside in two parts. If the bucket itself holds a wrong byte under its digest, and fails just as that byte is replaced, nothing is held there until the right byte comes again. This breaks no promise of the contract: no right byte is ever removed, and the wrong one was no use to anybody.

No question for Bob.

## Known faults

None.

## Open notices it lands past

It closes none, and none bears on what this branch changes. Two are on a package it changes, `app/plane`: n2ajsad55 and npkpqvx27, on the two kinds of a team's copy (item 556), which is a job of its own. This branch changes only a list in one test there.

Two are on `kernel/store`, which the new package uses. nth26ce81 is the same job of item 556, and nothing in this package says who a source is. nr81awws3 is on deleting published editions, and this package holds no published file.

Those on `intake/capture` are met by the four pieces to come, and this branch leaves that package alone: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1.

The rest are on packages that `app/plane` and `edge/words` only use, whose code this branch doesn't touch:
- `slice/public-read`: njxj772mg nacj7yq2f
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `found/civil-time`: n5jmgdzwd
- `intake/acquisition`: nr3kac6vw
- `intake/sources`: n4hm1vaqs
- `kernel/provenance`: nt24c0r7d nc81j0dzq nzc2vycb5
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/contradiction`: n0febwv3y
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/export`: n3vnae3ns ng9whkjat nmdz5sztv ny1p0m2f8
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/import`: nwyam7e8z
- `slice/looks`: njkw330j4
- `slice/network`: nhznt452y
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2
- `slice/restore`: neqnpx95g nzk02016z
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0
- `substrate/entities`: nxztk9rnq
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h
- `substrate/obligations`: n1f8brdc2
- `substrate/organisations`: n210vpge2 nb4vpjd8x n6tqctckp n3vszsy56 nazrznpts nej92tr68 ngmkenz6e nm137bbve nr47v0j2q nt0mpfpkd nwdcwq305
- `substrate/time`: n43kgk34e
- `slice/case-facts`: njmxs004w
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `found/calc`: nyx6sqxfa
- `tool/case-checker`: nq2hqr0zk
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-judging`: ntq7z3j2m
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
