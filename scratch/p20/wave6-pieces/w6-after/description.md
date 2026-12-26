What the landing of wave 6 newly tells (that a place was read in part or not at all, that a comparison can't be settled, what a transcription costs) is now taken by the packages that use it.

## What it does

- `slice/find`: a held passage of which nothing was read is `untold`, never said to be the same as when it was picked. An agenda's item is found and opened at its place, that words were left out is passed on, and things of one name at one place have keys of their own.
- `slice/content`: a page nobody read, or a region of one, is refused as not read (`place_without_text`, `reason`). Any other place without text is accepted; where something in it was not read, it says so (`not_read`). `readInPart` says that more may stand at a place than is shown.
- `slice/contradiction`: a side whose words can't be given is judged by nobody. What is given in part says so to the judge and on the screen. A judgment of no conflict on text read in part leaves its pair `not_judged`, and gives way to one given once all is read.
- `slice/operations`: an `undetermined` version confirms nothing. It is compared anew at every look and flagged once. A changed version served after a flagged removal is flagged again, and its document written `modified`.
- `ui/document`: what a transcription is estimated to cost, and which AI receives the pictures, stand before the act.
- `ui/find`: an item whose words were cut says so, and a cited passage says that more may stand at its place than was read.
- `edge/words`: the words of all this.

## How it was checked

`pnpm check` passed for `slice/find`, `slice/content`, `slice/contradiction`, `slice/operations`, `ui/document`, `ui/find` and `edge/words`; after `claude/w6-family` and main (as of 714) were merged in, again for `edge/words`, `slice/content` and `slice/find`, the ones both sides changed; and after main as of 719 and 720, for `edge/words`, the only one both changed since. The rest is `ci`'s.

No test shows: a thing whose key is `null`; a version first `undetermined` and later judged `changed`; a pair judged anew once all its text is read (no engine reads a picture in those tests); the two new lines of `ui/find`, which weren't looked at on a screen either.

## Contract changes, and who must act

- `slice/find` `FoundAs`, `FoundHere`, `HeldNow`, `PassageHit`, `PassagePart`: comments alone. None.
- `slice/content` `Content`, `ContentShown`, `WordsAbsent`: new `readInPart` and `not_read`. `PlaceWithoutText`, `Survival`, `SurvivalUntold`: words. None: `edge/words`, `ui/document`, `ui/find` and `slice/contradiction` are in step here.
- `slice/contradiction` `SideShown`, `JudgedSide`, `KeyReport`, `JudgedNoConflict`, `PairToJudge` (`through` may be `null`, new `throughInPart`): none. `slice/contradiction-acts` passes them on as they are; its pieces of wave 9 must keep them, though the papers lack them.
- `slice/operations` `Look`, `FoundChanged`: words. None.

## Technical decisions (for harvest map §6; the number is still to be given)

**What was not read of a text is told wherever it is found, cited, compared or watched** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A region of a page nobody read is refused as the page is. *Tradeoff:* the member types it, or has it read, first. (2) A blank PDF page is refused as not read where the file lost text that nobody can place. *Tradeoff:* a page that is truly blank can't be cited there. (3) The judge's instructions say what was read in part, so their digest is another. *Tradeoff:* a measurement under the old text wouldn't count; none is known. (4) A pair judged no conflict on part of a text isn't judged again by the machine until all is read. *Tradeoff:* it stands as `not_judged` meanwhile; a member may still say that it conflicts. (5) An earlier partial judgment is kept beside the whole one and not counted; its reason can still be expunged. (6) An `undetermined` version is compared at every look. *Tradeoff:* work repeated, and several in a row raise one item, of the first. (7) `readInPart` asks `intake/text` once more for each piece shown. *Tradeoff:* one more read for each. (8) An AI the list lacks is shown by its id.

## Left open

- `docs/engineering/slices/port/owed/w6-after.md`, "Owes": `slice/following`'s `dependsOn` (wave 8), `test/workers/time.ts` of `slice/content` (wave 7), and the fields the papers of wave 9 lack.
- Questions for Bob: none.
- Known faults of this unit: none.

## Notices

Met here: `nvjy63jwf`, and those the landing of `claude/w6-family` (719) raised: `nfgxbry0v`, `nwda3z5q4`, `nyq7p02hf` (`slice/find`), `ne8pzs6jk`, `nxkc230xv` (`slice/content`), `n2y8f7w0s` (`slice/contradiction`), `ngdqjgg7v` (`slice/operations`), `np8c1p4rh` (`ui/document`).

Passed by, since the branch doesn't touch what they are on:

- `slice/content` `nnvqx8dy3`; `slice/operations` `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`: writes after a wait, and standing acts, mended in wave 7.
- `slice/contradiction` `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`: hidden runs and expunged observations, wave 9.
- `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `nd2ht9d8p`, `nnak31929`: item 714, how figures differ in standing.
- `n9n9mf0br` (item 715, what is listed and not brought in), `n3a0ys94d` (an administrator's powers), `n34zwv923` (item 716, a standing act is stopped, never removed).
- `ui/find` `n8069cb71`, `ny06faz37`: item 713, public registers.
- `n2atpcpzj`, `nr2m970fa`: package entries reworded alone.

On packages this one only uses, none of them on what was not read of a text or what a transcription costs:

- Flaws, each with its own package's next job: `kernel/record` `n0bhe129h`; `intake/source-parts` `n16rq51sf`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`; `slice/following` `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv` (a file held from use when it was looked at), `npsqh258p`, `nm7bt8c7x`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`; `slice/action` `nrc1mh7ag`; `slice/docket` `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`; `slice/projects` `ndqwb1yt1`.
- How figures count as one (item 714): `substrate/money` `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`.
- A team's copy (item 556): `nzc2vycb5`, `n049b2t3n`, `neqnpx95g`. An administrator's powers: `nkj0kn8ec`.
- Public registers (item 713): `ncayvgnvg`, `nkd028mj3`, `ns51gq5c6`.
- What must go from a published case: `nq2hqr0zk`, `nacsc5zn1`, `npm2gc6pc`, `ne7b6y98g`, `nwyam7e8z`, `nhznt452y`.
- What a litigation hold covers `nneeqyyyj`; a rule that didn't apply (item 717) `np71q4whx`, `n04wdshqh`; streets in dockets `nmkxs8sep`; entries reworded for the splits `n5vtqatjy`, `njmekaycm`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
