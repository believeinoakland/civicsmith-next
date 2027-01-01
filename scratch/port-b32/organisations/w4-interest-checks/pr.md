`substrate/interest-checks` is new: the interest checks, moved up out of `substrate/organisations`, with six tables, one migration each, and a run of its own. It is the first of the two pieces taken out of that package (harvest map §6 items 525, 528, 529 and 532).

- The machine's run reads all that is held of whomever a check leads to, over as many firings as that takes, and a firing may stop between any two matches. So rows that a reader may not see never leave that reader's own unchecked.
- A match is held once, with every line by which it holds (never each chain of two lines, whose number is a product), over as many rows as those take, written and replaced together. Each reader is told it by the first of those lines that they see, and `found` is judged by what they could read at each run.
- The position of a page names only what its reader sees (`nb4vpjd8x`).
- `app/plane` starts the package, `edge/words` words its refusals, and `slice/restore` and `tools/world` know it.

## How it was checked

- `pnpm check` passed on interest-checks, organisations, money, time, edge/words, slice/restore, app/plane and tools/world, each after its last change here. `substrate/calendar` and `substrate/obligations`, which use what changed in time and money, type-check.
- With main (524bc1082) merged in, without a conflict, `pnpm check packages/edge/words` passed again: it is the one package both sides changed. `ci` runs the rest.
- An independent check found faults in the branch; each is mended, with a case for each but where the unit's page says otherwise.
- The time and memory of a run over many rows are judged by reading, not measured. No case covers an entity with more than 500 events.

## Contract changes, and who must act

As "Must act" in `docs/engineering/slices/port/owed/w4-interest-checks.md`: nobody must act on any of them. `canon merged --dry-run` raises no notice.

- `substrate/interest-checks`: a new contract, with no user yet. Against its paper, `CheckCut` and `cut` of `checkResults` are gone.
- `substrate/organisations`: the checks' items are gone; `linesConcerning`, `peopleWithLines`, `sectorsFor` and `linesMark` are new.
- `substrate/money` `factsOfParty` takes an optional last `after`; `substrate/time` `eventOffs` an optional last `whole`. Without them both answer as before.

## Technical decisions, for harvest map §6

**The interest checks read whole and keep each match once** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A run reads all of each entity instead of its first 500 rows, and `CheckCut` is gone: no reader could be told that a run was cut short without being told of what is hidden. *Tradeoff:* a run may take many firings, and one entity's lines are read into memory together. (2) A match is held once with each of its lines once, over rows of 100, and the chains of two that they make are worked out as each reader reads: the chains grow with the product of the two steps, past the memory of an object, and the lines with their sum. A line is held with the entity where it meets the other in turn, so that `found` is right after a merge of entities. *Tradeoff:* a read does more work, and `checkNoticedBy` judges all of a version's results for each page, since its order is by `found`. (3) What told a reader whether an event gave its day is kept for each run. *Tradeoff:* rows for each event that changes between runs. (4) An entity's events past one read's 500 are read kind by kind. *Tradeoff:* one more closed list of kinds, held to the type by the compiler. (5) `factsOfParty` refuses a fact that its read doesn't list as `arguments_malformed`. *Tradeoff:* the code doesn't say which argument was wrong. (6) *Reading:* results show as a run raises them, and only the count waits for its end.

## Left open

- The canon's `b62mnn` still says that this package holds "where a run did not read everything". The clause goes with the next fold.
- `CheckNoticed` says that after others were merged into an event, `found` is the latest it may be. `n43kgk34e` on `substrate/time` asks for what would make it exact.
- No question for Bob.

## Notices

- **To be closed with this pull request:** `nb4vpjd8x`, whose flaw is mended here. And those that ask nothing of the code, the entry itself being unchanged: `n27xhk4ty` `n5aydz0y5` `n5st2dqj4` `n9a3w85qn` `nazrznpts` `nej92tr68` `nfcwxcynw` `ngmkenz6e` `nk8ng871p` `nkk8hcqxb` `nm137bbve` `nm4jzdcz2` `nr47v0j2q` `nt0mpfpkd`.
- **Lands past, on the packages it changes:**
  - `substrate/organisations`: `n210vpge2` `n6tqctckp` `n3vszsy56` `nqqnswfyb` `nwdcwq305` are the family's next units'.
  - `substrate/time`: `n43kgk34e` asks for a change to merging events, which this branch doesn't touch.
  - `app/plane`: `n2ajsad55` `npkpqvx27`, and `slice/restore`: `n049b2t3n` `neqnpx95g` `nrm72yf4t` `nyrt5zb4p` `nzk02016z` `n6c5b8h02`, are the two kinds of a team's copy (item 556), a job of its own.
  - `slice/restore`: `nx7776de0` asks about a destroyed document in an edition, and `n23gykytp` about tests on a loaded machine; the branch adds only its own tables to that package's test.
  - What a refusal names doesn't reach the caller: `n2hg4t53r` on `substrate/interest-checks`, raised by this branch for what moved here, `nv3n4x2k5` on `substrate/organisations` and `nppthsxwd` on `substrate/money`. They wait for `kernel/ops` to have a place for it (claude/p16-refusal-facts). The like, below: `n1wwcd62w` `nbkrbrtgg` `nc94tqyb9` `nc9mbjwqb` `ndq3mkvfv` `ne9r878gq` `njvk2213z` `nnht6tt7j` `nsara9n7a`.
- **Lands past the rest,** flaws and changed requirements of packages that it only uses, whose code it doesn't open:
- `kernel/ops`: nhn74j751
- `slice/public-read`: njxj772mg nacj7yq2f
- `intake/capture`: nee07ts06 n9n5sk9q0 njh20b4hs n37hemscx n16sk35x1
- `slice/inquiry`: nwzbapbnm nwn652cc4 nmrthqe10 n0x4kyta4 nsebscrpg nh6bnf90p nc31fb0qs nb2csc3hn nv84d3xgn nhcsqv9qm n67v3w6ae ne355a6s9 nnc7r9c5w
- `kernel/store`: nth26ce81 nr81awws3
- `intake/acquisition`: nr3kac6vw
- `intake/sources`: n4hm1vaqs
- `kernel/provenance`: nc81j0dzq nzc2vycb5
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
- `substrate/analysis`: ndr821k2t n6a7ev269 n72b7t8zg n89fb96g0 na2d546sp nknvvhfdr nzw153r66
- `substrate/entities`: nxztk9rnq
- `substrate/norms`: nq7rqpe67 nh928y9xq nz7s7ft7h
- `slice/case-facts`: njmxs004w
- `slice/case-document`: nacsc5zn1 npm2gc6pc
- `found/calc`: nyx6sqxfa
- `tool/case-checker`: nq2hqr0zk
- `slice/action`: nrc1mh7ag nneeqyyyj
- `slice/case-judging`: ntq7z3j2m
- `slice/filings`: nycr84pmv nn26qb5gn nd769mwqm npkrne1nr n4n4mt5xs nb42zqkk4 nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
