Mends one flaw in two packages: refusals whose contracts promise a detail that no caller got (`ktanx7`). Bob's plan, harvest map §6 items 531 and 533.

## What it does

A refusal now tells, as `facts` that reach the op's caller:

- **`substrate/money`.** `TextMalformed`: which text, and of one over its limit its size and the limit; for a detector, the word that no result says. `FigureMalformed`: which figure, and `found/calc`'s fault, or that it has no currency, is no money, no quantity or no share. `VocabularyUnknown`: the axis. `PeriodMalformed`: whether the date, the zone or the fiscal year's name is wrong, and how. `RecipeMalformed`: each of `found/calc`'s faults in order, with its step and field; or why no detector may run it.
- **`substrate/obligations`.** `TextMalformed`: the same. `VocabularyUnknown`: the list. `ObligorRefused`: which of seven reasons, by what the caller may see. `AmountHeld`: the field. `RecurrenceMalformed`: `found/civil-time`'s code, and the part it can't expand.
- **Found in looking for the like.** `HypothesisCited` of `substrate/obligations` named no hypothesis, though its comment says so: it does now, in `items`. A row that `writeFactsFromTable` refuses gave `detail: null` for a word not listed, a text or a period: it now names the field, or what is wrong with the period.
- **`edge/words`.** Words for each field and reason, as the screens call them, and three new names of facts: `forbidden_word`, `position`, `step`.

A text or a figure over its limit is never told, only its size. "No tie" between an organization and its public body is worded "nothing that you can see", which is said alike whether or not something is hidden.

## How it was checked

One new case a package walks these refusals through the ops and reads the facts as a caller gets them. Two assertions of `detail: null` in a table's rows were brought into step. `pnpm check` on the three packages passed after merging main; biome is clean. No package's key list is out of date.

## Contract changes

None. `canon merged --dry-run` would raise no notice.

## Decisions, as the text of a §6 item

**What a refusal of money or of an obligation tells** (technical, decided by the unit `facts-1` under Bob's delegation). A field and a reason go as codes of the package, worded in `edge/words`; a fault of `found/calc` or `found/civil-time` goes by its own code and owner. The first text or word at fault is told, not all: the size and the limit then belong to one text, and a member who has two to mend meets the second on the next try. Which exception's words are at fault is told by its place in the list, counted from one, and so is a step that has no name. A recipe's fields are told as the recipe writes them, since no screen defines a detector yet. Where a person can't be shown bound or unbound because the norms don't answer, no reason is told. The words of these codes are listed by their text in `Met` of `edge/words`, since contracts have no type for them and none was to change: the tradeoff is that the compiler doesn't hold them to the packages, so a code added without words is said as it is.

## Left open

Nothing. No question for Bob, and no known fault.

## Notices

Met: `nppthsxwd`, `nsara9n7a`.

Others that `canon notices --below` names. The branch touches none: each asks something of the package it stands on, which this branch only uses, or `edge/words` only words, and none bears on what a refusal of these two packages tells.

- `found/calc`: `nyx6sqxfa`
- `substrate/entities`: `nxztk9rnq`
- `substrate/organisations`: `n210vpge2`, `n3vszsy56`, `nv3n4x2k5`
- `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`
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
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`, `n1bc99k70`, `n42n1j5md`, `nvp5mpfkx`
- `slice/looks`: `njkw330j4`
- `slice/network`: `nhznt452y`
- `slice/operations`: `n5ae0wmy8`, `npecr7ev7`, `nka9vbk56`, `nhdkf31v4`, `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`
- `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nnzb0y2g2`, `ndq3mkvfv`
- `slice/restore`: `n049b2t3n`, `neqnpx95g`, `n4spg3m3e`
- `substrate/analysis`: `ndr821k2t`, `n6a7ev269`, `n72b7t8zg`, `n89fb96g0`, `na2d546sp`, `nknvvhfdr`, `nzw153r66`, `n1wwcd62w`
- `substrate/interest-checks`: `n2hg4t53r`
- `substrate/judgments`: `ne9r878gq`
- `substrate/ties`: `nbkrbrtgg`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
