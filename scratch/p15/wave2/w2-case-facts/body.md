## What it does

`slice/case-facts` holds the code of what a finding in a case rests on, moved out of `slice/case-document`, which now takes the types from it and passes none on (92 items). The rest of what changes:

- The address of a register's file that was removed from the team's record can be stated as `null`, and the page then says "an address since removed from the team's record". `tool/case-checker`'s specification of the format says so too.
- `writeCalculationInput` throws on a cell nested deeper than `readCalculationInput` reads.
- `edge/words` holds the words of these codes under `case-facts`, among those that a stranger's browser is sent, and `ui/published` asks for them under that name. `left_out` of an unnamed source's earlier timestamp now has its own words; it shared a section's heading by mistake.
- Comments of `slice/content`, `slice/case-preparation` and `found/images` name the right package. `slice/content` names `kernel/passages` as what is given its passage reader. `ui/published` cites the screen that lists the cases.

## How it was checked

- Before main was merged in: `pnpm check` of case-facts, case-document, publication, app/plane and edge/words (138 tasks), of case-facts again after its last fix (8), and of tool/case-checker (17), none failed.
- After the merge: `pnpm typecheck` of the whole repository (154 tasks), and `pnpm check` of edge/words, app/plane and ui/published (142 tasks), none failed. After that only comments, a key list and the unit's page changed: biome, and no tests.
- `ui/published`: every use of `codeWord("case-document", …)` was read against the type it draws from, since many are casts that the compiler doesn't judge.
- The key lists are the canon's.

## Contract changes, and who must act

As "Must act" of `docs/engineering/slices/port/owed/w2-case-facts.md`. One notice is raised, to `slice/case-preparation`: when it states an extract and judges `extract_misstated`, an address that the record no longer tells is `null`, and one it still tells never is. The rest asks nothing of anyone.

## For harvest map §6

**What a finding in a case rests on has a package of its own, `slice/case-facts`** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). The code is moved, not written anew, and the contract is the paper's but for one sentence: a calculation's input is refused in writing where it nests past what is read back, since otherwise nobody could make the calculation again. Raising the reader's bound was rejected, for that bound promises that a deeper text is refused unread. *Tradeoffs:* the four small readings share one file; one file each reads more plainly, but the contract then passed the 75,000 bytes that one checker reads. It stands 4 bytes under, so whoever adds to it trims or takes a second checker. The makers of calculations for tests stand in both packages, about 200 lines twice, since a test can't take another package's fixtures. A removed address is `null`, and the page says "an address since removed from the team's record"; *the words are a reading of the paper*, and open until the first case is signed. The format's specification says the same. No other signed byte changes.

## Left open

- The comment of `CASE_LIMITS` is left to the unit that moves `slice/case-document`'s own code.
- `slice/registers` can't state a `null` address until `nz270fskv` is mended (wave 9), so no case holds one yet.
- `ui/subjects`' key list is no longer the canon's (three screens were added to it there). This branch doesn't touch that package.

## Known faults

None of this unit. Those of other packages are under the notices.

## Notices

**Met by this pull request, which leaves nothing more to do for them:** `n6hwz4n98` `nbppsv7p7` `ncb70pstx` `nfz2rb1g8` `nmh88wg6c` `np64matk7` `nvh290vay` `nxw52megg` (slice/case-facts), `n951v8aq4` `nstn0krb7` (slice/case-document), `n6fs076fd` `nyz9y9rza` (slice/content), `nmv8j1tjq` (ui/published: the screen shows what the new entry asks).

**Landed past, on packages the branch changes, none of them on what it changes there:**

- `nacsc5zn1` (slice/case-document), `n91sf3k3j` (ui/published), `n2vk7fsz0` `n3vg8j359` `nsge677kq` `n66wnxbqy` `n8a83rg7f` (slice/publication): what a court order reaches and the note it leaves, item 559. It is built with `slice/publication`'s own unit, wave 5. Here only the origin of types and the names of words change.
- `n2ajsad55` `npkpqvx27` (app/plane), `n0fy78zga` `nz4zhhww6` (slice/content), `nmywcqzx0` (slice/publication), `n87qzr6va` (slice/case-preparation): the two kinds of a team's copy, item 556. The branch touches no table and nothing of an export.
- `nhg82s7ke` `nrqwadcb6` `n6h98r47s` `n1psj4xka` `npg7vb2t8` `ncq1cdkmv` `n1ns85q53` `nq3g8n7s6` (slice/case-preparation): a docket's cleaned copy, and flaws of wave 13. Only two comments of that contract change here.

**Landed past, on packages that `app/plane` and `edge/words` only use, and that the branch doesn't change:**

- The two kinds of a team's copy, and what a source's records do in it: `nth26ce81` (kernel/store), `n4hm1vaqs` (intake/sources), `nc81j0dzq` `nzc2vycb5` (kernel/provenance), `n3vnae3ns` `ng9whkjat` `nmdz5sztv` (slice/export), `neqnpx95g` `nzk02016z` (slice/restore).
- Court orders: `njxj772mg` (slice/public-read), `ne7b6y98g` (slice/docket), `ne355a6s9` (slice/inquiry), `nhznt452y` (slice/network).
- Capture, fetch, looks and provenance: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx`, `n5maxxv4s`, `njkw330j4`, `nt24c0r7d`.
- AI accounts, actions, contradictions and the docket: `ne2r2j8zp`, `nrc1mh7ag`, `n0febwv3y`, `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb`.
- Filings: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`.
- Following: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p`.
- Inquiry: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae`.
- Registers: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y`.
- Substrate: `ndr821k2t` `n6a7ev269` (analysis), `nq7rqpe67` (norms), `n6kdt9e6v` `nyxxf5yaz` `nj4eqstbz` `n7w8yvbcx` (time).

No question was raised for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
