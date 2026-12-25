## What it does

The last three screens of `ui/subjects`, listed by `ui/interface`. With them the package is whole: eight screens of what the record follows.

**Money trail**, `/app/money` and `/app/money/<a trail, a figure, somebody or something, or a project>`
- A trail's figures as a picture and as a table: who paid whom, when it moved, how far it had gone, period, source, and why each is in the trail or left out. What a source doesn't state is said to be undetermined, with what would help. Nothing is added up.
- Reading a figure in, bringing one in, comparing two, putting several in or out with one reason, taking up a figure the assistant proposed, and what authorized one. Of a contract, committed against paid.
- *Missing:* "Ask the city for the record" (`slice/action`), "Ask a member who knows budgets" (`slice/steps`), "Keep my reading as a hunch" (`slice/understanding`), a project's name in the path (`slice/projects`), a list of trails begun in no project (`n15d40k9z`), and why a check is undetermined, beyond one general sentence (`nh4x3s1bj`).

**Calculation**, `/app/calculation/<a calculation, a trail, a table or a sample>`
- What it came to and out of how many, each step, what went in with its grade, and what couldn't be counted. A count, a total or a share from a table, a total from a trail, the same again; a member's own spreadsheet, tied to the record and worked out again; a spot-check, with its random sample, visits and estimate.
- *Missing:* a sample from a table's rows, and reading a sample back (`n72b7t8zg`): the page says so, and gives whoever draws one its list with all that drawing it again takes. A calculation as a file, a figure against a target, and matching a table's columns to money aren't offered.

**Standard**, `/app/standard` and `/app/standard/<a rule>`
- What a rule asks and in what words, what copy is held, whether it was in force on a day and why, whom it binds, how it stands to other rules, and its versions. Recording each of these; the list of rules, entering one, and taking up what was proposed.
- *Missing:* a list of the days a rule was recorded as still in force (`nfnfy1061`).

Beside these: `ui/shell` has `bigNumber`, and `ActOptions.every`, an act of one thing taken on several with one reason. `edge/words` has their sentences. One line of `slice/bias`'s notes names `substrate/calendar`. What is owed stands in `docs/engineering/slices/port/owed/p14-subjects-3.md`.

## How it was checked

- A blind check found 39 things; all are mended in this unit's packages, and what three of them rest on in others has a notice.
- As it landed, a fault was found by reading and mended: a proposed adoption was sent without its start, which the op always refuses, and a proposed discretion without who holds it. The form now asks for both, with a test.
- After main was merged in, without a conflict, `pnpm check` of `ui/subjects`, `edge/words`, `ui/shell` and `ui/interface` passed. `ci` runs the rest.
- Pictures from made-up answers, in light alone, before that last mend: a rule, the list with proposals, a trail and a table on a desktop; a trail and "Declare the table" on a phone. Not looked at: a spreadsheet's page, the answer for a day, dark. No screen was walked on a deployment.

## Contract changes, and who must act

`moneyTrail`, `calculation` and `standard` (`ui/subjects`) and `bigNumber` (`ui/shell`) are new; `ActOptions.every` is new and may be left out. Nobody must act. `canon merged --dry-run` raises no contract notice.

## For harvest map §6

**Money trail, Calculation and Standard stand in `ui/subjects`** (25 December 2026, decided by the session that built them, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) What an address is of is told by how its id begins. *Tradeoff:* a new form of id is added in one place. (2) A trail's figures are read one by one, 100 at most, which the page says. *Tradeoff:* many requests. (3) From a table a member can have a count, a total or a share under one condition; more needs their own spreadsheet. (4) A trail's total sends no recipe, so `substrate/analysis` refuses across kinds by name. (5) A sample's list is the member's to keep, since no op reads a draw. (6) A figure in a spreadsheet is tied as plain digits. (7) "Hold this rule", and "Hold this as a standard" for a code alone. *Reading* of `qczjb6`. (8) A visit rests on the member's own observation or a document of theirs. *Reading* of `pygct7`. (9) A proposal is taken up as proposed, and the form asks only what it leaves open.

## Left open

What the screens miss, as named under each. The pages say what they can't offer. Whether a sample may be drawn from a declared table's rows is a technical point of `hrrzmc`, recommended in `n72b7t8zg`, for the job that moves `substrate/datasets`. No question for Bob.

## Known faults

None in what this pull request changes. The flaws met in other packages have notices, below.

## Notices

**Met by this pull request:** `n0p066v33` (Money trail), `nv42rfdrc` (Calculation), `nyg4ps1p1` (Standard), `nw93zrhr5` (the line of `slice/bias`'s notes).

**Raised by it, in packages it doesn't change:** `n72b7t8zg` (`substrate/analysis`), `nh4x3s1bj` and `n15d40k9z` (`substrate/money`), `nfnfy1061` and `nr1596svw` (`substrate/norms`), each needing a new read or a changed contract; `nyx6sqxfa` (`found/calc`, held by another unit).

**Landed past, under item 533:**

- On what these screens show, each mended in its own package's act: `n6a7ev269` (a text `7` agrees with a computed 7), `ndr821k2t` (cases alone), `nq7rqpe67` (an answer these screens don't ask for).
- On the package's earlier screens, unchanged here: `n7j9tkp30`, `n1f8brdc2`, `n5jmgdzwd`, `nyxxf5yaz`, `nj4eqstbz`, `nn3xdjanm`.
- The rest are on packages that `edge/words` or these screens only use; this branch touches none of their code, nor a word they turn on:

  - `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`
  - `kernel/authority`: `n5k65h8yj`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`
  - `substrate/organisations`: `n210vpge2`, `nb4vpjd8x`, `n6tqctckp`, `n3vszsy56`, `nazrznpts`, `nej92tr68`, `ngmkenz6e`, `nm137bbve`, `nr47v0j2q`, `nt0mpfpkd`
  - `kernel/store`: `nth26ce81`
  - `intake/fetch`: `n5maxxv4s`
  - `kernel/provenance`: `nt24c0r7d`, `nc81j0dzq`, `nzc2vycb5`
  - `slice/looks`: `njkw330j4`
  - `slice/public-read`: `njxj772mg`
  - `slice/case-document`: `nacsc5zn1`
  - `intake/sources`: `n4hm1vaqs`
  - `slice/action`: `nrc1mh7ag`
  - `slice/contradiction`: `n0febwv3y`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`
  - `slice/export`: `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`
  - `slice/restore`: `neqnpx95g`, `nzk02016z`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
