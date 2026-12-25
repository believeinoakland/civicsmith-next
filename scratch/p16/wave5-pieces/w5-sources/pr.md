One unit of wave 5 of the splits (harvest map §6 items 525, 528, 529, 532, 556 and 606; `docs/engineering/slices/splits/ORDER.md`). `intake/sources` is cut into `intake/inbox` and `intake/sources` by their contracts on paper, with the changes of the held pull request 406 brought in. What is owed stands in `docs/engineering/slices/port/owed/w5-sources.md`.

## What it does

- **`intake/inbox`** (70,375 bytes) holds what people who aren't members send: the doorbell, each item with its file, words and contact, the secret by which a sender returns, what members did with an item, and its removal.
- **`intake/sources`** (89,995 bytes) holds who a source is and what may be told of them: consent and its withdrawal, who gave each arrival of a document, what shows it genuine, and which results a paid service gave.
- **An arrival has a name, and a withdrawal goes by it** (406).
- **Both say what of theirs leaves locked in a complete copy, member by member** (`inboxLocked`, `sourcesLocked`), and put it back without returning what was expunged. No complete copy can be made yet; `intake/source-parts` will use them.
- **A consent that an earlier withdrawal may reach is in doubt** until a member settles it (`settleConsent`).
- Flaws mended on the way: a detail that only a closed part holds can be expunged; a paid result's address is that of its capturer's own arrival; a document whose bytes a person gave in a limited one is no public proof; an address is recognized in every spelling that `kernel/provenance` names.
- `app/plane`, `edge/words`, `ui/intake` and `tools/world-sources` are brought into step. In `intake/capture`, `intake/withholding`, `intake/file-safety`, `slice/docket`, `slice/case-drafts` and `tools/world-capture` only comments change, which name the inbox's own package.

## How it was checked

- `pnpm check` passed on `intake/inbox`, `intake/sources`, `edge/words` and `app/plane`, and the whole was type-checked. Three checkers who wrote none of it then read it: all they found is mended, with tests.
- `main` was merged in with 678, without a conflict, and `app/plane`, `edge/words` and `ui/intake`, which both sides changed, passed `pnpm check` again. The key lists agree with the canon. A trial merge with 676, which changes some of the same files, had no conflict: whichever merges second merges the other in.
- Not tested: opening the parts of a real complete copy, since nothing makes one yet; the tests hand the rows from one Civicsmith to another.

## Contract changes, and who must act

None must act. The merge raises no contract notice; the page says so of each item under "Must act". What the screens and a case are to say of the new answers is owed in the page, and is needed only before a complete copy can be made.

## Technical decisions, for harvest map §6

> **The inbox and the sources are two packages in code, and no part of an older copy brings back what was expunged** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). By the contracts of item 618. (1) Each keeps since when a Civicsmith has held the record (`begun`), and digests of the ids of what was expunged (`gone`), which every part holds. *Tradeoff:* a member who opens a part can count them; asked of Bob (`qk9pwfqd5`). (2) *Reading:* of two parts, the one made later says what a consent opens, whichever is opened first. *Tradeoff:* tables of consents and questions are mutable. (3) A consent from the copy between is in doubt unless a part shows that the withdrawal was known there. *Tradeoff:* a member may be asked once too often. (4) What names an item that no part put back holds is left out whole. *Tradeoff:* fewer see that entry. (5) A removal's reason is in the parts of those who are told it alone. *Tradeoff:* it is lost if none of them opens theirs. (6) One rule of `kernel/provenance` says what is one address, and one cut back. *Tradeoff:* the inbox depends on that package. (7) A putting back tells of what it changed in its own commit. (8) `edge/words` has a vocabulary `inbox`; nothing installed knew the old codes.

## Left open

- `intake/sources` stands 5 bytes under the line where it is cut again; the givers are that cut.
- `genuine_words` leaves in no copy until `qs50tj6m6` is answered; that a document was shown genuine, by whom and when, does leave.
- Two limits that the contracts state. An item of another package's kind that was cleared (not expunged), and that its member no longer sees, can come back with an older part of theirs; it is then cleared again on its schedule. An address cut in an earlier copy stands whole until the part that says so is opened.
- `intake/source-parts` (`claude/w5-source-parts`), which registers the two and opens the parts; and `withdrawnOf` in `slice/docket`, in wave 10.
- Question for Bob: `qk9pwfqd5`, new, on `2tmbhk`: whether every member's part may hold a blind mark of each thing expunged. It is built by the recommendation, and his answer governs. `qkrdzdmzv`, `qmxtm1q7x`, `q945n7yqb` and `qs50tj6m6` stand open.

No known fault.

## Notices

Closed by this pull request: `n9ks6g4d0`, `nqbtwf5qa`, `nvfwbefak`, `n10v7b8rm`, `ndsvsgqpd`, `nqfwknevb` (`intake/inbox`); `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y`, `n26n7j3pj`, `n3zybwmx0`, `nr7txvtgv` (`intake/sources`). Of `nfbztdag1` its part for `intake/sources` is met (the tests take the clock of `tools/`); the rest is of other packages' tests, so it stays open.

Passed by, each for the reason given:
- `found/formats`: `nse0zh31b`, `nzqtje306`
- `found/reading`: `nwb4c9mzn`
- `intake/acquisition` (how documents are read): `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
- `intake/review` (suggestions of a run): `n95s96ker`
- `kernel/provenance` (the two kinds of a copy as its own comments tell of them; this takes only its rule of what is one address): `nc81j0dzq`, `nzc2vycb5`
- `kernel/record` (words in edges and in the history of states; this keeps none there): `n41zqmz2g`, `n0bhe129h`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
- `slice/case-drafts` (only comments change there): `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`, `ndgrh5hw6`, `np65r1p8t`, `n85qy7cwj`, `nbqknprqm`
- `slice/case-facts`: `njmxs004w`, `nce1g47p3`
- `slice/case-judging`: `ntq7z3j2m`
- `slice/content`: `nnvqx8dy3`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
- `slice/docket` (only two comments change there; wave 10 writes it anew): `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`, `n0hpsbvde`, `n5cqa3wqb`, `n5e0wt0r1`, `n74nm8zmk`, `n94a77hjq`, `nab5ntm9r`, `naw8jef0m`, `ng4reptpa`, `ng6t9m0y6`, `ngn8kckds`, `nj9dh2yzk`, `nrfdfpwrn`, `ntsgh90b4`, `nv5nq3h98`, `nvctm8q8h`, `nyfgf1s8y`
- `slice/export` (complete and reduced copies, which it doesn't make yet): `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`
- `slice/import`: `nwyam7e8z`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`
- `slice/network`: `nhznt452y`
- `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`
- `slice/public-read` (court orders and deletion in the published record): `njxj772mg`, `nacj7yq2f`
- `slice/publication` (the same; the unit claude/w5-publication and the next): `n2vk7fsz0`, `njm2e91yz`, `n7h0qgxn4`
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`
- `slice/restore` (putting a complete copy back, likewise): `n049b2t3n`, `neqnpx95g`
- `substrate/datasets`: `nxshjf5ht`
- `substrate/entities`: `nxztk9rnq`
- `substrate/time` (reads of events): `n49dy1pnm`, `ntb2da31w`
- `tool/case-checker`: `nq2hqr0zk`

Those without a reason of their own are flaws and changed requirements of packages that `app/plane` and `edge/words` only use, in acts and reads that this doesn't touch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
