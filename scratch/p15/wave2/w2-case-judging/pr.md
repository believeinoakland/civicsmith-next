`slice/case-judging` now holds what judges a published case: the check of a sentence, the publication checks, which records a case names, a passage in a text, and the case file. The code moved up out of `slice/case-document`, which passes none of it on. Wave 2 of the splits (harvest map §6 items 525, 528, 529, 531 to 533).

## What it does

- Ten modules moved whole. `shape.ts` and `visible.ts` are copied cut down, `json.ts` and `outcome.ts` whole. The contract is its paper, but for the comments below.
- Faults of the moved code that are mended:
  - In "$2 to 3 million" the scale that the range lends its first figure went to every figure of the sentence written alike.
  - A claim denied in another tense passed (`has not voted` against `voted`), as did irregular verbs (`did not rise` against `rose`).
  - An hour in words, or in four digits after a day with no year, wasn't told. Nor was one in some of the team's own texts, such as why a norm binds, a bias statement or a method note.
- `tool/case-checker`'s published specification now says what a time of day in words is, which of the publisher's words are judged for the hour, and what only a reader can judge. It also says that a claim is denied in any tense.
- Comments in six other packages name the new holder.
- `edge/words`: the words of these codes stay among those that a stranger's page begins with, as they were under `slice/case-document`.

## How it was checked

- A blind check of the contract against the code. What it found is mended, with tests.
- `pnpm check packages/slice/case-judging` after the last change to its code: 0 failed.
- `test/specification.test.ts` of `tool/case-checker` after its text changed: 6 passed.
- After the merge of `main`, which had two conflicts, both in lists: `pnpm typecheck`, 0 failed; `pnpm check` of `packages/app/plane`, `packages/edge/words` and `packages/tool/case-checker`, 0 failed. The canon's key lists are up to date, and the dry run raises no contract notice.

One old assertion is reversed. The hour test expected no fault for "It was in our hands that evening" and now expects one, since the contract says "tells the hour ... or narrows it". `that day` is the case that passes.

## Contract changes, and who must act

The full list is under "Must act" in `docs/engineering/slices/port/owed/w2-case-judging.md`.

- `slice/case-document` drops the 34 items that moved. Their users have taken them from `slice/case-judging` since the new names. Nobody must act: the one comment that still named the old holder, in `src/earned.ts` of `slice/inquiry`, is mended here.
- `slice/case-judging`: `DocumentCheck` (`hour_told`) and `SentenceContradicted` say more in their comments. Nobody must act: the checker's specification is mended here.
- `slice/publication`, `slice/filings`, `slice/determinations`, `slice/case-preparation`, `slice/case-signing`, `tool/case-checker`: comments alone. Nobody must act.

## Technical decisions (text for a harvest map §6 item)

> **What judges a case stands apart from the case (technical).** `slice/case-judging` holds the checks and the case file, moved out of `slice/case-document`, which passes nothing on. What the contract left open is settled so:
> (1) A claim is denied in any tense, and forms of `be` and of `have` are each one word; but what will or would be denies nothing of what was. Otherwise "will not vote" would be refused for good against "voted", which the record doesn't contradict.
> (2) A time of day in words is one by a clock, an hour, or a part of the day. An hour cited bears out its part of the day, never the reverse.
> (3) Four digits after a day that may be its year (1900 to 2199) are read as the year, and that is left to a reader, as is a time told in another way (`just after lunch`).
> (4) `JUDGED` lists every moment of a case, so a field added to a case doesn't compile until someone says whether its instant is judged.
> Main tradeoff: more words trip `hour_told`. "About 2 on March 9", where the 2 counts something, is refused, though only in a case with an unnamed source of that day; and words the record already holds can't be reworded in the draft. We took that over telling the hour a source came. Readings, not Bob's words: all four.

## Left open

- `test/support.ts` stands in both packages, about 1,150 lines each.
- The words of these codes have the key `case-judging` now.
- `slice/case-document`'s contract is 75,036 bytes, 36 over the line at which a contract takes two checkers.
- The tests cover each kind of text judged for the hour, not every field: a determination's accepted work and the other parts of a method note share the code.

Known faults of this unit: none.
Questions for Bob: none.

## Notices

**Met, and closed by this pull request:** `n10zrm18g` `n2d2fb95g` `n5dc8mptq` `nd7xnfgpt` `nj26dz33w` `nm81tr3aq` `npfy5mjbp` `nx72d91rf` (slice/case-judging: the split's own, and the code now stands where they say).

**Landed past, on packages the branch changes, none of them on what it changes there:**

- `nacsc5zn1` `n2vk7fsz0` `n3vg8j359` `nsge677kq` `n66wnxbqy` `n8a83rg7f` `ne355a6s9` (slice/case-document, slice/publication, slice/inquiry): what a court order reaches and the note it leaves, item 559, built with `slice/publication`'s own unit in wave 5. What a later edition says in the place of something withheld is as it was.
- `n2ajsad55` `npkpqvx27` `nmywcqzx0` `ny5y1n583` `njqy49t7d` `n87qzr6va` `ndjefycm8` `ne3wdazfm` (app/plane, slice/publication, slice/filings, slice/determinations, slice/case-preparation, slice/case-signing, slice/inquiry): the two kinds of a team's copy, item 556. The branch touches no table and nothing of an export.
- `slice/filings`: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`; `slice/determinations`: `nvw7c5mk3` `ndts44z8h` `nypm2pjmx` `nq9f05t57` `na7x9y2ym` `n307xd1gf` `nm3wfs70r` `nh8xqa8bv`; `slice/case-preparation`: `nhg82s7ke` `nrqwadcb6` `n6h98r47s` `n1psj4xka` `npg7vb2t8` `ncq1cdkmv` `n1ns85q53` `nq3g8n7s6` `nxvmjcb0z`; `slice/case-signing`: `nczn60sdx` `nfkf51p9g` `n83t174zr`. Only comments of these contracts change here. They have no code yet, and their own contract jobs mend them.
- `slice/inquiry`: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae`. One comment changes here; wave 8 mends them.

**Landed past, on packages that `app/plane` and `edge/words` only use, and that the branch doesn't change:**

- Court orders: `njxj772mg` `ne7b6y98g` `nhznt452y` (slice/public-read, slice/docket, slice/network).
- The two kinds of a team's copy: `nth26ce81` `n4hm1vaqs` `nc81j0dzq` `nzc2vycb5` `n3vnae3ns` `ng9whkjat` `nmdz5sztv` `neqnpx95g` `nzk02016z` (kernel/store, intake/sources, kernel/provenance, slice/export, slice/restore).
- Capture, fetch, looks and provenance: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx` `n5maxxv4s` `njkw330j4` `nt24c0r7d`.
- Actions, contradictions and the docket: `nrc1mh7ag` `n0febwv3y` `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb`.
- Following: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p`. Registers: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y`.
- Due dates and deadline rules: `n5jmgdzwd` `n7j9tkp30` `n1f8brdc2`.
- Substrate: `ndr821k2t` `n6a7ev269` `nq7rqpe67` `n6kdt9e6v` `nyxxf5yaz` `nj4eqstbz` `n7w8yvbcx`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
