**What it does.** The first of the two jobs before `substrate/norms` is divided (harvest map §6 items 528, 529 and 604).
- `substrate/norm-binding` declares itself and is started, while it goes on passing its items on: `NORM_BINDING_PACKAGE`, `NORM_BINDING_READINGS`, `NormBindingStart`, `startNormBinding`, `BindingFactId`. It keeps no table, provides no op, and answers norms' own handle.
- `app/plane` starts it after norms and before the layers, has it in its lists, and gives `bindings` to `registerCommitmentsReader`. `slice/restore`'s test lists it among what is kept. `edge/words`' test knows its `RegistrationRefused`.
- `tools/world-norms` is new: `startNormsFamily`, the one starter of both packages for tests' worlds. `tools/world` and the world of `substrate/policies` use it. No case is added, dropped or weakened.
- The plan of the splits says how norms' users move. `docs/engineering/slices/port/owed/w4-norms-starts.md` says step by step how the thirteen other worlds take the starter, and what is left to the landing.

**How it was checked.** `pnpm check` on norm-binding, policies, app/plane, restore, edge/words, ui/feed, tools/template and tools/world-norms: all passed. The shape the slices will use was tried on `slice/inquiry`'s world, which compiled, and was taken back. After main was merged in: `pnpm typecheck`, and `pnpm check` on what both sides changed (app/plane, ui/feed, restore, edge/words, tools/template): 147 tasks, 0 failed. Biome clean, key lists right, and `canon merged --dry-run` raises no notice.

**Contract changes, and who must act.** `substrate/norm-binding` only: new items, and `NormBindings` written as an alias of the same type. Nobody must act.

**The technical decisions, as the text of a harvest map §6 item:**

**`substrate/norm-binding` is started before its code moves, and tests start norms by one starter** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). By items 528, 529 and 604 the users move before the code. (1) `startNormBinding` registers nothing and answers norms' own handle, as `startCalendar` did. *Tradeoff:* until the landing the compiler doesn't tell the two handles apart, so a user that takes the wrong one is found only then. (2) `NormBindingStart` has no `work`: `kernel/work` binds a kind only to the package whose op receives it, and `proposeToNorms` is still norms'. *Tradeoff:* the start changes once more, in `app/plane` and in the starter. (3) The starter is a package of its own, `tools/world-norms`, not a file of `tools/world` as the contracts' page had it, since that rests on packages whose own tests need it, and Turborepo refuses the circle. *Tradeoff:* a third folder for worlds to know. (4) It asks a world for its makers of holds, by a package's declaration, and says itself which bundles and kinds of work each gets, so the landing changes the starter and no world. (5) It answers norms still open: each world registers its own layers and calls `openNorms`. (6) A package that takes it names its source among the inputs of its tests, so a change to the starter runs them again. *Tradeoff:* the landing runs the tests of all who use it, which it would anyway.

**Left open.** The next job: the four users that take `bindings`, and the thirteen worlds. The landing: named in the unit's page.

**Known faults:** none.

**Notices.** This closes, each asking nothing of a package that only passes items on, now that its key list is what the canon says (the entries themselves are unchanged): n20w66ky0, nbwvtfgmb, nkw076475, nw2sz7z02, nwqtkzvdv, nzkweyz8m.

The branch lands past these, and touches none of what they ask:
- the landing of the two pieces of norms, whose code moves: nq7rqpe67, nh928y9xq, nz7s7ft7h, nea4jgh47, nrk73m5m0; and nqx561bc3 on `substrate/norm-binding`: obligations' read of commitments is registered with it here, but the slot for what stands beside a norm exists only once norms is divided;
- the two kinds of a team's copy (item 556), wave 5: n2ajsad55, npkpqvx27, n049b2t3n, neqnpx95g, nrm72yf4t, nyrt5zb4p, nzk02016z, n6c5b8h02;
- a published document destroyed alone (item 606), on what restore does: nx7776de0;
- a test of restore that failed once under load, cause not established: n23gykytp;
- flaws and changed requirements of packages that these only use, whose code the branch doesn't open, each with its own job:
  - `kernel/ops`: nhn74j751
  - `kernel/store`: nth26ce81, nr81awws3
  - `substrate/entities`: nxztk9rnq
  - `substrate/time`: n43kgk34e
  - `slice/public-read`: njxj772mg, nacj7yq2f
  - `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1
  - `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, ne355a6s9, nnc7r9c5w
  - `intake/acquisition`: nr3kac6vw
  - `intake/sources`: n4hm1vaqs
  - `kernel/provenance`: nc81j0dzq, nzc2vycb5
  - `slice/case-drafts`: ny036h6wr, nhaf189te
  - `slice/contradiction`: n0febwv3y
  - `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nc11kfe82, nk6kedcxf, n6qvcnjc7
  - `slice/export`: n3vnae3ns, ng9whkjat, nmdz5sztv, ny1p0m2f8
  - `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p
  - `slice/import`: nwyam7e8z
  - `slice/looks`: njkw330j4
  - `slice/network`: nhznt452y
  - `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
  - `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nnzb0y2g2
  - `substrate/analysis`: ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66
  - `substrate/organisations`: n210vpge2, nb4vpjd8x, n6tqctckp, n3vszsy56, nazrznpts, nej92tr68, ngmkenz6e, nm137bbve, nr47v0j2q, nt0mpfpkd, nwdcwq305
  - `slice/case-facts`: njmxs004w
  - `slice/case-document`: nacsc5zn1, npm2gc6pc
  - `found/calc`: nyx6sqxfa
  - `tool/case-checker`: nq2hqr0zk
  - `slice/action`: nrc1mh7ag, nneeqyyyj
  - `slice/case-judging`: ntq7z3j2m
  - `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
