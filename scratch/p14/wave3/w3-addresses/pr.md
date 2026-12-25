`intake/addresses` is a package of its own, beneath `intake/fetch`: what a public address is (`readPublicAddress`, `readDriveAddress`, `addressVaried` and their types) and the words for what a source answered (`Observed`, `SourceReason` and the rest), 20 items. The code is moved, not rewritten. `intake/fetch` passes all 20 on for good, so no user changes. The package is pure: it declares nothing to the store and nobody starts it.

- **Contract:** the paper `splits/contracts/intake-addresses.ts`, word for word and bound (10,106 bytes); the paper is taken out. `intake/fetch`'s contract is 119 KB, from 127; the rest of it stands as it did.
- **Stays in fetch:** `fenceOf`, `heldOwn`, `servesDrive` and what is read of an address already judged. `servesDrive` now asks `readDriveAddress` for Drive's own hosts, so that their list is kept once, and goes on refusing one written with `www.`.
- **`app/plane`:** its test of what is started has the package among the libraries of their tier.
- **`edge/words`:** the words of the 14 codes a person meets moved with them, to `addresses.login` and so on. `fetch`'s vocabulary leads there, so a screen that asks for `fetch` gets the same words. No English changed, and nothing in the repository names one of the old keys.

## How it was checked

`pnpm check` of `intake/addresses`, `intake/fetch`, `app/plane` and `edge/words` passed, run again after merging `main` in; `biome check` is clean. The plain tests of addresses moved with the code, unweakened; the one of a statement's kinds, which stood in the same file, stays in `intake/fetch`. No test was added.

## Contract changes

`intake/fetch`: the 20 items are passed on from `intake/addresses` under the same names, signatures and promises. **Must act:** none. `canon merged --dry-run`: the merge would raise no contract notice.

## Technical decisions, as the text of a §6 item

**`intake/addresses` holds what a public address is, and `intake/fetch` passes it on** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (a) The 20 items stand beneath `intake/fetch` with their code and plain tests, and every user goes on taking them from there. (b) Drive's own hosts are listed once, in `intake/addresses`: `servesDrive` stays in fetch and asks `readDriveAddress`, but refuses a host written with `www.`, as before, so the act is still asked of it. (c) The reading of a host's name and the platform's parser are written in both packages, a few lines each. *Tradeoff:* a small repetition, against a contract with items that only fetch would use. (d) *Reading,* by the pattern of `kernel/record-declared`: the words of the codes moved are kept under `addresses` in `edge/words`, and `fetch`'s vocabulary leads to them. *Tradeoff:* 14 word keys changed their names, against words that stand under a package that no longer declares their codes. (e) `app/plane` knows the package by a line in its list of libraries, as it does `kernel/grammar`, and not by a new rule.

## Notices

- **Closed by this pull request,** each read, none asking anything of the code: `nbxz6gv9p`, `nq9d6f4ft`, `nvq41pf0t` (the fold for this split; `intake/fetch`'s list of keys is written anew) and `ncnq5jcpp` (a team's copy is of two kinds: no table of `intake/fetch` holds a source's records).
- **Left open on `app/plane`:** `n2ajsad55`, `npkpqvx27`: the two kinds of a team's copy (item 556), to be built by `kernel/store`, `slice/export` and `slice/restore` first. This branch changes one line of a test there.
- **Left open on packages that these only use.** None bears on addresses, on the words moved or on what is started; each is of a package this branch doesn't change:
  - `kernel/grammar` `ncpfvrevj`: numbers in front matter; its mend also takes a function out of `kernel/record`, which another wave's units hold.
  - `kernel/provenance` `nt24c0r7d`: row 32, the unit of `intake/fetch`'s own.
  - Item 556, the two kinds of a team's copy: `nc81j0dzq`, `nzc2vycb5`, `nth26ce81`, `n4hm1vaqs`, `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`, `neqnpx95g`, `nzk02016z`.
  - Item 543, a member's own cover: `n44x1xgev`, `nqpdcgc5e`.
  - Testing an AI that isn't listed: `nrqxn8dxj`, `ne2r2j8zp`, `njc92xw4h`.
  - `intake/capture`, what a capture answers: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`.
  - `slice/contradiction` `n0febwv3y`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`; `slice/looks` `njkw330j4`; `slice/action` `nrc1mh7ag`; `substrate/norms` `nq7rqpe67`: their own acts and answers.
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`.
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`.
  - `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`.
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`.
  - `substrate/analysis`: `ndr821k2t`, `n6a7ev269`.
  - `substrate/time`: `n7tfaedzg`, `namzcrbh7`, `n6kdt9e6v`, `n800w5111`, `nyxxf5yaz`, `nj4eqstbz`.
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`.

## Left open, and known faults

Nothing is left of this unit, no question was raised, and no fault of what it changes is known.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
