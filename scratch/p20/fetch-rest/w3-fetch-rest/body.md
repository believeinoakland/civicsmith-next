The last of the family of `intake/fetch` in wave 3 of the splits (harvest map §6 items 525, 528, 529, 531 to 535): its code stays where it is and is brought to its contract. What is owed is in `docs/engineering/slices/port/owed/w3-fetch-rest.md`.

## What it does

- **Whether the source was asked.** Every answer of `fetchAddress`, `openVisit`, `fetchPart` and `renderPage` carries `source`: `yes`, `perhaps` or `no`, with the host and the instant, noted as each request goes and never read from a refusal's code. Carried over from pull request 400.
- **What a fetch is for.** `Order.purpose` (`read` or `capture`) is told to `Mandate.covers`; an order that says nothing is for a capture.
- **Why a mandate refuses.** `Mandate.whyNot` may answer `address_undirected`, `address_in_confidence` or `varied_spent`. It is asked in the run's own call alone.
- **No two receipts of a document have one instant.** `recordReceipt` of `kernel/provenance` takes the next free millisecond, so `cutReceiptAddress` cuts the arrival it is given and no other.
- **A flaw found in review and mended:** `cutFetchedAddress` left the address it cut in a visit of a page which that address had led to over http. The visit now goes with it.
- `edge/words` has the words of the three new codes. `slice/following` and `slice/registers` pass the new argument of `covers` on. The paper is now `contract.ts`, and is out of `splits/contracts`.

## How it was checked

`pnpm check` passed on `intake/fetch`, `kernel/provenance`, `edge/words`, `slice/following` and `slice/registers`, and on `edge/words` again each time main was merged in, the one package both sides changed. Every package was type-checked before those merges, which had no conflict. One line of a test of `slice/following` was wrapped by the formatter after its tests passed. A blind review found one flaw (above) and two wrong comments or citations, all mended; the flaw's test failed before the mend and passes after. The key lists of the five packages are what the canon says. The rest is `ci`'s.

## Contract changes, and who must act

- `intake/fetch` `Mandate`, `Order`, `OrderCode`: **`slice/assistant` must act** (it has no code yet). Its `runMandate` answers `covers` by the purpose and may answer `whyNot`; `readWebPage` states `purpose: "read"`.
- `intake/fetch` `fetchAddress`, `openVisit`, `fetchPart`, `renderPage` (answers gain `source`); new `FetchPurpose`, `NotCoveredWhy`, `SourceAsked`, `SaysAsked`; comments of `Attempt`, `AddressNotCovered`, `BrowserFull`: nobody. `intake/capture`'s paper already takes `source`; others need not read it.
- `kernel/provenance` `recordReceipt`, its comment: nobody. It promises more than it did.

`canon merged --dry-run` says that the merge would raise the one notice, on `slice/assistant`.

## Decisions (text for a harvest map §6 item)

**`intake/fetch` says whether the source was asked, what a fetch is for, and why a run covers no address** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) An order that states no purpose is for a capture, of which more is asked. *Tradeoff:* whoever only reads must say so. (2) `whyNot` is asked of the address as given, then in its other scheme, as `covers` and `variedFrom` are, and the first reason holds. This is the one departure from the paper: an owner that compares addresses would else say nothing of one asked for over the other scheme. (3) A `whyNot` that throws or answers `null` leaves `address_not_covered`. *Tradeoff:* the caller is told less, and never what they may not see. (4) The three new refusals offer no `next` step; their words say what to do. (5) A receipt takes the next millisecond at which its document has none. *Tradeoff:* where several copies of one document come at once, a receipt's instant is a millisecond or more after the clock's. Receipts written before are not told apart; nothing is installed, so there are none. (6) A visit under way whose page a cut address led to ends with the cut, as one served from that address already did. *Tradeoff:* its remaining parts answer `visit_over`, and the page is fetched again.

## Left open

- `slice/assistant` takes up `purpose` and `whyNot` when it is written.
- The users of capture (wave 4) begin to read `source`.

Known faults of this unit: none. Questions for Bob: none.

## Notices

**Met:** `nt24c0r7d` (`kernel/provenance` `recordReceipt`; row 32 of `faults-now.md`).

**Landed past, by item 533.** `canon notices --below` for the five packages names these too. Those on the packages this branch changes, and on `kernel/store`, `intake/capture` and `intake/acquisition`, were read whole; of the rest, the entry changed or what goes wrong. None bears on what this branch changes, and none can be met here at once.

- `kernel/provenance`: `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5`. The two kinds of a team's copy (item 556), a job of its own; only the instant of a receipt changes here.
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`. Flaws of expunging, second looks and proposals, for wave 8; only the arguments that `covers` passes on change here.
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nbaka9n47`, `nwjcac1yq`, `nnzb0y2g2`. Flaws of imports and searches for wave 9, and the entries of items 556 and 596; only the arguments that `covers` passes on change here.
- `kernel/store`: `nth26ce81`, `nr81awws3`. The export class of item 556, and expunging by item 606.
- `kernel/record`: `n5s9x9kwx`, `nnvby85ke`. Expunging and editions, by item 606.
- `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`, `n16sk35x1`. Its flaws are mended as it is written anew in wave 4; the link by an archive's copy, and entries divided.
- Packages whose types `edge/words` takes and whose code this branch doesn't touch; each is a flaw or a changed requirement of the package itself, and none is about fetching, a receipt's instant or the words added here: `kernel/record-declared` `n2jkf3f68`; `slice/public-read` `njxj772mg`, `nacj7yq2f`; `tool/case-checker` `nq2hqr0zk`; `found/calc` `nyx6sqxfa`; `intake/acquisition` `nr3kac6vw`; `intake/sources` `n4hm1vaqs`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/case-document` `nacsc5zn1`, `npm2gc6pc`; `slice/case-drafts` `ny036h6wr`, `nhaf189te`; `slice/case-facts` `njmxs004w`; `slice/case-judging` `ntq7z3j2m`; `slice/contradiction` `n0febwv3y`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`; `slice/export` `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`, `ny1p0m2f8`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`; `slice/import` `nwyam7e8z`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`; `slice/looks` `njkw330j4`; `slice/network` `nhznt452y`; `slice/publication` `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`; `slice/restore` `neqnpx95g`, `nzk02016z`; `substrate/analysis` `ndr821k2t`, `n6a7ev269`, `n72b7t8zg`, `n89fb96g0`; `substrate/entities` `nxztk9rnq`; `substrate/norms` `nq7rqpe67`, `nh928y9xq`, `nz7s7ft7h`; `substrate/organisations` `n210vpge2`, `nb4vpjd8x`, `n6tqctckp`, `n3vszsy56`, `nazrznpts`, `nej92tr68`, `ngmkenz6e`, `nm137bbve`, `nr47v0j2q`, `nt0mpfpkd`, `nwdcwq305`; `substrate/time` `n43kgk34e`; `found/jurisdictions` `nkm9b30wj`; `found/readers-civic` `nkbysawzf`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
