`substrate/people` has its own code: identity claims, person facts, a person as of a date, and the link from a source to a person, moved up out of `substrate/organisations`. It has seven tables and two of documents, one migration each, a handle, a dimension and an export declaration of its own. It is the second of the two pieces taken out of that package (harvest map §6 items 525, 528, 529 and 532).

- New: `removedOfPerson`, `peopleExpungedUnderHold`, `claimKinds`, `peopleResting`, `peopleOutside`, and `expungeOfPerson` for a claim, a fact or a source link.
- `substrate/organisations` gains `lineSeenBy`, which answers for a line since expunged too, and loses all that moved, with its cases.
- `app/plane`, `edge/words`, `tools/world`, `slice/export`, `slice/restore`, `ui/subjects` and `ui/find` are brought into step. In `ui/subjects` a line and a fact are now removed by two owners' acts.

Mended on the way, each a fault that the code had before or that a check of this branch found:

- Expunging a line no longer opens an identity claim to people it was hidden from (`n6tqctckp`).
- A claim that names a line its maker may not see stands as one that names no line, so nobody learns that the line is held; a declared tie too.
- A claim already hidden outside by one of its lines no longer refuses a limit on a document.
- A source link's tombstone named the source and the person. It is now expunged by an id of its own.
- A third link of one source and person was refused by the store.
- What rested on a purged document would have been told to everybody in a copy put back.
- A cluster, and posts, stopped at 500 without saying so. Both are read whole.
- A refusal of this package tells its caller which argument it is about, and what the basis earns (`na6q3z6ry`).

## How it was checked

- `pnpm check` passed on people, organisations, analysis, obligations, app/plane, edge/words, slice/export, slice/restore, ui/subjects, ui/find and tools/world.
- After main was merged in, it passed again on people, edge/words and app/plane as they now stand, and on slice/export, slice/restore and ui/subjects, which both sides had changed, after the first of three merges. The whole repository type-checked after the second. `ci` runs the rest.
- An independent check found three faults in the branch; each is mended, and the two in the code have a case each. Those cases were not run against the old code.

## Contract changes, and who must act

As "Must act" in `docs/engineering/slices/port/owed/w4-people.md`: nobody must act on any of them. `canon merged --dry-run` raises no notice.

- `substrate/people`: from a package that passed items on to one that owns them. Against its paper: `PEOPLE_EXPORT_CLASSES` has `contact_removed`, never exported; the package has an id kind for its own rows; and in a copy put back, `peopleExpungedUnderHold` answers `unknown` for what was removed before.
- `substrate/organisations`: people's items are gone; `lineSeenBy`, `RemovedForGood`, `UnderHoldPosition` and `ExpungedDespiteHold` are new.

## Technical decisions, for harvest map §6

**What is held of a person beside their lines is a package of its own** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) What a claim rests on is fixed as it is made, by the lines its maker saw then. *Tradeoff:* a line opened to them later adds nothing to an earlier claim. (2) What something removed was seen by is kept beside its tombstone, its documents in a table that a purge clears; one with fewer than were counted is told to nobody. *Tradeoff:* a purge hides the removal from those who could see it too. (3) A source link has an id of its own, so that its tombstone names neither end. (4) What was removed of a person is listed by the instant of its tombstone. *Tradeoff:* all of it is read for each page. (5) The feed of what was removed under a hold reads once more for each act it tells, since the store gives a page's last position alone. (6) A person fact's validity is judged for dates alone here; the code on events stayed with the lines. (7) A source link stays `never` exported until the parts of a complete copy are built. *Tradeoff:* the class `leaves_locked` is there and not used, but no complete copy can be made yet, so nothing is lost. (8) *Reading:* a refusal names the argument it is about as `field`, and the grade a basis earns as `earns`.

## Left open

- `ui/subjects` says on a person's page that it can't show what was removed; `removedOfPerson` is there for it, and the lines' half comes with the family's last unit.
- `slice/action`, once it has code, is given `peopleExpungedUnderHold`.
- No question for Bob.

## Notices

