Mends one flaw in three packages: refusals whose contracts promise a detail that no caller got (`ktanx7`). Bob's plan, harvest map §6 items 531 and 533.

## What it does

A refusal now tells, as `facts` that reach the op's caller:

- **`substrate/ties`.** `TextMalformed`: which text (why two things are connected, a reason, a theme's name or test, the note of a placement), and of one over its limit its size and the limit.
- **`substrate/judgments`.** `NotAJudgment`: which of the norms named is no judgment (what a link starts from, the earlier decision, the later one or both, the decision asked of). `TreatmentPathRefused`: whether a part was named where none may be, or is missing.
- **`substrate/interest-checks`.** `TextMalformed`: which text, its size and the limit. `VocabularyUnknown`: which word of the condition, and in which of its two ends.
- **Found in looking for the like.** Judgments' own `TextMalformed` (a proceeding's number, label or reason; the text checked for citations) told nothing: it tells the same as the others. What the norms core's refusals tell of a link or a treatment (`DetailRefused`, `RelationEndsRefused`, `TextMalformed`) was dropped on the way up: judgments passes it on.
- **`edge/words`.** Words for each of these codes, as the screens call them where one asks for it. No new name of a fact.

A text over its limit is never told, only its size. A norm is called no judgment only where the call may see it; one it may not see is refused `norm_unknown`, as before.

The `CLAUDE.md` of `substrate/ties` now names `kernel/passages` as the one that judges a passage and gives `standsOutside`.

## How it was checked

One new case a package walks these refusals through the ops and reads the facts as a caller gets them. No assertion of before was changed. `pnpm check` on the four packages: ties, judgments and `edge/words` passed. In interest-checks one old case ("however much is held of one person...") failed with "Durable Object storage operation exceeded timeout" while other work kept this machine at a load of about 20 on four processors, and the package passed whole on the next run, with no code changed but main merged in. Biome is clean. No key list is out of date.

## Contract changes

None. `canon merged --dry-run` would raise no notice. Must act: none.

## Decisions, as the text of a §6 item

**What a refusal of ties, of judgments or of an interest check tells** (technical, decided by the unit `facts-2` under Bob's delegation). A field and a reason go as codes of the package, worded in `edge/words`. The first text at fault is told, not all, so that the size and the limit belong to one text; of a treatment whose two decisions are both no judgment, both are told, since neither has a figure. The norm that is no judgment is told by the place it was given in and not by its id: the member chose it there, and the tradeoff is that a caller who wants the id reads it from what it sent. Which word of a check's condition is off its list is told by one code for the end and the word together (`from_line`, `to_sector`), since a fact for the end alone would need a name that means the same in every op; the tradeoff is ten codes where five and two would do. The word given is not repeated. A judgment's text is sized in characters, as its limit counts them, and a text of ties or of a check in UTF-16 units, as theirs do. As in `facts-1`, the words of these codes are listed by their text in `Met` of `edge/words`, so the compiler doesn't hold them to the packages.

## Left open

No question for Bob, and no known fault of what this branch changes.

## Notices

Met: `nbkrbrtgg`, `ne9r878gq`, `n2hg4t53r`, `nc2gmjbnz` (judgments' part of what the norms core tells), `n0jwfgb8y` (the `CLAUDE.md` of ties).

They ask nothing of the code: `n897bawk1` (ties' tables are no source's, and travel as before), `npt2kg3zx` (neither the contract nor the code speaks of a run that did not read everything).

Still open on a package the branch changes: `nawcfdas3`, on `substrate/ties`. Its `CLAUDE.md` is brought into step here; one name in the comment of `connectionsResting` is left (`kernel/record` for `kernel/passages`), because this unit was to change no contract, a comment included.

Others that `canon notices --below` names. The branch touches none: each asks something of the package it stands on, which this branch only uses, or `edge/words` only words, and none bears on what a refusal of these packages tells.

- `substrate/entities`: `nxztk9rnq`
- `substrate/organisations`: `n210vpge2`, `n3vszsy56`, `nv3n4x2k5`
- `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`
- `found/calc`: `nyx6sqxfa`
- `slice/public-read`: `njxj772mg`, `nacj7yq2f`
- `tool/case-checker`: `nq2hqr0zk`
- `found/reading`: `nc94tqyb9`, `n98w20rpg`
- `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n3rkpvz5n`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
- `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`, `n16sk35x1`
- `intake/fetch`: `nsw2rrypj`, `nbcbp264x`, `n72edy8ab`
- `intake/sources`: `n4hm1vaqs`
- `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
- `slice/case-drafts`: `ny036h6wr`, `nhaf189te`
- `slice/case-facts`: `njmxs004w`
- `slice/case-judging`: `ntq7z3j2m`
- `slice/content`: `nc9mbjwqb`, `nnvqx8dy3`, `n1jxr3j7h`, `n6hvpf8t4`, `nd6nyqjsr`
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`
- `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`
- `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`, `ns9wy9tqn`, `nbh0zp46d`
- `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `n4s597928`, `n61cbh9n0`, `n79zcpkv1`, `ng2x76b13`, `nmbk0zfmj`, `nmmmxn7s4`, `nqy6zn6pr`, `ntcb6n2te`, `nz0dwfz22`
- `slice/import`: `nwyam7e8z`
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`
- `slice/looks`: `njkw330j4`
- `slice/network`: `nhznt452y`
- `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`
- `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nnzb0y2g2`, `ndq3mkvfv`
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `n4spg3m3e`
- `substrate/analysis`: `ndr821k2t`, `n6a7ev269`, `n72b7t8zg`, `n89fb96g0`, `na2d546sp`, `nknvvhfdr`, `nzw153r66`, `n1wwcd62w`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
