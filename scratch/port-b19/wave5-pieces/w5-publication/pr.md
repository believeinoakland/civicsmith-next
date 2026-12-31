One unit of wave 5 of the splits (harvest map §6 items 525, 528, 529, 532, 556 and 606; `docs/engineering/slices/splits/ORDER.md`). The published record is cut into `slice/public-docket` and `slice/publication` by their contracts on paper, with the changes of the held pull request 401 brought in. What is owed stands in `docs/engineering/slices/port/owed/w5-publication.md`.

## What it does

- **`slice/public-docket`** holds a case's docket entries and all that an entry does, and judges for entries and editions alike what an order reaches and what was deleted as unlawful to hold.
- **`slice/publication`** holds editions, their files, the case file and the feed, and asks the docket.
- **Judged by the document, no longer by one fingerprint**: an order over a document reaches it sealed or plain, in the same bytes held twice, and in an archive that holds it. The same is refused when it is brought again, as is what was deleted as unlawful until an owner lets it in.
- **An archive learned of after the order** is withheld at the next firing (`withholdArchives`, the consumer `late-archives`), with each entry and edition that carries it.
- **In a copy put back**, nothing is published or placed on a case until an owner has said how its numbers stand (`settleNumbers`, `settleFinding`).
- `slice/docket` tells an owner, before an order is signed, which entries it withholds and in which other forms what it names stands. `app/plane`, `edge/words`, `slice/public-read`, `slice/restore`, `ui/published`, `ui/subjects` and `tools/world-published` are brought into step.

## How it was checked

- `pnpm check` passed on `slice/public-docket`, `slice/publication`, `slice/docket`, `app/plane`, `edge/words` and `ui/published`, and the whole was type-checked after the contract changes. Four checkers who wrote none of it then read it: what they found is mended, with a test for each broken promise but the two below.
- Once capture's family (#667) and #652 were on `main`, it was merged in: `publishedPlaces` is the `PublishedReader` of `intake/withholding`, which `app/plane` registers in place of its own; and an archive limited to projects, of which the team held a file openly already, is told of as an archive of that file (`arrivalsUntold`). A checker of the merge found that an archive removed from the record was lost as the holder of a file published later: it is found now by what the docket kept, with a test. The whole was type-checked, and `pnpm check` passed on `slice/publication`, `app/plane`, `slice/docket`, `slice/restore` and `edge/words`.
- `main` was merged in again (up to #673), with no conflict; `pnpm check` passed on `edge/words`, the one package that both sides changed.
- Not tested: that the case file's run stops on an edition deleted meanwhile, and `app/plane`'s reading of a register of captures that can't be read whole, and of archives (`archivesHolding`), since nothing in the program publishes yet.

## Contract changes, and who must act

- `slice/publication` `EditionRefusal` -> `slice/case-signing`: `PublishRefused` passes on `numbers_unsure`, `bytes_unknown` and `material_unlawful` too. It is a contract alone.
- `slice/public-docket` `PublishedEntry` -> `slice/public-read`: say on every page and file of a case whose numbers aren't sure (`numbersOf`) that something later may be missing.
- `slice/docket` `EntryTold` -> none: no screen shows it yet, and the paper of `slice/docket-signing` has the two fields.
- Everything else of the two -> none: what moved is taken from `slice/public-docket` by the same name already, or its users are brought into step here.

## Technical decisions, for harvest map §6

> **The published record is two packages in code, and what an order reaches is judged by the document** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). By the contracts of item 616. (1) An order's documents, their bytes and archives are asked of the record at every judging. *Tradeoff:* some queries for each standing part. (2) An archive learned of later is withheld at the next firing, since a public read asks the record nothing (`gpxv9c`). *Tradeoff:* it is readable until then. (3) *Reading* of `ContainersReader`: a row of the register of captures that can't be read is one the record knows nothing by, so an order doesn't wait for it. *Tradeoff:* an archive behind it is withheld only once the row is mended. (4) Until one document can be destroyed alone, each document of an edition deleted as unlawful is refused when brought again. *Tradeoff:* harmless ones must be let in too. (5) After lost entries a case answers `later_lost` as long as one is missing here. (6) An order or a withdrawal on a lost edition stamps nothing there. (7) Of an owner's words on a case's or a finding's numbers, the later governs. (8) `deletions` is one mutable table. *Tradeoff:* only a destruction's end is kept. (9) `app/plane` reads when a question began from its history, until `slice/inquiry` tells it. *Tradeoff:* a long read, in a copy put back alone.

