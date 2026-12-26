**What it does.** A rendering of an export's money (`takeRendering` of `slice/export`: FollowTheMoney, OCDS, the fiscal data package) says of every figure how settled its source calls it (`qgypzy`), so that none is taken for final because nothing was said.

- In the item's own extension field beside the figure: the standing's name; for partial, preliminary, final and amended the source's words and the passage they stand in, which is left out where they stand in the fact's own row; for undetermined, why. No field of a standard is filled by it.
- In the fiscal data package: the columns `standing`, `standing_why`, `standing_words` and `standing_passage`.
- Words of a standing that hold a digit of any script are left out, since they may be an address or a phone number (`vkn739`), and named once for each fact and part as `standing_in_words`. The standing and its passage stay. `edge/words` has the sentence.
- The head of the contract of `slice/web-search` says that what a run keeps of a search is `slice/run-web`'s.

**How it was checked.** `pnpm check packages/slice/export packages/edge/words` passes , and `packages/edge/words` again with main merged in; biome is clean; the key lists are the canon's; `ui/settings`, which uses `RenderingWithheld`, type-checks. No case was added: the case on money and the one on what is withheld now say what comes of a standing with words, of one whose words hold a digit, and of none, in the three formats.

**Contract changes, with who must act.**
- `slice/export` `RenderingWithheld` -> none: the new value `standing_in_words` has its sentence in `edge/words` here.
- `slice/web-search`: its head alone, no item.

**Decisions** (for a harvest map §6 item; decided by a session under Bob's delegation, items 208 and 243; none of it Bob's words).

> **How settled a figure is goes out with every rendering of money.** In `slice/export` and `edge/words`, for `qgypzy` and `wj58gn`. (1) A fact's standing stands beside its figure in every format that states a fact, always, undetermined with why. (2) No field of FollowTheMoney or OCDS is filled by it, since neither has one: it stands in the item's extension field, and in the fiscal data package in four columns, the passage as text, as the citation is. *Tradeoff:* a reader who knows only the standard doesn't see it. (3) *Reading* of `vkn739`: the source's words are held to the rule of a line's title, so words with a digit of any script are left out and named, `standing_in_words`. `substrate/money` refuses an address or a phone number in what a member says of one fact, but nobody judges the words of a whole table's standing today. *Tradeoff:* harmless words go too, as "as of June 30, 2026"; the standing's name and the passage stay, by which they are read in the document. (4) The words are left out here even once the packages beneath refuse such words, so that what was kept before is held to it too.
>
> Nothing to fold.

**Notices this closes.**
- `naz9bv97g` (`slice/export`): the standing is rendered, with its words.
- `nj0148ar6` (`slice/web-search`): the head names `slice/run-web`.
- `n7gkjtvqd` (`slice/export`): `isReason` refuses a reason that begins with a web address already, for signing, withdrawing and beginning.
- `nwe6d16ph` (`intake/gathering`), `nddaazns5` (`slice/steps`), `nc3byb4dm` (`slice/web-search`): no table of theirs that travels holds any of the four kinds of words that item 753 names.
- `nnee2szcs` (`slice/web-search`): what an administrator may do with search engines is as it was.
- `nc1veya21`, `nnsvmeckh` (`slice/standing-acts`): a sweep's passing over is built in `slice/sweeps`, a portal's list in `slice/follow-readings`; this package knows no find and no list.
- `n7ssp72g3` (`ui/entry`): the doorbell already says, to everybody alike, that a team that moved may not recognize a secret from before, or not yet; every failure gets the same answer.

**Not met here:** `n7nr4k4zp` (`each` of `ui/shell`). #817, merged while this branch was being made, says in the comment both things that the notice asks for, and closes it, so this branch leaves `ui/shell` alone.

**Notices it lands past** (item 533), each on a package this branch only uses, through its codes in `edge/words`, and none touched here:
- Addresses and phone numbers taken from a source: `n610djqsb` and `nppw6xk5n` (what a figure's or a table's standing is said in; the unit cw-1), `ntrh36ef9` (a declared table's cells; needs a design first).
- Home addresses, phone numbers and photos in what is published: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`, `nh4r66rgp`, `nn0bvdwv0`, `nht6agymd`, `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `nmkxs8sep`, `nwmx1y059`, `nzp6r9we3`.
- `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`.
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`.
- The docket and court orders: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nftkqxdkn`, `nhznt452y`. Litigation holds: `nrc1mh7ag`, `nneeqyyyj`. Determinations: `np71q4whx`. An administrator's page: `nkj0kn8ec`. Projects: `ndqwb1yt1`. Marking a question: `n5pfr92cg`.

**Left open.** Nothing in this unit. **Known faults.** None in what this branch changes. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
