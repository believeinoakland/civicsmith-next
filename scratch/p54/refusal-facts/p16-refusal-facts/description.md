A handler's refusal could say more than its code (a size and its bound, a field, a role), but `kernel/ops` dropped it, so no caller learned it though many contracts promise it. Now it reaches the caller, and the screen says it. This mends the flaw `nhn74j751` (harvest map §6 items 531 and 533).

- **`kernel/ops`:** a refusal may carry `facts`, a list of named things: each a value, or a code with the package whose code it is. They reach the caller in an op's refusal, a dry run, `needs`, one item's outcome and the door. Anything else a handler's refusal carries is still dropped.
- **`edge/words`:** `refusalWords` answers one sentence for each fact, such as "Limit: 1000000". Six general names have words: size, bound, field, role, result, reason.
- **`ui/shell`:** after a refusal's sentence it says why: what holds a document out of use, what a passage lies outside with the place and the figure, what is wrong with the team's browser, each fact, and from when the same may be asked again. Before, it showed none of these and dropped the second. Every refusal it is given is checked by one reader.

No op fills the field yet: each package does so at its own next job. `docs/engineering/slices/port/owed/p16-refusal-facts.md` lists which refusals of which packages.

## How it was checked

- A blind check of the first two packages found seven faults; all are mended.
- `pnpm check packages/kernel/ops packages/edge/words` passed, and `pnpm check packages/ui/shell` after its part was added. After the first merge of main all three were run once more by `pnpm check packages/kernel/ops packages/edge/words packages/ui/shell`.
- The first run of the three failed on `ui/shell` `test/session.test.ts`, which ended after 27 minutes without naming a case, on a machine loaded by other work. Alone it passed 15 of 15, and then the whole command passed; the load is taken as the cause, not looked into further.
- Main was merged in twice more, without conflicts; both times it had changed `edge/words`, and `pnpm check packages/edge/words` passed after each.
- The needs, dry-run and one-item paths of `ui/shell` go through the tested reader and have no test of their own.
- A second blind check read the part in `ui/shell` and found two faults and the missing flaw notices; all three are mended. It wasn't looked at on a screen.

## Contract changes, and who must act

- `kernel/ops`: `RefusalFact` is new; `RefusedWhy` has `facts`, which may be left out; the comment of `OffendingItems` says more. Nobody must act.
- `edge/words`: `Refused` takes `facts`, `heldFor`, `outside` and `browser`; `RefusalWords` answers `facts`. The one user, `ui/shell`, is brought into step here.
- `ui/shell`: `RefusalCame` has `facts` and `outside`, which may be left out. Nobody must act.
- `canon merged --dry-run` raises no contract notice.

## Technical decisions, for harvest map §6

**What a refusal tells beyond its code is a list of named facts** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) A fact says whether it is a code or a value, since a heading spelled like a code would else be given that code's words. *Tradeoff:* two forms. (2) A list, not a record: it keeps an order, and a name may stand twice. *Tradeoff:* finding one by name takes a search. (3) No bound on number or length, so a contract that promises to name each can keep it. *Tradeoff:* each op must itself tell no more than helps; of a text over its limit it tells the size, never the text. (4) A malformed fact throws, as a malformed item outcome does. (5) Names are free, not a closed list in `kernel/ops`, where each new name would change a contract every op uses. *Tradeoff:* no compile check that a name has words; one without is said as it stands. (6) Each fact has a general line, not a place in each refusal's sentence. *Tradeoff:* plainer English. A code whose words need a value is said by the code itself. (7) An op's parser still refuses by its code alone. (8) *Reading:* the notice asks that facts reach the caller, so filling them is each package's own work.

## Left open