## Left open

- The second landing, the next unit of this chain: a document destroyed alone while the edition stays (item 606).
- `slice/public-read` says nothing yet of a case whose numbers aren't sure: the unit `w5-removed-shown`, which waits for `qpbfggyy6`. Nothing is installed that could be put back.
- The acts by which an owner settles numbers or lets a document in again are `slice/docket-signing`'s (wave 10).
- An entry's captured copy is withheld by its own digest, though an order withholds the entry for its words, as before.
- For the canon, by the architecture role: the fourth unsigned fact in `x6f6q1` and `jc4gqp` (the words are in `w5-publication-contracts.md`), and `wp95fe`, whose first two of "four things not built" are built here.
- Questions for Bob: `q8nmbh9zk`, new, on `t5w5rx`: an archive published with another inside it, the inner one removed from the record before anything of it was published. An order over a file of the inner one then misses the outer, unless its entry names the outer too, as `ContainersReader` states. It is built by the recommendation, and his answer governs. `qpbfggyy6` and `q9v5vr4zg` stand open.

## Notices

Closed by this pull request: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `nmywcqzx0`, `n8gypw6h2`; and `n6xpdrayy`, `n924j4j3c`, `n99131cye`, `nbthb9zfe`, `ne2ryfg5h`, `ne6jft954`, `nfrw68r1t`, `nq36z96t9`, `nysb1r2bp`, which ask nothing.

Passed by, each for the reason given:
- `n7h0qgxn4`, `n6qvcnjc7`, `njm2e91yz`, `n4v0831jb`, `npwfm597n`, `n2vk7fsz0`, `n3vg8j359`, `npjqhxfv2`: item 606 and the note on what was removed, as on `main`; the next unit's.
- `njxj772mg`, `nacj7yq2f` (`slice/public-read`), `n91sf3k3j`, `naqx7sfjv` (`ui/published`), `nacsc5zn1`, `npm2gc6pc` (`slice/case-document`), `nwyam7e8z`, `nhznt452y`, `nq2hqr0zk`: the same two rulings as readers and importers are told of them; `w5-removed-shown` and after. What an order reaches isn't judged in these packages.
- `slice/docket`, for wave 10, which writes it anew; only what it passes on to the two packages changed here: `n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n74nm8zmk`, `nrfdfpwrn`, `n5e0wt0r1`, `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nmkxs8sep`, `nc11kfe82`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nvctm8q8h`.
- `ncgp2ecx8`, `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `n6c5b8h02`: the two kinds of a team's copy, which this doesn't touch. `njmxs004w`: home addresses in lists, likewise.
- `n6g23efsd`, `nk0p4bban`, `nfw42yhya` (`ui/subjects`): draws and calculations; one line on a docket word changed here.
- What `canon notices --below` names of packages only used, new since the merge (`n95s96ker`, `nwb4c9mzn`, `nzqtje306`, `n49dy1pnm`, `n5vtqatjy`, `nce1g47p3`): suggestions, what a reading keeps, events by the day, filings, and an entry of the canon that was settled. This uses none of it.
- On packages that this only uses, in acts and reads that it doesn't touch:
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`
  - `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
  - `intake/sources`: `n4hm1vaqs`
  - `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`
  - `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`
  - `slice/content`: `nnvqx8dy3`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
  - `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`
  - `slice/looks`: `njkw330j4`, `npn44n0kg`
  - `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`
  - `substrate/datasets`: `nxshjf5ht`
  - `substrate/entities`: `nxztk9rnq`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
