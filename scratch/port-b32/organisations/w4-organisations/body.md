`substrate/organisations` is brought to its paper, now that people and interest checks have packages of their own. It is the last unit of the family's split (harvest map §6 items 525, 528, 529 and 532), and its paper leaves `splits/contracts/`. The contract measures 91,653 bytes.

- **Offices.** `officesAsHeld` answers where an office came from and how it stands; `confirmOffices` and `correctOffice` are an administrator's acts on it.
- **Something removed for good.** `linesRemovedOf` tells who might have seen a line that it is gone; `linesExpungedUnderHold` is the feed for the package that keeps the holds.
- **A member's own tie that matched** raises an item for that member alone (`TIE_ITEMS`, which `app/plane` registers).
- **Types** for what the acts take, and every kind of record in `EXPORT_CLASSES`.
- **Refusals** tell their caller which argument, end or listed id they are about.
- `OrganisationsStart.contribute` is gone, and with it a line in each test world that starts the package.

Mended on the way, each found by the two independent checks of this branch:

- Expunging a line left what it said in the proposal it was taken up from. That is expunged with it.
- The next reading of a source wrote an expunged line back. The machine now writes nothing more from that row (`line_expunged`).
- A line that a correction withdrew was still answered as held.
- `associate_of` was taken without a passage.
- A source's row was judged again on each reading, instead of being compared as it was stated.
- An import that stopped after it had made its entity kept others waiting a minute. It is now taken over at once.
- A testimony's statement took in a telephone number or a street address.
- A candidate could carry a probability, or a role that isn't on its list.
- People holding a post in what may be a part were left out without a word, as were lines that may cover a date.

## How it was checked

- Before main was merged in, `pnpm check` passed on `substrate/organisations` and `edge/words` as they now stand in this branch, and at the commit before on the 18 packages it changed.
- Main merged in without a conflict. After it, `pnpm check` passed on the 15 packages that both sides had changed: `app/plane`, `edge/words`, nine of slice and four of substrate. One case of `substrate/interest-checks` first met a storage timeout on a machine short of memory, and the package passed when run again. `ci` runs the rest.
- The key lists are current, four of other packages among them, which the canon changed while this was being landed. `canon merged --dry-run` raises no contract notice.
- That the matching of ties writes no match of a tie expunged meanwhile was read in the code; no case stands for it.

## Contract changes, and who must act

As "Must act" in `docs/engineering/slices/port/owed/w4-organisations.md`: nobody. Who starts the package is in this pull request, and `slice/following`, which hands on a source's rows, already counts any refused row as left out. Beyond the paper: `LineExpunged` and `SourceRowRefusal`, the comments of `importSourceLines` and `expunge`, and the comment of `ORGANISATIONS_PACKAGE`.

## Technical decisions, for harvest map §6

**An expunged line is not written again from its source, and an office's state is its latest act** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) Once a line from a source's row was expunged, the machine writes nothing more from that row. A digest of the row's system and key is kept with the tombstone, and nothing of what the line said. *Tradeoff:* a later correction by the source is entered by a member; asked of Bob as `q8275w0p9`. (2) What was removed is listed by the instant of its tombstone. (3) A document that is itself gone is judged by its limits as it went, and one purged is seen by nobody. (4) The feed under a hold leaves out a confidential expunging whose hold reads as not told: it dates from before a copy was put back. (5) A member is told of a match by one item for each tie not yet told, with one derivation code: the subject where the project concerns the entity, otherwise the vendor. *Tradeoff:* where both hold, the item names the subject alone. (6) A tie's key goes with the last tie, by a statement and with no tombstone. (7) Correcting an office again to the same one writes nothing. (8) *Reading:* a member's own declared tie needs no passage, since its source is their declaration.

## Left open

- `ui/settings`, `ui/entry` and `ui/subjects` don't show the new reads or offer the new acts yet, and `slice/action`, once it has code, is given `linesExpungedUnderHold`. They work as before until then; each stands under "Owed by others" in the unit's page.
- An item added to this contract next brings it near the limit of 100,000 bytes, and cuts it again.

**For Bob:** `q8275w0p9`, on what the machine does with a source's row once a line from it was removed for good.

No fault is known.

## Notices

