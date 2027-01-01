One unit of wave 5 of the splits (harvest map §6 items 525, 528, 529, 532, 556, 559 and 606; `docs/engineering/slices/splits/ORDER.md`), the last landing of the published record's two pieces, after #676 and #686. What is owed stands in `docs/engineering/slices/port/owed/w5-removed-shown.md`.

## What it does

- **An edition says what was taken from it and why**: which document, sentence or file a court order reached, what the order did, and the reason its docket entry gives, on the edition's page and in the thing's own place. A file that a deletion or an order took isn't offered, and the files a check of the case will miss are listed.
- **Whoever would build on such an edition is told** that something was taken, that its conclusions weren't changed, and which later edition to rely on instead. An edition named beside another case's finding, or in a list, carries the marks too.
- **A withdrawn response has its entry on the docket**, `response_withdrawn`, in fixed words. Nobody places one until wave 10's docket does.
- **In a copy put back**, every page about a case whose numbers no owner has settled says that something later may be missing. A published file says it in the header `civicsmith-later-missing`, and the team's front page says it beside the case.
- `slice/public-docket`, `slice/publication`, `slice/public-read`, `ui/published` and `edge/words` hold it; `app/plane` and `ui/entry` are brought into step.

## How it was checked

- `pnpm check` passed whole on `slice/publication` when its code was last changed, on `ui/entry` with its change, and on `slice/public-docket`, `slice/public-read`, `ui/published`, `edge/words` and `app/plane` after #684 and the last code of #686 were merged in. All packages type-check; Biome and `canon package-keys --check` are clean.
- Two checkers who wrote none of it read it. What they found is mended with a test, but for three findings that were rejected, with the reasons: that a stamp gives the fingerprint of a document an order names (its contract promises that, and the signed entry states it publicly); that the list of cases should say when the copy was put back (no contract promises it); and one on who edits `OWED.md`.
- The screens were looked at in Chromium at 1,200 and 390 pixels before the checkers' findings were mended; what changed there since is words, one mark and one sentence, not drawn again.
- Not tested: a pulled page whose `removed` names a wrong later edition that is itself listed; the words for an edition reached only through what it repeats, once the order has ended.

## Contract changes, and who must act

- `slice/public-read` `CasePage`, `CasesPage`, `DocketPage`, `LaterMissing`, `readPulledPage` -> `slice/import`: tell a team that would build on an edition what was taken and why, that its conclusions weren't changed, which later one to rely on, which documents and files are gone, and that the publisher's copy may lack something later.
- `slice/public-docket` `EntryBody`, `Stamp` -> `slice/import`: read `response_withdrawn` as an entry that moves nothing, and an order's `why`.
- `slice/publication` `removedFrom` -> `slice/inquiry`: tell a member whose question rests on a published finding that something was taken from that edition; today a destroyed document isn't told of there.
- `slice/publication` `removedFrom` -> `slice/case-drafts`: tell it as `before` of `readDraft`, as its paper has it.
- Everything else of the three, and of `app/plane` -> none: users are brought into step here, or meet nothing new.

## Technical decisions, for harvest map §6

> **What was taken from a published edition is told in its place, and a copy put back says what it may lack** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It builds the note and the telling of item 559. (1) *Reading* of `9gnsh8`: the next edition to rely on is the first later one from which nothing at all was taken. *Tradeoff:* one with a single sentence withheld isn't recommended, though it may serve. (2) A document is found among an edition's by asking after its own files, whichever part or form the order names; of several orders the first placed is named there, and the stamps name all. (3) A pulled page's `removed` is worked out again from its own stamps and list, and any difference is refused. (4) `laterMissing`, `putBackAt`, `documentsTaken` and `removed` join the format `civicsmith-public/1` in place, since nothing is installed (item 372 (6)). (5) *Reading*, asked as `qpbfggyy6`: a case whose numbers aren't settled stays readable, with one sentence that something later may be missing and since when. *Tradeoff:* strangers learn the day of a restore. (6) Meanwhile a file's tag differs from its digest, so whoever holds the file is told, and the door says it in a header, since the bytes can't. *Tradeoff:* a browser doesn't show a header; the pages do. (7) A withdrawn response's words are fixed, so no order over the same words reaches them.

## Left open

- For Bob, all raised earlier and still open: `qpbfggyy6`, what readers see of a published case in a copy put back (built as recommended, option 1); `qd8st048v`, who else is told of a removed document; `q9v5vr4zg` and `qpqcgvm6k`, on item 606. None is new.
- `slice/docket-signing` and `slice/docket` (wave 10): what makes `response_withdrawn` owed, who places it, and what the form for a response says beforehand. An owner's act that lifts a refusal is there too.
- `slice/import` (wave 9): the telling above, the last of what `wp95fe` says isn't built for whoever would build on an edition.
- `slice/public-docket`'s contract is 94,413 bytes, past the 90,000 its paper kept to and under 100 KB.
- Known faults: none.

## Notices

Closed by this pull request: `n2vk7fsz0`, `n3vg8j359`, `npjqhxfv2`, `njxj772mg`, `n91sf3k3j`, `njctvzff1`; `nw7mkjnss`, whose note and telling are built here (the act that lifts a refusal is `slice/docket-signing`'s); and `ncgp2ecx8`, which asks nothing: `slice/public-read` has no table of a source's.

Passed by, each for the reason given:
- `nacsc5zn1`, `npm2gc6pc`, `nwyam7e8z`, `nq2hqr0zk`, `nhznt452y` (`slice/case-document`, `slice/import`, `tool/case-checker`, `slice/network`): items 559 and 606 as importers and the case's own format meet them; their own jobs, in packages this doesn't change.
- `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep` (`slice/docket`): wave 10, which writes it anew; only its public entries are shown here.
- `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `n049b2t3n`, `neqnpx95g`, `nc81j0dzq`, `nzc2vycb5`: the two kinds of a team's copy; this says only what a published case may lack in one put back.
- On packages that are only used, in acts and reads this doesn't touch, most of them named only because `edge/words` uses every package with codes: `slice/case-facts` `njmxs004w`, `nce1g47p3`; `slice/case-judging` `ntq7z3j2m`; `slice/case-drafts` `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`; `found/formats` `nzqtje306`; `found/reading` `nwb4c9mzn`; `intake/acquisition` `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`; `intake/review` `n95s96ker`, `nt62v39rm`; `slice/action` `nrc1mh7ag`, `nneeqyyyj`; `slice/content` `nnvqx8dy3`; `slice/contradiction` `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`; `slice/filings` `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`; `slice/following` `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`; `slice/inquiry` `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`; `slice/operations` `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`; `slice/registers` `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`; `substrate/datasets` `nxshjf5ht`; `substrate/entities` `nxztk9rnq`; `slice/projects` `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