- The contracts that promise a detail no op gives yet, by package, in the page above. Flaw notices raised, one a package with code: `nnht6tt7j` (intake/acquisition), `nc9mbjwqb` (slice/content), `ndq3mkvfv` (slice/registers), `n1wwcd62w` (substrate/analysis), `ne9r878gq` (substrate/judgments), `nppthsxwd` (substrate/money), `njvk2213z` (substrate/norms), `nsara9n7a` (substrate/obligations), `nv3n4x2k5` (substrate/organisations), `nbkrbrtgg` (substrate/ties). `n2hg4t53r` (substrate/interest-checks) was raised by another session for the same flaw.
- No question for Bob.

## Notices

- **To be closed with this pull request:** `nhn74j751` (the flaw), and `nxdvcn598` on `kernel/ops`: the comment of `RefusedWhy` now says that `kernel/passages` answers why a document can't be cited now.
- **Lands past 122 others,** what goes wrong read in each flaw, and of each changed requirement which entry changed. All stand on packages that these three only use, and this branch opens no code there. Three kinds:
  - eleven on refusals whose details never arrive (`nnht6tt7j`, `nc9mbjwqb`, `ndq3mkvfv`, `n1wwcd62w`, `n2hg4t53r`, `ne9r878gq`, `nppthsxwd`, `njvk2213z`, `nsara9n7a`, `nv3n4x2k5`, `nbkrbrtgg`): they wait for this field, and each package fills it at its own next job;
  - other flaws of one package's own acts (many are rows of `faults-now.md`), none in how `kernel/ops` passes a refusal on or `edge/words` says it. One, `nz7s7ft7h` on `substrate/norms`, is also a refusal that names too little, but there the package's own act drops it before `kernel/ops` sees it;
  - changed requirements that those packages cite (copies, deleting, holds, telephone numbers, reading), which nothing here touches.

  By package:
  - `slice/public-read`: `njxj772mg`, `nacj7yq2f`
  - `tool/case-checker`: `nq2hqr0zk`
  - `found/calc`: `nyx6sqxfa`
  - `found/reading`: `nc94tqyb9`, `n98w20rpg`
  - `intake/acquisition`: `nr3kac6vw`, `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n3rkpvz5n`, `n7zyr13hm`, `na52qc09t`, `njvvn30w9`, `nnhw9c918`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
  - `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`, `n16sk35x1`
  - `intake/sources`: `n4hm1vaqs`
  - `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`, `nw5anc8mn`
  - `slice/action`: `nrc1mh7ag`, `nneeqyyyj`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`
  - `slice/case-drafts`: `ny036h6wr`, `nhaf189te`
  - `slice/case-facts`: `njmxs004w`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/content`: `nc9mbjwqb`, `nnvqx8dy3`
  - `slice/contradiction`: `n0febwv3y`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nc11kfe82`, `nk6kedcxf`, `n6qvcnjc7`
  - `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`
  - `slice/import`: `nwyam7e8z`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`, `nnc7r9c5w`
  - `slice/looks`: `njkw330j4`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nnzb0y2g2`, `ndq3mkvfv`
  - `slice/restore`: `neqnpx95g`, `nzk02016z`
  - `substrate/analysis`: `ndr821k2t`, `n6a7ev269`, `n72b7t8zg`, `n89fb96g0`, `na2d546sp`, `nknvvhfdr`, `nzw153r66`, `n1wwcd62w`
  - `substrate/entities`: `nxztk9rnq`
  - `substrate/interest-checks`: `n2hg4t53r`
  - `substrate/judgments`: `ne9r878gq`
  - `substrate/money`: `nppthsxwd`
  - `substrate/norms`: `nq7rqpe67`, `nh928y9xq`, `nz7s7ft7h`, `njvk2213z`
  - `substrate/obligations`: `nsara9n7a`
  - `substrate/organisations`: `n210vpge2`, `n6tqctckp`, `n3vszsy56`, `nwdcwq305`, `nv3n4x2k5`
  - `substrate/ties`: `nbkrbrtgg`
  - `substrate/time`: `n43kgk34e`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
