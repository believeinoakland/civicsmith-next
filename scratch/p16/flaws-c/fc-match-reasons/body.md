A mend of flaws found on `main` (harvest map §6 items 531, 533 and 557): `n41zqmz2g`, and with it `n07n6945f` and `nt62v39rm`.

**What it does**
- `intake/review`: `cutReviewed` cuts back the reason of a match (`corroborateCopy`) that is a paid result's address and nothing more, in every version held, whoever made the match, whichever side of it the document cut stands on, and whoever sees it. The match stays its maker's. It goes by `cutEdgeWords` of `intake/capture` (new), which passes on to `cutEdgeNotes` of `kernel/record`.
- `intake/review`: the other words that members gave (setting aside, an origin, a link's class, what a batch shares, a suggestion) are cut wherever they are the address cut back and nothing more, whatever document they were given with, unless another's public capture keeps it whole: then only those given with a document cut are (`nt62v39rm`). A match is found by its two documents alone, so an address that is neither's own is refused as its reason; `addressSaid` answers `elsewhere` for it. `cutOwn` of `intake/withholding` also finds an address typed with a space in its host, or that holds a login.
- `kernel/record`: `cutEdgeNotes` takes a bundle that the caller doesn't see, as it did already for the bundle at the other end. One that isn't held stays `bundle_unknown`.
- A reason that no cut reaches is refused where it begins with a web address, as on `main` (`beginsWithAddress`), and now also where spaces are typed in the scheme, beside the dots of the host or between the host and what follows. The one opening: the reason of a match that is either document's own address and nothing more is taken, since the cut reaches it; one with a `#` part isn't, since no address is captured with one. For an act on a document, the address of any document the member sees is refused in a spelling that doesn't read as one too (`addressSaid` of `intake/capture`, new).
- Once an address was cut back, words given anew with the document that begin with what is left of it, in any spelling, and go on are refused, in every act but a signed account: no later cut would reach them.

**How it was checked**
- `pnpm check` of `intake/capture`, `intake/review`, `intake/withholding`, `edge/words`, `kernel/provenance` and `slice/registers` before `main` was merged in, and of `kernel/record`, `intake/review` and `intake/withholding` after `n07n6945f` was mended: none failed. One case of `slice/registers` timed out in a first run and passed in the second.
- New cases: a match's reason, a flag and a setting aside after a cut; the own address with a space in five acts (weighing, releasing, limiting, opening, removing); in `kernel/record`, a cut by a bundle its caller doesn't see. Handing on and retirement go by the same check and have no case of their own.
- After the last change (spaces in an address): `pnpm check` of `kernel/provenance`, `intake/capture`, `intake/review`, `intake/withholding` and `edge/words`: 156 tasks, none failed. One new case, of spaces typed in an address.
- After `main` was merged in (one conflict, a comment of `slice/registers`): `pnpm check` of `edge/words`, `slice/registers`, `intake/capture`, `intake/withholding` and `intake/review`, and the type-check of everything: none failed.
- After the checker's findings were mended: `pnpm check` of `kernel/provenance`, `intake/capture`, `intake/review`, `intake/withholding` and `edge/words`: 157 tasks, none failed. The case of spaces typed in an address holds the spellings it found.
- After `nt62v39rm` was mended: `pnpm check` of `intake/capture`, `intake/review` and `intake/withholding`, with one new case (words given with one document that are another's address); then `main` merged in again, since 686 changed a file changed here, without a conflict, and `pnpm check` of `edge/words`, which both sides changed: none failed.
- After the rule went back to refusing every reason that begins with an address: `pnpm check` of `kernel/provenance`, `intake/capture`, `intake/review`, `intake/withholding`, `edge/words` and `slice/registers`: 164 tasks, none failed. The cases hold the refusals; `kernel/provenance`'s own case is `main`'s again.
- After the second checker's findings were mended: `pnpm check` of `kernel/provenance`, `intake/capture`, `intake/review`, `intake/withholding` and `slice/registers`: 93 tasks, none failed. Two new cases: a `#` part in a match's reason, and other spellings of the longer address after a cut.

**Contract changes** (nobody else must act: the dry run raises no notice)
- `intake/capture` `cutEdgeWords`, `addressSaid`: new. `withdrawLinks`, `WordsMalformed`: comments. Its contract is past 90,000 bytes, taken uncut as was decided.
- `kernel/record` `cutEdgeNotes`: refuses less; its one user, `intake/capture`, is in step here.
- `kernel/provenance` `isSameAddress`, `cutReceiptAddress`: spaces typed in the words are set aside; a comment. `beginsWithAddress`: more spellings, said in its comment. `isCutBack`: compares paths however they are encoded, as its comment says already.
- `intake/review` `cutReviewed` reaches words given with any document; `corroborateCopy` takes an address alone that is either document's own, which it refused. Must act: none.
- Comment alone: `intake/withholding` `cutPaidAddress`.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **A reason that is a paid result's address alone is cut back in a match, and refused where no cut reaches** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For the notices `n41zqmz2g` and `n07n6945f`; it corrects item 694, part (4). (1) The reason of a match is cut in every version, whoever sees either document, and stays its maker's; other words kept by `intake/review` are cut whatever document they were given with. *Tradeoff:* a match's reason that is some third page's address is refused, as a match is found by its two documents alone; and the package that owns the documents answers for the act, since the record no longer asks whether the caller sees the one named. (2) Where nothing can cut a reason, one that begins with an address is refused, as before; so is a match's, but for the address of one of its two documents and nothing more. *Tradeoff:* an honest sentence that begins with a link is refused, a match's too, and the member puts a word before it; for no program tells it from an address with a searched name in it. (3) The record takes only a shorter note, so a reason typed without "https://" keeps its own spelling, cut as far as the shorter address goes. (4) After a cut, words given with the document that begin with what is left of its address and go on are refused in every act but a signed account, since what goes on may be what was cut off. *Tradeoff:* the member puts a word before it.

**Left open, as on `main`:** `n0bhe129h` (`changeState` of `kernel/record`): nothing cuts the reasons that the record keeps of a state, a limit or a removal. This doesn't widen it. Without a scheme, a space within a word of the host is read as a word before an address ("See example.com/x"), and is taken where the member sees no document at it, as on `main`.

**For Bob:** `q4qrhvshn`, on `pv4be6`, says that its option 1 was decided; what is built is its option 3. A text that says so, to take its place, is written for whoever lands this to raise. `qy0j95h3k`, open on the same entry, asks of signed accounts, which this leaves as they are.

**Notices**
- Met: `n41zqmz2g` (with what claude/fc-edge-notes left of it), `n07n6945f`, `nt62v39rm`.
- Passed by, on packages changed here, in what this doesn't touch: `nfbztdag1` (the clock of the cases); `n95s96ker` (suggestions sent twice); `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5` (the two kinds of a team's copy); `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4` (`slice/registers`, whose wave 9 meets them).
- Passed by, on packages that these only use, in acts and reads that this doesn't touch:
  - `kernel/record-declared`: `n2jkf3f68`
  - `found/formats`: `nzqtje306`
  - `slice/public-read`: `njxj772mg`
  - `tool/case-checker`: `nq2hqr0zk`
  - `found/reading`: `nwb4c9mzn`
  - `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
  - `kernel/work`: `n2xa5vkyr`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
  - `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`
  - `slice/case-facts`: `njmxs004w`, `nce1g47p3`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/content`: `nnvqx8dy3`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`
  - `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`
  - `slice/network`: `nhznt452y`
  - `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`
  - `slice/publication`: `n2vk7fsz0`
  - `slice/restore`: `n049b2t3n`, `neqnpx95g`
  - `substrate/datasets`: `nxshjf5ht`
  - `substrate/entities`: `nxztk9rnq`
  - `found/jurisdictions`: `nkm9b30wj`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn

🤖 Generated with [Claude Code](https://claude.com/claude-code)
