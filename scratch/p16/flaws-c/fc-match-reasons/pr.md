A mend of flaws found on `main` (harvest map §6 items 531, 533 and 557): `n41zqmz2g`, and with it `n07n6945f`.

**What it does**
- `intake/review`: `cutReviewed` cuts back the reason of a match (`corroborateCopy`) that is a paid result's address and nothing more, in every version held, whoever made the match, whichever side of it the document cut stands on, and whoever sees it. The match stays its maker's. It goes by `cutEdgeWords` of `intake/capture` (new), which passes on to `cutEdgeNotes` of `kernel/record`.
- `kernel/record`: `cutEdgeNotes` takes a bundle that the caller doesn't see, as it did already for the bundle at the other end. One that isn't held stays `bundle_unknown`.
- `intake/capture`, `intake/review`, `intake/withholding`, `slice/registers`: a reason that no cut reaches is refused only where it is a web address and nothing more. One with a space in its query is such an address too, unless it closes as a sentence does; any other is taken, whatever it begins with. For an act on a document, that document's own address, or that of another document the member sees, is refused with a space typed in it too (`addressSaid` of `intake/capture`, new). `edge/words` says the same.
- Once an address was cut back, words given anew with the document that are what was cut off it are refused, a match's reason among them, since no later cut would reach them.

**How it was checked**
- `pnpm check` of `intake/capture`, `intake/review`, `intake/withholding`, `edge/words`, `kernel/provenance` and `slice/registers` before `main` was merged in, and of `kernel/record`, `intake/review` and `intake/withholding` after `n07n6945f` was mended: none failed. One case of `slice/registers` timed out in a first run and passed in the second.
- New cases: a match's reason, a flag and a setting aside after a cut; the own address with a space in five acts (weighing, releasing, limiting, opening, removing); in `kernel/record`, a cut by a bundle its caller doesn't see. Handing on and retirement go by the same check and have no case of their own.
- After the last change (spaces in an address): `pnpm check` of `kernel/provenance`, `intake/capture`, `intake/review`, `intake/withholding` and `edge/words`: 156 tasks, none failed. One new case, of spaces typed in an address.
- <AFTER THE MERGE OF MAIN: what was run>

**Contract changes** (nobody else must act: the dry run raises no notice)
- `intake/capture` `cutEdgeWords`, `addressSaid`: new. `withdrawLinks`, `WordsMalformed`: comments. Its contract is past 90,000 bytes, taken uncut as was decided.
- `kernel/record` `cutEdgeNotes`: refuses less; its one user, `intake/capture`, is in step here.
- `kernel/provenance` `beginsWithAddress` is now `isAddressAlone`, and narrower; its four users are in step here.
- Comments alone: `intake/review` `cutReviewed`, `corroborateCopy`; `intake/withholding` `cutPaidAddress`; `slice/registers` `removeRow`, `expungeRegisterWords`.

**Technical decisions**, as the text of a harvest map §6 item (its number is the discussion session's to give):

> **A reason that is a paid result's address alone is cut back in a match, and refused where no cut reaches** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). For the notices `n41zqmz2g` and `n07n6945f`; it corrects item 694, part (4). (1) The reason of a match is cut in every version, whoever sees either document, and stays its maker's. *Tradeoff:* the package that owns the documents answers for the act, since the record no longer asks whether the caller sees the one named. (2) Where nothing can cut a reason, one that is an address and nothing more is refused; one with other words is taken. A space in the query doesn't make it a sentence unless it closes as one (`.`, `?`, `!`). *Tradeoff:* a sentence that begins with an address with a query and has no closing stop is refused, and the member gives the words first; an address with a space in its path is caught only where a document the member sees stands at it (`n0bhe129h`; asked of Bob as `qrfn5ddzx`). (3) The record takes only a shorter note, so a reason typed without "https://" keeps its own spelling, cut as far as the shorter address goes. (4) *Reading:* after a cut, an address alone that goes on past the one kept is refused even if it names another page there, since the two can't be told apart. *Tradeoff:* the member adds a word.

**Known fault**
- `n0bhe129h` (`changeState` of `kernel/record`), mended here but for two spellings, and left open for them: an address with a space in its *path* that no document the member sees stands at, or that was cut back already (in `slice/registers`, any such address); and one with a space in its query that closes with a full stop ("?q=Acme Inc."). Neither can be told from a sentence. What ends them is a cut of those reasons, in the record and in four packages.

**Raised for Bob:** `qrfn5ddzx`, on `pv4be6`: may a reason be a web address and nothing else where nothing could take it out later? Decided meanwhile by the recommendation. Its first option has changed since it was raised, as the unit's page says. `qy0j95h3k`, open on the same entry, asks of signed accounts, which this leaves as they are.

**Notices**
- Met: `n41zqmz2g` (with what claude/fc-edge-notes left of it), `n07n6945f`.
- Passed by, on packages changed here, in what this doesn't touch: `nfbztdag1` (the clock of the cases); `n95s96ker` (suggestions sent twice); `n317q9hgw`, `nc81j0dzq`, `nzc2vycb5` (the two kinds of a team's copy); `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4` (`slice/registers`, whose wave 9 meets them).
- Passed by, on packages that these only use, in acts and reads that this doesn't touch:
  - `kernel/record-declared`: `n2jkf3f68`
  - `found/formats`: `nzqtje306`
  - `slice/public-read`: `njxj772mg`, `nacj7yq2f`
  - `tool/case-checker`: `nq2hqr0zk`
  - `found/reading`: `nwb4c9mzn`
  - `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
  - `intake/sources`: `n4hm1vaqs`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
  - `slice/case-drafts`: `ny036h6wr`, `nhaf189te`, `n4wt9zenx`, `nk27zmq85`
  - `slice/case-facts`: `njmxs004w`, `nce1g47p3`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/content`: `nnvqx8dy3`
  - `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `nvjy63jwf`, `n8r6sp0a0`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`
  - `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`
  - `slice/network`: `nhznt452y`
  - `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`
  - `slice/publication`: `n2vk7fsz0`, `njm2e91yz`, `n7h0qgxn4`
  - `slice/restore`: `n049b2t3n`, `neqnpx95g`
  - `substrate/datasets`: `nxshjf5ht`
  - `substrate/entities`: `nxztk9rnq`
  - `substrate/time`: `n49dy1pnm`, `ntb2da31w`
  - `found/jurisdictions`: `nkm9b30wj`
  - `slice/projects`: `njmekaycm`, `ndqwb1yt1`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
