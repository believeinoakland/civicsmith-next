A page that a web archive served is made of that archive's copies, each taken at an instant of its own. Until now the instant of a part could be told only while nothing else was loading, and a part whose instant isn't known couldn't be stated as one. Both are mended (`hq1y65`).

## What it does

- **`kernel/provenance`**: `ServedWithPage.archivedAt` is `Instant | "not_told" | null`. `not_told` is for a part that an archive served without saying when it took it: the part's hop to its publisher then has `at: null`, and its evidence, of the kind `archive_claim`, gives `archived_at` as `not_told`. `null` beside an arrival from an archive is refused as before (`observation_malformed`), and a plain capture through an archive must still have an instant.
- **`fleet/browser`**: `Load.mementoDatetime` is the value of the `memento-datetime` header of the answer that the load ended in, `null` where there was none. A redirect is a load of its own, with its own value. In a place, a value that holds an address is given as `null`.
- **`intake/fetch`**: `RenderLoad.archivedAt` is read from that header alone, however many are loaded side by side. `Overseer.handedOver` and the guess from redirects are gone.
- **`edge/words`**: `not_told` is listed as passing between programs only, so no member meets the code.
- The stand-in browsers in the tests of `intake/attestations`, `capture`, `file-safety`, `member-sign-ins` and `sources` give the new field: one line each.

Meets the flaw notices `n64q7711z` (`ServedWithPage`) and `nckq250j3` (`Load`).

## How it was checked

One new case in `fleet/browser` (`test/visit.test.ts`): four loads side by side, each told with its own header or none. The `hq1y65` cases of `intake/fetch` and `kernel/provenance` are extended. That of `intake/fetch` changed on purpose: it held that parts led to their copies side by side have no known instant, which is no longer so.

`pnpm check` passed for `kernel/provenance`, `fleet/browser`, `intake/fetch` and `edge/words`; after `main` was merged in, without a conflict, it was run again for `edge/words` alone, the one package both sides changed. The five packages with one changed test line were type-checked, and their tests left to `ci`. A blind check against the contract found two gaps in comments and citations, both mended. Nothing was tried against the real archive.

## Contract changes, and who must act

- `kernel/provenance` `ServedWithPage` (type) -> `intake/gathering`: it states `not_told` where `RenderLoad.archivedAt` is `null` for an archived page's load, never `null` nor the page's own instant. It goes in with `claude/w4-capture-family`.
- `intake/fetch` `RenderLoad` (comment alone) -> `intake/gathering`: the instant is now the archive's own word beside each load, a copy of a source's refusal included. It goes in with the same branch.
- `fleet/browser` `Load` (a new required field) -> nobody: `intake/fetch` alone reads a load, and is brought into step here.
- `kernel/provenance` `Hop` and `ObservationMalformed` (comments alone) -> nobody: they now say what the code does.

`canon merged --dry-run` raises the two notices to `intake/gathering`, and no other.

## Decisions, as the text of a harvest map §6 item

**The browser gives what an archive says beside each load, and a part whose instant isn't told says so in its chain** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, for Bob to overturn). It meets `n64q7711z` and `nckq250j3`, under items 531 and 533, and replaces how item 657 knew the instant. (1) `Load` carries the `memento-datetime` header as text, and `intake/fetch` alone reads it as an instant; text that is no date counts as not told. The browser so knows one archive header by name, and not what it means. (2) A load answered with a refusal has its instant too where the header is there, which tells a copy of a source's refusal from the archive's own. (3) `ServedWithPage.archivedAt` may be `not_told`: the hop then has no instant and its evidence says why. `null` keeps its one meaning, that no archive served the part. (4) The field is required, so that a browser can't leave it out unnoticed. *Tradeoff:* the instant rests on the archive sending that header with its copies alone, as the Memento protocol has it; and a required field cost one line in five packages' tests, and binds the browser's image and the Worker to one release.

## Known faults

None in what this changes.

## Left open

- `fleet/browser`'s client refuses a load told without the new value, so its image must be built again with the Worker at the next release. `OWED.md` has it already.
- What is owed is in `docs/engineering/slices/port/owed/p16-instant-unknown.md`. `faults-now.md` and `HANDOFF.md` still say that the two notices have no job: the records worker's to change.

## Notices this lands past (item 533)

None is on a part of an archived page, nor on what a browser loads; 156 in all. On packages that this changes:

- `kernel/provenance`: `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5`: what a team's copy carries of a source, complete or reduced; `claude/p16-copies-declared` meets them. No table, row that leaves or reading changes here.
- `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `nsrappgfp`, `n37hemscx`, `n881bme8q`, `n08atcwr5`, `n16sk35x1`, `n25pk42h3`, `nbdg78tnw`, `newcerc1j`, `nn8bgz41h`, `ntrkq2gwa`, `nvqj8gnc4`, `nvrs040ge`, `nxgkhyfaz`, `nfbztdag1`, `nk12mkxt0`, `n8psfhbz8`, `nc86kyx0k`, `nv22nhc78`: one line of a test's stand-in browser changes here, and nothing of the package's code; it is written anew in wave 4. Three of them speak of an archive's copy of a whole document (`njh20b4hs`, `n37hemscx`, `n881bme8q`), which this leaves as it was.
- `intake/sources`: `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y`, `n26n7j3pj`, `n3zybwmx0`, `nr7txvtgv`: one line of a test's stand-in browser changes here, and nothing of the package's code.

On packages that this doesn't change, and that are only used by `edge/words` or another changed package: each is about that package's own items or requirements, of which this changes none.

- `kernel/store`: `n1stn6078`
- `kernel/record-declared`: `n2jkf3f68`
- `slice/public-read`: `njxj772mg`, `nacj7yq2f`
- `tool/case-checker`: `nq2hqr0zk`
- `found/calc`: `nyx6sqxfa`
- `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
- `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`
- `slice/case-facts`: `njmxs004w`
- `slice/case-judging`: `ntq7z3j2m`
- `slice/content`: `nnvqx8dy3`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`
- `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `n4s597928`, `n61cbh9n0`, `n79zcpkv1`, `ng2x76b13`, `nmbk0zfmj`, `nmmmxn7s4`, `nqy6zn6pr`, `ntcb6n2te`, `nz0dwfz22`, `nm7bt8c7x`
- `slice/import`: `nwyam7e8z`, `nbxkpj8c5`, `nbzw8jef0`, `nqj33snp2`, `ns2nfv5j7`, `ntqw7s2px`, `nwvbmjxgc`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`
- `slice/looks`: `njkw330j4`, `npn44n0kg`
- `slice/network`: `nhznt452y`
- `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`
- `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nnzb0y2g2`, `ndq3mkvfv`, `n86xc76wj`, `nvh6jw4jr`
- `slice/restore`: `n049b2t3n`, `neqnpx95g`
- `substrate/analysis`: `ndr821k2t`, `n6a7ev269`, `n72b7t8zg`, `n89fb96g0`, `na2d546sp`, `nknvvhfdr`, `nzw153r66`, `n1wwcd62w`
- `substrate/entities`: `nxztk9rnq`
- `substrate/obligations`: `nkcjb7za4`

## Questions for Bob

None.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
