**What it does.** `slice/find` takes the handles of `intake/text` and `intake/interpretation` beside acquisition's, which it keeps for `textStatesOf` alone. `slice/operations` takes those of `intake/text` and `intake/interpretation`, and `slice/following` that of `intake/text`, both in place of acquisition's. `app/plane` gives them, and the worlds of the three and of `slice/registers` use `startAcquisitionFamily`. Besides:
- "Find in this", asked of a document whose reader has not run or of a register's file, says that its items aren't known yet, and never that nothing was found.
- Where only some pages of a document are read again, the units that stand become the new reading's in the same commit, and stay found. An index that is being made anew then goes on being made anew.
- The worlds of `slice/find` and `slice/registers` give `startContent` no `derived`, `capturing` or `scheduler`, which wave 7 needs.
- The worlds of `slice/standing` and `slice/import` give acquisition's handle as both new ones until their own unit.

What is owed: `docs/engineering/slices/port/owed/w6-users-find.md`. One line of it is for wave 6's landing itself: `slice/find` then takes the type `NothingReads` from `intake/text`.

**How it was checked.** `pnpm check` of slice/find, following, operations and registers passed on the finished code. New cases, one each: "find in this" where the items aren't known yet, and the units that stand after pages are read again. The second tells `textIndex` directly, since nothing reads a page alone before the landing. Main merged in without a conflict; `pnpm check` of app/plane, the one package both sides changed, then passed. The tests of slice/import and slice/standing, whose worlds changed by two lines, weren't run: they type-check, and `ci` runs them.

**Contract changes, and who must act.** Nobody must act; every user is in step here.
- `slice/find`: `FindStart` has two fields more. Comments alone: `startFind`, `FIND_PACKAGE`, `forgetFound`, `NotReadFor`, `checkIndex`, `remakeIndex`.
- `slice/operations`: `OperationsStart` has two fields in place of one. Comment alone: `FoundChanged`.
- `slice/following`: `FollowingStart` has one field in place of another. Comments alone: `compareVersions`, `FollowJudged`.

**Decisions** (text for harvest map §6). Find, following and operations take the handles of acquisition's family before its code lands (a session, technical, under items 208, 529 and 530). (a) The units that stand become the new reading's by one UPDATE as the index is told of the reading, so none is lost from what is found between two commits. The tradeoff is one write for each standing unit when pages are read again. (b) An index being made anew when that happens is taken from its start again; batches already brought are brought twice. (c) Of a register's file "find in this" gives the code `none` ("no text is read of it", never "nothing found"), and no new code; that its rows are kept elsewhere is told by the state of its text alone. (d) The units' tables name both `intake/text` and `intake/acquisition` in `derivedFrom`, so that a copy put back makes find's index after either's rebuild, before the landing and after it. (e) Operations and following name both acquisition and interpretation in `dependsOn`, since `compareCaptures` moves from the first to the second at the landing; the first goes afterwards. Until then each declares one package more than it needs. (f) The case of the standing units goes by two inner files until an op can read a page again. Readings, all: Bob ruled on none of them.

**Left open.** What the page lists under "Owes". No question for Bob. **Known faults:** none that this branch makes; those of the packages that stood before it are the open notices below.

**Notices.** Read, and closed by this pull request because they ask nothing of the code (changed links, or words that the package's own code already meets):
- slice/find: nayrfd9vb
- slice/following: n4s597928, n61cbh9n0, n79zcpkv1, n7c4rk6me, ndzxnx8hv, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqe4c3vyb, nqy6zn6pr, ntcb6n2te, nz0dwfz22
- slice/operations: n3np5ve7y, nb9q994hh, n59vp8q4c, n62a6ha0b, nbdxxkz0a, ndhgz3kmj, nmf4hxn43, nmwjpwrxa, npkjmhp06, nsyap5815
- slice/registers: nbaka9n47, nwjcac1yq, nnzb0y2g2, n86xc76wj, njjx3d36g, nvh6jw4jr

**Open notices it lands past** (item 533). On the packages it changes, each read; the branch changes nothing that they name:
- slice/following n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, nm7bt8c7x: flaws met by the family's code, wave 8. n4xy4nd6h: the fold that divides the package, met by the same code.
- slice/operations n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt: flaws met by the family's code, wave 7. nr2m970fa: the fold that divides the package, met by the same code.
- slice/registers n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, ndq3mkvfv: flaws met by the family's code, wave 9. ne3tezdp4: the fold that divides the package. Only this package's world and one line of its CLAUDE.md change here.
- slice/import: npf3wx2xw, nwyam7e8z, nz2svs4qt, n1kyx75gy, n60kx3rvc, nbxkpj8c5, nbzw8jef0, nmee9kmve, npvyp1x2e, nqj33snp2, ns2nfv5j7, ntqw7s2px, nwvbmjxgc. Only its world changes here, by two lines.

On packages that those, app/plane or their worlds only use, none of whose code it touches:
- fleet/browser: nckq250j3
- slice/public-read: njxj772mg, nacj7yq2f
- intake/capture: nee07ts06, njh20b4hs, n37hemscx, n16sk35x1, nv22nhc78
- slice/inquiry: nsebscrpg, nc31fb0qs, n67v3w6ae
- found/jurisdictions: nkm9b30wj
- intake/acquisition: nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n7zyr13hm, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2
- kernel/provenance: nc81j0dzq, nzc2vycb5, n64q7711z
- slice/case-drafts: nk27zmq85
- slice/contradiction: np4yqcjs2
- slice/export: n3f7kadte, ng9whkjat, nmdz5sztv
- slice/looks: njkw330j4, npn44n0kg
- slice/publication: nsge677kq, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
- slice/restore: n049b2t3n, neqnpx95g
- substrate/analysis: na2d546sp
- substrate/entities: nxztk9rnq
- slice/case-facts: njmxs004w
- slice/case-document: nacsc5zn1, npm2gc6pc
- found/calc: nyx6sqxfa
- kernel/record-declared: n2jkf3f68
- tool/case-checker: nq2hqr0zk
- found/readers-civic: nkbysawzf
- slice/case-judging: ntq7z3j2m

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
