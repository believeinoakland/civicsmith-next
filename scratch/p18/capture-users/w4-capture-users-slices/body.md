`slice/docket`, `slice/find`, `slice/import`, `slice/inquiry` and `slice/contradiction` take the handles of `intake/gathering`, `intake/review` and `intake/withholding` beside `intake/capture`'s, or in its place, so that the landing of capture's new code needn't touch them (harvest map §6 items 525, 528 to 530; `splits/ORDER.md`, wave 4). It changes no promise.

**What it does**

- Each start has `gathering`, `reviewing` and `withholding` where a function of that package is called, and every call gets the handle of the package it comes from: docket and find `reviewing` and `withholding`; import all three; inquiry `reviewing`; contradiction `withholding`, and `capturing` goes from it. A refused registration of find's forgetter is named by `@civicsmith/intake-withholding`.
- Each declaration names the packages whose handles are taken or whose ops are called.
- The five packages' test worlds start capture by `startCaptureFamily` of `tools/world-capture`, and those of docket and contradiction give its handles to the starter of the inbox and sources. No case is added, dropped or weakened.
- `app/plane` and `tools/world` give the handles, and so does the world of `slice/standing`. Those of `slice/steps` and `slice/case-drafts`, which don't take the starter yet, give `capturing` for inquiry's `reviewing` until their own unit.
- Comments of the five contracts that named `intake/capture` for what another piece has now name that piece.

**How it was checked**

`pnpm check` of the five packages, `slice/standing`, `app/plane` and `tools/world` passes, with `main` as it was after pull request 579 merged in; what `main` brought since (577, already in this branch, and `substrate/time` of 582) changed none of them. `slice/steps` and `slice/case-drafts`, one line each in their worlds, were type-checked; their suites are `ci`'s to run.

The four handles are one type until capture's code lands, so the compiler can't tell a wrong one. Each call that takes a handle was therefore matched to the package its function is imported from: `capturing` goes to functions of `intake/capture` alone.

**Contract changes, and who must act**

- `DocketStart`, `FindStart`, `ImportStart`, `InquiryStart`, `ContradictionStart`, and the comments of their starts: none, since everything that starts them is in step.
- Every other changed item of the five: none; only the package that a comment names has changed.

**For harvest map §6**

> The users of capture's pieces, third part (pull request 583; the session, technical). `slice/docket`, `find`, `import`, `inquiry` and `contradiction` take the handles of gathering, review and withholding, by the rule of `w4-capture-starts` that a start has a handle only where a function takes it. (a) `slice/contradiction` calls of review only `heldDocument`, an op, through `kernel/ops`: so it gets no `reviewing`, though the contracts' page and the plan of this unit list it, as was decided for `intake/sources` in 577. Its declaration names `intake/review`, and `intake/capture` still, though its handle goes, since the op is declared there until capture's code lands. *Reading:* the rule goes before the list. Tradeoff: if the package later calls a function of review, it gets the handle then, with a line in `app/plane` and in each world. (b) The worlds of `slice/steps` and `slice/case-drafts` give `capturing` for inquiry's `reviewing` until their own unit. Tradeoff: each is changed once more there, which it is anyway. (c) Comments that named `intake/capture` for what is now another piece's are put right here. Tradeoff: more items show as changed, and none asks anything of anybody. (d) The world of `slice/import` no longer binds capture's store and record apart, since no case of it used them.

**Left open**

- `slice/find`'s `DocumentFacts` without `setAside`, and in `slice/inquiry` when a leg came to stand so (`outOfUseSince`), come with capture's code: both stay on the pages of what is owed.

**Notices it lands past** (item 533), none of which a handle in a start touches:

- `slice/docket`, which wave 10 writes anew: the flaws `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n6qvcnjc7`; the contract notices of `slice/publication` `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`; and the requirements `n0hpsbvde`, `n74nm8zmk`, `nrfdfpwrn`, `n5e0wt0r1`, `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nmkxs8sep`, `nc11kfe82`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nvctm8q8h`.
- `slice/inquiry`, which wave 8 writes anew: the flaws `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`; and `ne3wdazfm` (item 556), `ne355a6s9` (559), `n967ph92p`, `nnc7r9c5w` (606).
- `slice/import`: `npf3wx2xw`, item 556's two kinds of a team's copy; `nwyam7e8z`, `nz2svs4qt`, item 606, by which a document is destroyed alone, whose code isn't built yet.
- `slice/find`: `nayrfd9vb`, item 556.
- `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, flaws that wave 9 mends, the second by a feed that `slice/content` has from wave 7; `nftb6qz2c`, item 556.
- `slice/steps` (`nddaazns5`) and `slice/case-drafts` (`ndgrh5hw6`, `np65r1p8t`, `ny036h6wr`, `nhaf189te`, `n85qy7cwj`): requirements for their own code, of which this branch changes nothing but a line of a test's world.
- The rest are on packages that this branch only uses: `intake/capture` `nee07ts06`, `n37hemscx`, which its new code meets; `intake/sources` `n4hm1vaqs`; `slice/content` `nc9mbjwqb`; `slice/publication` `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`; `slice/case-document` `nacsc5zn1`, `npm2gc6pc`; `slice/case-facts` `njmxs004w`; `slice/case-judging` `ntq7z3j2m`; `substrate/entities` `nxztk9rnq`; `intake/acquisition` `nnht6tt7j`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `njvvn30w9`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`; `kernel/provenance` `nc81j0dzq`, `nzc2vycb5`; `slice/looks` `njkw330j4`; `substrate/money` `nppthsxwd`; `substrate/norms` `nq7rqpe67`, `njvk2213z`; `substrate/obligations` `nsara9n7a`; `kernel/record-declared` `n2jkf3f68`; `substrate/analysis` `ndr821k2t`, `na2d546sp`, `n1wwcd62w`; `found/calc` `nyx6sqxfa`; `slice/operations` `naj2pg6qt`, `nmf4hxn43`, `nmwjpwrxa`; `slice/public-read` `njxj772mg`, `nacj7yq2f`; `tool/case-checker` `nq2hqr0zk`; `slice/export` `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`; `slice/registers` `nnzb0y2g2`; `slice/restore` `n049b2t3n`, `neqnpx95g`, `n4spg3m3e`.

`ny21zkmha` (`slice/find`) asks nothing of the code: the entry now says that no floor holds until one is measured, and find indexes what acquisition gives it. This pull request closes it.

No question for Bob, and no known fault of this branch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
