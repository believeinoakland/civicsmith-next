## What it does

`slice/case-document` keeps to its contract of after the split: the one typed document of a published case, its fixed words, the page that is signed and read back, and the complete edition. What `slice/case-judging` passes on still stands here, in five blocks of the contract and ten modules of `src/` that ask of the document only what its contract promises, so the next unit only moves them. A blind check found ten faults, and all are mended; the main ones:

- A question answered twice in the chain rests on the first answer everywhere.
- A breach or cure is told with its norm's id and portion.
- A leg on another team's finding must name one edition, or the case is refused. `tool/case-checker`'s specification of the format says so too.
- A figure is held with its sign, and a percentage bears out no plain number.
- A page from outside is compared line by line, and what is said to make it is bounded, so no file exhausts a reader.
- What a calculation was read from is gathered once: 4,000 legs on 20,000 captures are read in 0.8 s and checked in 0.7 s.
- A cite holds all that is stated of what it is of: a standard's id and portion, a connection's day, method and ids, an occurrence's obligation, who accepted another team's work, and the day a self-attested document was relied on.
- An observation says that it has no origin or archived copy; an unnamed source's material says that they are not told.

One point of the check was not taken: `writeCaseDocument` and `writeCompleteEdition` can still throw on a document nobody read, since neither promises not to.

## How it was checked

- `pnpm check` of slice/case-document (10 tasks) and tool/case-checker (17), none failed. After the first, only two comments changed.
- After main was merged in, without conflict: `pnpm check` of edge/words, the only package both sides changed (134 tasks), none failed. The tests of the other dependents are `ci`'s.
- A blind checker read the unit before the mends. The mends were tested, and not read blind again.
- The key lists are the canon's.

## Contract changes, and who must act

As "Must act" of `docs/engineering/slices/port/owed/w2-case-document.md`: nobody, and the merge raises no notice. The one thing asked of `tool/case-checker`, its specification, is changed here. `CASE_LIMITS`, `CaseMalformed`, `CheckFault`, `SentenceFactNotCited` and `writeCompleteEdition` change in their comments alone; `FixedWordKey` has two keys more; eight items are new, for `slice/case-judging`.

## For harvest map §6

**The published case's document stands apart from what judges it, and is mended before the first case is signed** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). The checks, the check of a sentence and the case file stay in `slice/case-document`'s folder until the next unit moves them, and ask of the document only items of its contract. They import from its modules, since `contract.ts` would make a circle. Three helpers of one line stand twice, and the places where a case states an instant are listed twice, so that a new one doesn't compile until both answer. The mends change some words of the signed page: a breach's portion, and what there is of an origin and an archived copy. *Read by the session:* the format stays version 1, since the contract leaves it open until a first case is signed in it, and none is known to be. A figure is held with its sign. Whether one fell is told by a closed list of English words, the nearest in its sentence deciding, and the contract says so. *Tradeoff:* a decrease told in another word, over a result printed as `-5%`, is flagged though true, and the member writes the minus sign; without the list, "fell by 5%" would be flagged every time, and without signs a rise could stand on a fall.

## Left open

- `slice/case-judging`'s code moves next ("Owes" of the unit's page), and its `CLAUDE.md` lacks the canon's keys until then.

## Known faults

None known of this unit. Those of other packages are under the notices.

## Notices

**Landed past, on a package the branch changes, and not on what it changes there:** `nacsc5zn1` (slice/case-document): what a court order reaches and the note it leaves, item 559. It is built with `slice/publication`'s own unit, wave 5. What a later edition says in the place of something withheld (`WithheldByOrder`, `orderedWords`) is as it was.

**Landed past, on packages that `edge/words` only uses, and that the branch doesn't change:**

- The two kinds of a team's copy, and what a source's records do in it: `nth26ce81` (kernel/store), `n4hm1vaqs` (intake/sources), `nc81j0dzq` `nzc2vycb5` (kernel/provenance), `n3vnae3ns` `ng9whkjat` `nmdz5sztv` (slice/export), `neqnpx95g` `nzk02016z` (slice/restore).
- Court orders: `njxj772mg` (slice/public-read), `ne7b6y98g` (slice/docket), `ne355a6s9` (slice/inquiry), `nhznt452y` (slice/network), `nsge677kq` `n66wnxbqy` `n8a83rg7f` `n2vk7fsz0` (slice/publication).
- Capture, fetch, looks and provenance: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx`, `n5maxxv4s`, `njkw330j4`, `nt24c0r7d`.
- Actions, contradictions and the docket: `nrc1mh7ag`, `n0febwv3y`, `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb`.
- Filings: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`.
- Following: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p`.
- Inquiry: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae`.
- Registers: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y`.
- Substrate: `ndr821k2t` `n6a7ev269` (analysis), `nq7rqpe67` (norms), `n6kdt9e6v` `nyxxf5yaz` `nj4eqstbz` `n7w8yvbcx` (time).

No question was raised for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