- **To be closed with this pull request:** `n210vpge2` (`substrate/people`'s half came with pull request 575), `n3vszsy56` and `nv3n4x2k5`.
- **Lands past, on packages of which it changes only the tests' worlds or the key list:** each asks for that package's own code, which the branch doesn't open. Those on the drafts', contradiction's and the registers' families that came on 25 December are of the division of their entries, for the units that split those packages.
  - `slice/case-drafts`: `ndgrh5hw6` `np65r1p8t` `ny036h6wr` `nhaf189te` `n85qy7cwj` `n4wt9zenx` `nk27zmq85` `nbqknprqm`
  - `slice/contradiction`: `n0febwv3y` `nftb6qz2c` `np4yqcjs2` `nvjy63jwf` `n8r6sp0a0` `n2atpcpzj` `nbtnw7rj1` `nc5yxsrbk` `nceg40n9q` `nenrvaqxy` `nfa8x6p45` `ngnq4v7rk` `nj44hxjsm` `nq2bv71ke`
  - `slice/docket`: `n0hpsbvde` `n94a77hjq` `nyfgf1s8y` `ng4reptpa` `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb` `n74nm8zmk` `nrfdfpwrn` `n5e0wt0r1` `naw8jef0m` `ng6t9m0y6` `nv5nq3h98` `n5cqa3wqb` `nab5ntm9r` `ne7b6y98g` `nj9dh2yzk` `nmkxs8sep` `nc11kfe82` `ngn8kckds` `nk6kedcxf` `ntsgh90b4` `nvctm8q8h` `n6qvcnjc7`
  - `slice/export`: `n3f7kadte` `nabnj6w2t` `nap4j8g1v` `ng9whkjat` `njswq6e80` `nmdz5sztv` `ntq0d6rf9` `nxv0wrp77` `ns9wy9tqn` `nbh0zp46d`
  - `slice/following`: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p` `n4s597928` `n4xy4nd6h` `n61cbh9n0` `n79zcpkv1` `n7c4rk6me` `ndzxnx8hv` `ng2x76b13` `nmbk0zfmj` `nmmmxn7s4` `nqe4c3vyb` `nqy6zn6pr` `ntcb6n2te` `nz0dwfz22` `nm7bt8c7x`
  - `slice/import`: `npf3wx2xw` `nwyam7e8z` `nz2svs4qt`
  - `slice/inquiry`: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae` `ne3wdazfm` `ne355a6s9` `n967ph92p` `nnc7r9c5w`
  - `slice/registers`: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y` `nbaka9n47` `nwjcac1yq` `nnzb0y2g2` `ndq3mkvfv` `ne3tezdp4` `n86xc76wj` `njjx3d36g` `nvh6jw4jr`
  - `slice/review-copies`: `n5t3mz6jr` `n9m031w7p` `nmx058bbq` `nwws2gr4v`
  - `slice/steps`: `nddaazns5`
  - `substrate/analysis`: `nsj5sx3s1` `ndr821k2t` `n6a7ev269` `ncn421v2n` `n72b7t8zg` `n89fb96g0` `n2hf46z8a` `n4c8442yx` `n4thhqkw1` `n878x9cmc` `na2d546sp` `nae0sbdz2` `nbw03h7vp` `nc2h3gek9` `ngw1nyckt` `nhtdx5v3p` `nj5eecwcy` `nknvvhfdr` `nqrjeq8pt` `nr6mpg5ft` `nzw153r66` `n1wwcd62w`
  - `substrate/people`: `n2jwbxa3a`
- **Lands past the rest,** flaws and changed requirements of packages that it only uses, whose code it doesn't open:
  - `fleet/browser`: `nckq250j3`
  - `slice/public-read`: `njxj772mg` `nacj7yq2f`
  - `intake/capture`: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx` `n16sk35x1`
  - `kernel/store`: `n1stn6078`
  - `found/jurisdictions`: `nkm9b30wj`
  - `intake/acquisition`: `nr3kac6vw` `nnht6tt7j` `n0zwtcdgs` `n1n934d00` `n3cx6qkb4` `n3rkpvz5n` `n7zyr13hm` `na52qc09t` `njvvn30w9` `nnhw9c918` `nt0sv4cvt` `nt7g2rpeq` `nz97qgqbb` `nzg5cefm2`
  - `intake/fetch`: `nsw2rrypj` `nbcbp264x` `n72edy8ab`
  - `intake/sources`: `n4hm1vaqs`
  - `kernel/provenance`: `nc81j0dzq` `nzc2vycb5` `n64q7711z` `nem7tjwxb`
  - `slice/content`: `nc9mbjwqb` `nnvqx8dy3` `n1jxr3j7h` `n6hvpf8t4` `nd6nyqjsr`
  - `slice/looks`: `njkw330j4` `npn44n0kg`
  - `slice/network`: `nhznt452y`
  - `slice/operations`: `n5ae0wmy8` `npecr7ev7` `nka9vbk56` `nhdkf31v4` `naj2pg6qt` `nmf4hxn43` `nmwjpwrxa`
  - `slice/publication`: `nsge677kq` `n66wnxbqy` `n8a83rg7f` `n2vk7fsz0` `n4v0831jb` `njm2e91yz` `n7h0qgxn4`
  - `slice/restore`: `n049b2t3n` `neqnpx95g` `n4spg3m3e`
  - `substrate/entities`: `nxztk9rnq`
  - `slice/case-facts`: `njmxs004w`
  - `slice/case-document`: `nacsc5zn1` `npm2gc6pc`
  - `found/calc`: `nyx6sqxfa`
  - `kernel/record-declared`: `n2jkf3f68`
  - `tool/case-checker`: `nq2hqr0zk`
  - `found/reading`: `nc94tqyb9` `n98w20rpg`
  - `slice/action`: `nrc1mh7ag` `nneeqyyyj`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/filings`: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`
  - `found/readers-civic`: `nkbysawzf`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