- **To be closed with this pull request:** `n6tqctckp` and `na6q3z6ry`, mended here; `nqqnswfyb`, since the package now holds what the entry says; `nwdcwq305`, which asks nothing of the code: its new exception is for the lists of what an agenda, minutes or a staff report names, and a line's title and a person's fact still take in no street address or phone number.
- **Lands past, on the packages it changes:**
  - `substrate/people`: `n2jwbxa3a` gives the source link's tables the class `leaves_locked` and an owner's answer. It comes with the job that builds `intake/source-parts`, which is what reads that answer.
  - `substrate/organisations`: `n210vpge2` (people's half is met here), `n3vszsy56` and `nv3n4x2k5` are the family's last unit's.
  - `substrate/analysis`: `nsj5sx3s1` `ndr821k2t` `n6a7ev269` `ncn421v2n` `n72b7t8zg` `n89fb96g0` `n2hf46z8a` `n4c8442yx` `n4thhqkw1` `n878x9cmc` `na2d546sp` `nae0sbdz2` `nbw03h7vp` `nc2h3gek9` `ngw1nyckt` `nhtdx5v3p` `nj5eecwcy` `nknvvhfdr` `nqrjeq8pt` `nr6mpg5ft` `nzw153r66` `n1wwcd62w`, and `substrate/obligations`: `nsara9n7a`. The branch changes only the worlds of their tests.
  - `slice/export`: `n3f7kadte` `nabnj6w2t` `nap4j8g1v` `ng9whkjat` `njswq6e80` `nmdz5sztv` `ntq0d6rf9` `nxv0wrp77` `ns9wy9tqn` `nbh0zp46d`, and `slice/restore`: `n049b2t3n` `neqnpx95g` `nrm72yf4t` `nzk02016z` `n6c5b8h02` `n23gykytp` `n4spg3m3e`. The branch changes only their tests' worlds, and a dependency that those need.
  - `ui/find`: `n6s06fgp4` `nexvyh6m7`, on registers, and `ui/subjects`: `n6g23efsd` `netzz0wfn`, on spot-checks and on what is followed. The branch opens neither.
- **Lands past the rest,** flaws and changed requirements of packages that it only uses, whose code it doesn't open:
- `slice/public-read`: njxj772mg nacj7yq2f
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `intake/acquisition`: nr3kac6vw nnht6tt7j n0zwtcdgs n1n934d00 n3cx6qkb4 n3rkpvz5n n7zyr13hm na52qc09t njvvn30w9 nnhw9c918 nt0sv4cvt nt7g2rpeq nz97qgqbb nzg5cefm2
- `intake/sources`: n4hm1vaqs
- `kernel/provenance`: nc81j0dzq nzc2vycb5
- `slice/case-drafts`: ny036h6wr nhaf189te
- `slice/content`: nc9mbjwqb nnvqx8dy3 n1jxr3j7h n6hvpf8t4 nd6nyqjsr
- `slice/contradiction`: n0febwv3y np4yqcjs2
- `slice/docket`: nc2c5ew9c nw64wzkr0 ng4vytzhb ne7b6y98g nmkxs8sep nc11kfe82 nk6kedcxf n6qvcnjc7
- `slice/following`: n115fsra4 n78qx3m7p nakhwgshs nvxazjeqv npsqh258p
- `slice/import`: nwyam7e8z
- `slice/looks`: njkw330j4
- `slice/network`: nhznt452y
- `slice/operations`: n5ae0wmy8 npecr7ev7 nka9vbk56 nhdkf31v4 naj2pg6qt
- `slice/publication`: nsge677kq n66wnxbqy n8a83rg7f n2vk7fsz0 n4v0831jb njm2e91yz n7h0qgxn4
- `slice/registers`: n5xgxk5p4 neef2n7at new10q472 nrn5g6s3d n2363re3q nz270fskv n1h7danhm nxtynbw0y nnzb0y2g2 ndq3mkvfv
- `substrate/entities`: nxztk9rnq
- `substrate/interest-checks`: n2hg4t53r
- `substrate/judgments`: ne9r878gq
- `substrate/money`: nppthsxwd
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h njvk2213z
- `substrate/ties`: nbkrbrtgg
- `substrate/time`: n43kgk34e
- `slice/case-facts`: njmxs004w
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `found/calc`: nyx6sqxfa
- `tool/case-checker`: nq2hqr0zk
- `found/reading`: nc94tqyb9 n98w20rpg
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-judging`: ntq7z3j2m
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
