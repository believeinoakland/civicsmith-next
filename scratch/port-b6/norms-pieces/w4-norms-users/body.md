**What it does.** The second of the two jobs before `substrate/norms` is divided (harvest map §6 items 528, 529 and 604).
- `substrate/obligations`, `standards` and `analysis` are given the handle of `substrate/norm-binding` at their start, ask `binds` and `adoptionsOf` by it, and name the package in `dependsOn`. `slice/determinations`, a contract alone, gets it in its start. `app/plane` and `tools/world` give it.
- `editionAt` of standards names adoptions by `BindingFactId`, today the same type.
- The thirteen worlds that still started norms by hand start it by `tools/world-norms`. Outside `substrate/norms`, `app/plane` and that starter nothing calls `startNorms`. No case is added, dropped or weakened.
- `docs/engineering/slices/port/owed/w4-norms-users.md` says what the landing still changes elsewhere.

**How it was checked.** `pnpm check` on each package whose world changed: all passed. After `main` was merged in, without a conflict: `pnpm check` on what both sides had changed (`substrate/obligations`, `substrate/analysis`, `app/plane`, `slice/following`, `slice/registers`) and on `tools/template`, whose tests cover `tools/world`: all passed. The key lists are right.

**Contract changes, and who must act.** `ObligationsStart`, `startStandards`, `EditionInForce`, `AnalysisStart`, `DeterminationsStart`, and the comment of `commitmentsReader`: nobody, since all who start them are brought into step here.

**The technical decisions, as the text of a harvest map §6 item:**

**The users of `substrate/norms` take the handle of `substrate/norm-binding` before the code moves** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). By items 528, 529 and 604. (1) Three packages and the contract of a fourth get `bindings` beside `norms`, a field of its own and not one handle for both, so that each call says which package answers it. *Tradeoff:* until the landing the two are one type, and only reading tells a call made with the wrong one; every call was looked at. (2) All thirteen worlds move in this one pull request, each opened once for its handle and its starter. *Tradeoff:* sixteen packages in one change, which holds back other units that touch a world. (3) A world's own list of dependencies names the starter's `NORMS_FAMILY`, so the ops that move to binding are callable the day they move. (4) Of what a world gave norms, the world of standards keeps only norms' hold on ops, which its cases use as another package's, and that of law nothing. (5) `slice/following` asks `readNorm` until the landing: `portionsOf`, which replaces it, stands only on paper. *Tradeoff:* the landing changes one line there too.

**Left open.** The landing of the two pieces: named in the unit's page.

**Known faults:** none that this unit makes. It asks `binds` by another handle and changes no answer of it: the flaw of `binds` on `main` (`nh928y9xq`) is mended by the landing of norms.

**Questions for Bob:** none.

**Notices.** Closes `nbw6646jg`: the entry of `substrate/obligations` now says that it asks `substrate/norm-binding` whom a norm binds, and it does. The branch lands past the others that `notices --below` names (item 533), each read. None bears on what changes here:

- `substrate/norms`: `nq7rqpe67`, `nh928y9xq`, `nz7s7ft7h`. The landing of the two pieces, whose code is moved and mended there.
- `substrate/analysis`: `nsj5sx3s1`, `ndr821k2t`, `n6a7ev269`, `ncn421v2n`, `n72b7t8zg`, `n89fb96g0`, `n2hf46z8a`, `n4c8442yx`, `n4thhqkw1`, `n878x9cmc`, `na2d546sp`, `nae0sbdz2`, `nbw03h7vp`, `nc2h3gek9`, `ngw1nyckt`, `nhtdx5v3p`, `nj5eecwcy`, `nknvvhfdr`, `nqrjeq8pt`, `nr6mpg5ft`, `nzw153r66`. Wave 5's jobs on analysis's family: its flaws, item 556, and what entries say of the division (item 609). Here analysis gets one handle.
- `found/calc`: `nyx6sqxfa`. Wave 5's, with analysis.
- `app/plane`: `n2ajsad55`, `npkpqvx27`. Item 556, the two kinds of a team's copy. Here it only passes on `bindings`.
- `slice/determinations`: `nvw7c5mk3`, `ndts44z8h`, `nypm2pjmx`, `nq9f05t57`, `na7x9y2ym`, `n307xd1gf`, `nm3wfs70r`, `nh8xqa8bv`, `njqy49t7d`, `nep6pe2ba`, `nmv8bna9w`. The job that writes its code. Here one field of its start changes.
- `slice/case-drafts`: `ndgrh5hw6`, `np65r1p8t`, `ny036h6wr`, `nhaf189te`, `n85qy7cwj`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/contradiction`: `n0febwv3y`, `nftb6qz2c`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/docket`: `n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n74nm8zmk`, `nrfdfpwrn`, `n5e0wt0r1`, `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk`, `nmkxs8sep`, `nc11kfe82`, `ngn8kckds`, `nk6kedcxf`, `ntsgh90b4`, `nvctm8q8h`, `n6qvcnjc7`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/import`: `npf3wx2xw`, `nwyam7e8z`, `nz2svs4qt`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne3wdazfm`, `ne355a6s9`, `n967ph92p`, `nnc7r9c5w`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `nbaka9n47`, `nwjcac1yq`, `nnzb0y2g2`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `slice/steps`: `nddaazns5`. Only its tests' world changes here; these ask for changes of its own code, in its own job.
- `kernel/ops`: `nhn74j751`. Only used here, and not changed: its own job's.
- `slice/public-read`: `njxj772mg`, `nacj7yq2f`. Only used here, and not changed: its own job's.
- `intake/capture`: `nee07ts06`, `njh20b4hs`, `n37hemscx`, `n16sk35x1`. Only used here, and not changed: its own job's.
- `kernel/record`: `n5s9x9kwx`, `nnvby85ke`. Only used here, and not changed: its own job's.
- `kernel/store`: `nth26ce81`, `nr81awws3`. Only used here, and not changed: its own job's.
- `found/jurisdictions`: `nkm9b30wj`. Only used here, and not changed: its own job's.
- `intake/sources`: `n4hm1vaqs`. Only used here, and not changed: its own job's.
- `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`. Only used here, and not changed: its own job's.
- `slice/export`: `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`. Only used here, and not changed: its own job's.
- `slice/looks`: `njkw330j4`. Only used here, and not changed: its own job's.
- `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`. Only used here, and not changed: its own job's.
- `slice/restore`: `neqnpx95g`, `nzk02016z`. Only used here, and not changed: its own job's.
- `substrate/entities`: `nxztk9rnq`. Only used here, and not changed: its own job's.
- `substrate/organisations`: `nazrznpts`, `ngmkenz6e`, `nt0mpfpkd`, `nwdcwq305`. Only used here, and not changed: its own job's.
- `slice/case-facts`: `njmxs004w`. Only used here, and not changed: its own job's.
- `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`. Only used here, and not changed: its own job's.
- `kernel/record-declared`: `n2jkf3f68`. Only used here, and not changed: its own job's.
- `tool/case-checker`: `nq2hqr0zk`. Only used here, and not changed: its own job's.
- `slice/case-judging`: `ntq7z3j2m`. Only used here, and not changed: its own job's.
- `found/readers-civic`: `nkbysawzf`. Only used here, and not changed: its own job's.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
