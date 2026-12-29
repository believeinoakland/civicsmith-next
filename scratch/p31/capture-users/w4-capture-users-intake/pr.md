`intake/file-safety`, `intake/sources`, `intake/acquisition`, `slice/content` and `slice/registers` take the handles of `intake/gathering`, `intake/review` and `intake/withholding` beside `intake/capture`'s, so that the landing of capture's new code needn't touch them (harvest map §6 items 525, 528 to 530; `splits/ORDER.md`, wave 4). It changes no promise.

**What it does**

- Each start has `gathering`, `reviewing` and `withholding` where a function of that package is called, and every call gets the handle of the package it comes from. A refused registration of the forgetter is named by `@civicsmith/intake-withholding`.
- Each declaration names the packages whose handles are taken or whose ops are called.
- The five packages' test worlds start capture by `startCaptureFamily` of `tools/world-capture`. No case is added, dropped or weakened.
- `app/plane`, `tools/world` and `tools/world-sources` (the one starter of the inbox and sources, new on `main`) give the handles. So do the worlds of `slice/standing`, `operations` and `following`; the seven that don't take the starter yet give `capturing` for each until their own unit.
- Comments of the five contracts that named `intake/capture` for what another piece has now name that piece.

**How it was checked**

`pnpm check` of the five packages and `app/plane` passes, `app/plane` again after `main` was merged in; so does the type-check of the whole tree. Main changed no code of the five, so their suites weren't run again. Three cases (one each of `slice/case-drafts`, `slice/following` and `intake/acquisition`) were stopped once by "Durable Object storage operation exceeded timeout" while other work held the machine at four to ten times its processors. Acquisition's passed when run again; the suites of the ten slices whose worlds got only the new lines are `ci`'s to run.

The four handles are one type until capture's code lands, so the compiler can't tell a wrong one. Each call that takes a handle was therefore matched to the package its function is imported from: `capturing` goes to functions of `intake/capture` alone.

**Contract changes, and who must act**

- `FileSafetyStart`, `SourcesStart`, `AcquisitionStart`, `ContentStart`, `RegistersStart`, and the comments of their starts: none, since everything that starts them is in step.
- Every other changed item of the five: none; only the package a comment names has changed.

**For harvest map §6**

> The users of capture's pieces, second part (pull request 577; the session, technical). `intake/file-safety`, `sources`, `acquisition`, `slice/content` and `slice/registers` take the handles of gathering, review and withholding. (a) A start has a handle only where a function takes it. `archiveEntries` (file safety, content) and `heldDocument` (sources) are ops, called through `kernel/ops`, so file safety and content get no `gathering`, and sources no `reviewing`, though the contracts' page lists them; the declaration names the package instead. *Reading:* the rule of `w4-capture-starts` ("only where one of its functions is called") goes before the list. Tradeoff: a package that later calls a function of one of these gets the handle then, with a line in `app/plane` and in each world. (b) Seven worlds that start these packages and don't take the starter yet give `capturing` for the new handles, as `slice/registers`' did until now. Tradeoff: each is changed once more in its own unit, which it is anyway. (c) Comments that named `intake/capture` for what is now another piece's are put right here, since they stand beside what changed; tradeoff: more items show as changed, and none asks anything of anybody.

**Left open**

- `keeping` in `FileSafetyStart`, and what `giveWayToCopy` may newly refuse (`OverLimit`), come with capture's code: both stay on the pages of what is owed.

**Notices it lands past** (item 533), none of which a handle in a start touches:

- `intake/file-safety`: `negpjgnty`, a test that fails on a loaded machine, a job of its own; `n58cx2a6h`, item 556's two kinds of a team's copy.
- `intake/sources`: `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y`, item 556 again; `n26n7j3pj`, `n3zybwmx0`, `nr7txvtgv`, what sources and the inbox each hold: all six are met by wave 5's code.
- `intake/acquisition`: `ndm92jdry`, item 556; `nr3kac6vw`, telephone numbers in the lists of what a document names, wave 6; `nnht6tt7j`, details that a refusal doesn't tell, which `port/owed/p16-refusal-facts.md` gives to the package's own next job and which changes its contract and its tests; and the fold of the division of acquisition (`c774ah494`), which wave 6's code meets: `n0zwtcdgs`, `n16wwxr31`, `n1kzajw40`, `n1n934d00`, `n1vx0023r`, `n3cx6qkb4`, `n3fb9sseh`, `n3rkpvz5n`, `n5k92fahz`, `n736zarn5`, `n7zyr13hm`, `n9k6705yy`, `na52qc09t`, `ngg835nez`, `nh24jx2ad`, `nh6w8rn87`, `njvvn30w9`, `nkcfmkmbt`, `nnhw9c918`, `nqekvn6rt`, `nt0sv4cvt`, `nt7g2rpeq`, `nvye54je8`, `nw7cv1jk9`, `nyt1p95n2`, `nz97qgqbb`, `nzg5cefm2`.
- `slice/content`: `n0fy78zga`, `nz4zhhww6`, item 556; `nef1zrp7e`, the new words of `vkn739`; `nc9mbjwqb`, details that a refusal doesn't tell, as above; `nnvqx8dy3`, a covered copy written after an expunging, wave 7; and the fold of the division of content (`c2zjx0jrk`), which wave 7's code meets: `n1jxr3j7h`, `n4e454wrt`, `n6hvpf8t4`, `nd6nyqjsr`, `nn2qw49e3`, `nxtgz9jy1`.
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, flaws that wave 9 mends; `nbaka9n47`, `nwjcac1yq`, item 556; `nnzb0y2g2`, the new words of `vkn739`; `ndq3mkvfv`, details that a refusal doesn't tell, as above.
- The rest that `canon notices --below` names are on packages that this branch only uses or leaves alone: `intake/capture`'s are met by its new code, which this branch clears the way for.

`nes5dysmw` (`intake/acquisition`) asks nothing of the code: the family's list has one more name, `intake/source-parts`. This pull request closes it.

No question for Bob, and no known fault of this branch.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
