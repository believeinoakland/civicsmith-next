**What it does.** `slice/content` takes the handle of `intake/text` beside acquisition's, which it keeps for `textStatesOf` alone. `slice/contradiction` and `slice/inquiry` take those of `intake/text` and `intake/interpretation`, and depend on `intake/acquisition` no longer. `app/plane` and `tools/world` give them, and the three packages' worlds use `startAcquisitionFamily`. Besides:
- `slice/content` marks what a new reading makes stale by the reading's chain and pages, so one read again under its own id is told, and so is a text that was cleared.
- A leg of `slice/inquiry` whose document has no text any more says `text_cleared`, and its notice offers to keep the citation alone. The first reading after a clearing is compared anew.
- A refused place says what is wrong with it (`PlaceFinding`, `PlaceMalformed`), and inquiry and contradiction pass that on. `sayHowTheyDiffer` tells why a document is out of use.
- What makes copies (`derived`, `capturing`, `scheduler`) may be left out of content's start, all three together, which wave 7 needs.

What is owed: `docs/engineering/slices/port/owed/w6-users-content.md`.

**How it was checked.** `pnpm check` of slice/content, contradiction, inquiry and edge/words passed, and of app/plane before the last mends. New cases: the listener told of a changed chain and of a cleared text; the first reading after a clearing; each refusal's facts. Those of clearing tell inner functions directly, since nothing clears a text before wave 6's landing. After main was merged in, with a conflict in two worlds: `pnpm typecheck` of the whole, and `pnpm check` of app/plane, edge/words, slice/case-drafts and slice/steps, which both sides changed. The tests of the other worlds changed by a line (registers, standing, docket, find, import) weren't run: they type-check, and `ci` runs them.

**Contract changes, and who must act.** Nobody must act; every user is in step here.
- `slice/content`: `ContentStart`, `startContent`, `PlaceFinding`; new `CopiesGivenInPart`; the comments of `PlaceMalformed`, `PlaceOutside`, `ContentShown`, `AttestationShown`.
- `slice/contradiction`: `ContradictionStart`.
- `slice/inquiry`: `InquiryStart`; `LegConditionCode` and `CitationMovedCode` gain `text_cleared`, for which `edge/words` has the words; the comments of `startInquiry`, `purposeWordsReader`, `INQUIRY_ITEMS`; two titles of `mtb4xp`.

**Decisions** (text for harvest map §6). Content, contradiction and inquiry take the handles of acquisition's family before its code lands (a session, technical, under items 208, 529 and 530). (a) A cleared text has a code of its own, `text_cleared`, and not a wider `read_again`: "take the new reading" would send a member to an act that is refused. The tradeoff is one code more to word. (b) Content marks nothing anew where there was no reading before, so inquiry compares the first reading after a clearing itself, by the feed that it already follows; of several open notices of one leg only the latest is told. (c) One or two of the three things that make copies are refused at the start by `copies_given_in_part`, and every op that needs them asks for them before anything else, so none writes and then fails. The code goes in wave 7. (d) A place of an unknown kind, in another space or without its `ref` tells which field, and the refusal's own code as the reason. (e) `narrowLeg` leaves a malformed place to `cite`, so a document out of use is told first. (f) The cases of a clearing import inner files, since no contract can have a text cleared yet; they go by the op after the landing. (g) Seven worlds of other packages give acquisition's handle as both until their own unit. Readings, all: Bob ruled on none of them.

**Left open.** What the page lists under "Owes". No question for Bob. **Known faults:** none that this branch makes; those of the three packages that stood before it are the open notices below.

**Notices.** Met: nc9mbjwqb. Read, and closed because they ask nothing of the code: slice/content n0fy78zga, nz4zhhww6, nef1zrp7e, n1jxr3j7h, n4e454wrt, n6hvpf8t4, nd6nyqjsr, nn2qw49e3, nxtgz9jy1; slice/contradiction nftb6qz2c; slice/inquiry ne3wdazfm, ne355a6s9, n967ph92p. Taken: nnc7r9c5w (its titles and comment).

**Open notices it lands past** (item 533). On the three packages, each read:
- slice/content nnvqx8dy3: covers of photos, which wave 7 moves.
- slice/contradiction n0febwv3y, np4yqcjs2, nvjy63jwf, n8r6sp0a0: they come with the family's code, wave 9; and n2atpcpzj, nbtnw7rj1, nc5yxsrbk, nceg40n9q, nenrvaqxy, nfa8x6p45, ngnq4v7rk, nj44hxjsm, nq2bv71ke: the fold that divides the package (item 645), met by the same code.
- slice/inquiry nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae: they come with the family's code, wave 8; this branch changes none of what they name.

On packages of which it changes a test's world by a line (case-drafts, docket, find, import, registers, steps), and on those that app/plane and edge/words only use, none of whose code it touches. The newest, on slice/case-drafts, import, registers and looks, are the folds of items 644, 646 and 647, met when those families' code is written:
- slice/case-drafts: ndgrh5hw6, np65r1p8t, ny036h6wr, nhaf189te, n85qy7cwj, n4wt9zenx, nk27zmq85, nbqknprqm
- slice/docket: n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn, n5e0wt0r1, naw8jef0m, ng6t9m0y6, nv5nq3h98, n5cqa3wqb, nab5ntm9r, ne7b6y98g, nj9dh2yzk, nmkxs8sep, nc11kfe82, ngn8kckds, nk6kedcxf, ntsgh90b4, nvctm8q8h, n6qvcnjc7
- slice/find: nayrfd9vb
- slice/import: npf3wx2xw, nwyam7e8z, nz2svs4qt, n1kyx75gy, n60kx3rvc, nbxkpj8c5, nbzw8jef0, nmee9kmve, npvyp1x2e, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc
- slice/registers: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nbaka9n47, nwjcac1yq, nnzb0y2g2, ndq3mkvfv, ne3tezdp4, n86xc76wj, njjx3d36g, nvh6jw4jr
- slice/steps: nddaazns5
- fleet/browser: nckq250j3
- slice/public-read: njxj772mg, nacj7yq2f
- intake/capture: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1
- kernel/store: n1stn6078
- found/jurisdictions: nkm9b30wj
- intake/acquisition: nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n3rkpvz5n, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2
- intake/sources: n4hm1vaqs
- kernel/provenance: nc81j0dzq, nzc2vycb5, n64q7711z
- slice/export: n3f7kadte, ng9whkjat, nmdz5sztv, ns9wy9tqn, nbh0zp46d
- slice/following: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, n4s597928, n61cbh9n0, n79zcpkv1, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqy6zn6pr, ntcb6n2te, nz0dwfz22, nm7bt8c7x
- slice/looks: njkw330j4, npn44n0kg
- slice/network: nhznt452y
- slice/operations: n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt, nmf4hxn43, nmwjpwrxa
- slice/publication: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
- slice/restore: n049b2t3n, neqnpx95g, n4spg3m3e
- substrate/analysis: ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w
- substrate/entities: nxztk9rnq
- slice/case-facts: njmxs004w
- slice/case-document: nacsc5zn1, npm2gc6pc
- found/calc: nyx6sqxfa
- kernel/record-declared: n2jkf3f68
- tool/case-checker: nq2hqr0zk
- found/reading: nc94tqyb9, n98w20rpg
- slice/action: nrc1mh7ag, nneeqyyyj
- slice/case-judging: ntq7z3j2m
- slice/filings: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
