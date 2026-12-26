Once a team's record was put back from a copy, the screens where a member states who gave something, or records an agreement, warn that earlier withdrawals may be missing. A consent in doubt is told, and a member settles it. It builds the screens' part of harvest map §6 item 556 (h) (`j3d8gp`, `5871np`; items 525, 528, 529 and 532), on what `intake/sources`, `intake/inbox` and `intake/source-parts` tell since pull request 692.

**What it does**
- **The warning.** Where `sourcePartStanding` names any copy, one protected text stands by the act, for good: on Add ("I was handed it", "Somebody sent it to me"); on an inbox item, as an agreement is recorded or a knock is moved into the record; on A source, as an agreement is recorded; and on Document, as who gave an arrival is stated. Where the standing can't be read, the screen says so in its place.
- **A consent in doubt,** on A source. It gives the day of the withdrawal, says that nothing is shown or published by the agreement until a member says which holds, and offers the two answers (`settleConsent`), each with a reason. A settled doubt says what was said, by whom, when and why. Once a withdrawal was said to hold, the agreement is ended and no further doubt is asked about.
- **What stayed behind.** An inbox item with `fileStayed` says so, and has neither the safe view nor "Move into the record". What was last said to show a document genuine stands on the source's page and on the document's, or that its words stayed behind and must be said again. A detail or evidence that a closed part may hold is told as that.
- **Hand material to the team** (`ui/entry`) tells everybody alike that a team which moved may not recognize an earlier secret phrase, and what to do then.

**How it was checked**
- `pnpm check` passed on the four packages changed (`ui/intake`, `ui/document`, `ui/entry`, `edge/words`), with ten new tests. `main` has brought in documents alone since, so nothing was run again.
- The changed screens were drawn in Chromium at 1280 and 390 pixels and set beside the drawings. A source wasn't drawn again after the last mends, which changed only sentences there. What was added stands in `docs/engineering/slices/port/ui-drawings.md`.
- A checker read it against the contracts and the canon. Its three findings are mended: an ended agreement still asked about, evidence said not to exist where a closed part may hold it, and lost words on a document told nowhere but on the giver's page.
- The key lists agree with the canon.

**Contract changes, and who must act:** none. The dry run raises no contract notice.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **After a copy was put back, the warning stands where a giver or an agreement is stated, and a consent in doubt is settled on the source's page** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It builds the screens of item [556](556.md) (h). (1) *Reading* of `j3d8gp`: the warning goes by whether any copy was put back, whatever its kind and whatever was opened since, and never ends. *Tradeoff:* it stays once it may no longer be needed. **Bob's answer to `q945n7yqb`, open in the viewer, governs.** (2) *Reading:* on Add it stands for what was handed or sent, not for a download or an account, which state no giver. *Tradeoff:* whoever downloaded what a person put up for them is warned only on the document's page. (3) A doubt names the other source only where the member sees it; otherwise one text covers this source and any other, so nothing tells that a source is hidden. *Tradeoff:* the member isn't told which it is. (4) Document tells that the words showing it genuine stayed behind, and sends the member to the giver's page. *Tradeoff:* one more step. (5) Both screen packages draw the warning for themselves, since neither imports the other. *Tradeoff:* a few lines stand twice. (6) A source's page reads what shows each document genuine one by one. *Tradeoff:* up to 25 small reads as it opens.

**Left open** (`docs/engineering/slices/port/owed/tc-warned.md`)
- claude/tc-screens: choosing a passphrase, opening a part, and what is said on expunging. Until then a source's page says that a closed part holds a detail, and offers no way to open it. No complete copy can be made yet, so nobody meets this.

**Known faults:** none.

**For Bob:** nothing new is asked. `qs50tj6m6`, `qrydrr2dx`, `qk9pwfqd5`, `qmxtm1q7x`, `qkrdzdmzv` and `q945n7yqb` stand open, and nothing here builds what waits for `qs50tj6m6`.

**Notices.** None is met or closed. 91 stand open on the packages changed or on those beneath them, and this branch lands past them (item 533), since it touches none of what they speak of:

<details><summary>Each notice, and why the branch doesn't touch it</summary>

- `ui/entry`: `ndf1hha2g`: Setup is to offer "Confirm the offices", which needs a list of offices with paging. This branch changes only "Hand material to the team" in that package; claude/sn-offices, not yet a pull request, builds it.
- `intake/source-parts`: `nbewfkkmk`: no screen here asks `askForParts`, and nothing on `main` calls it; claude/tc-beneath mends it. Only `sourcePartStanding` is read here.
- `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`: watches, requests and sweeps, whose screens aren't changed.
- `slice/content`: `nnvqx8dy3`: covered copies, which aren't touched.
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`: follows and their lists, which aren't touched.
- `substrate/entities`: `nxztk9rnq`: home addresses and telephone numbers, of which nothing is read or shown anew.
- `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`: what leaves with a copy and is put back, which is the kernel's; the screens only tell it.
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`: questions and their legs, which aren't touched.
- `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`: how documents are read; most are entries whose links alone changed.
- `slice/bias`: `n3nphjad9`: an administrator's power to sign for a complete copy, which no screen here offers.
- `substrate/analysis`: `n0p5n3k54`: calculations.
- `slice/case-facts`: `njmxs004w`, `nce1g47p3`: home addresses, and which escalation acts are public.
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`: contradictions; the page "Two documents in tension" isn't changed.
- `slice/public-read`: `nkj0kn8ec`: an administrator's power to sign for a complete copy.
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`: what is removed from a published edition.
- `slice/network`: `nhznt452y`: what is removed from a published edition, or its deletion.
- `tool/case-checker`: `nq2hqr0zk`: what is removed from a published edition, or its deletion.
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`: litigation holds.
- `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`: drafts, their links, and holds.
- `slice/case-judging`: `ntq7z3j2m`: home addresses.
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`: the docket's entries. `nw64wzkr0`, on a response whose sender's withdrawal waits in the inbox, is judged in the docket, not on the screens changed.
- `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`: the making of a copy, which claude/tc-export builds.
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`: texts that are filed.
- `slice/import`: `nwyam7e8z`: what is removed from a published edition, or its deletion.
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`: registers.
- `slice/restore`: `n049b2t3n`, `neqnpx95g`: the putting back of a copy, which claude/tc-restore builds.
- `substrate/datasets`: `nxshjf5ht`: how an interval is rounded.
- `slice/projects`: `njmekaycm`, `ndqwb1yt1`: the advocacy check, and who is told of a source in an act's words.

</details>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
