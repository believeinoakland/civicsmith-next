# The open notices, in the order in which they are worked through

Read on 1 January 2027, about 02:45 UTC, for item [1384](../../../../harvest/rulings/1384.md), by reading alone: nothing was run, and no notice was closed, taken or raised. 303 are open, after pull request 1434 closed 22 flaws: 61 flaws, 17 of a changed contract, 225 of a changed requirement. Each stands here once.

It was held against `main` with 1434; against claude/sm-b23-subjects2 and claude/sm-b23-jobs-t for Port B's packages; and against claude/br-case-holds and claude/br-undo for Port #43's. Sizes are guesses, tests included. Look at a notice again before you build it, and take its text from `canon notices <package>`.

| Group | | Flaws | Contract | Requirement | All |
|---|---|---|---|---|---|
| A | Somebody meets it now on `main` | 10 | 2 | 0 | **12** |
| B | Nobody meets it yet; gone before the trial installation, real papers or a real AI | 10 | 0 | 4 | **14** |
| C | In hand on a branch | 33 | 6 | 113 | **152** |
| D | Not built, and waits by a ruling | 8 | 2 | 78 | **88** |
| E | Nothing to change | 0 | 7 | 30 | **37** |

## 1. The order

**Two landings that are in hand go first:** Port B's "unfound" with subjects-2, then the case with the holds and the undoing (group C). Units 1 to 7 then land as **one**: a change in `substrate/obligations` or `ui/shell` makes nearly every screen's suite due, so all that opens a low package or a screen goes with it, and each suite runs once. They are built on branches of their own meanwhile, each read by somebody else, and run nothing but their own new files before they are joined.

| # | Unit, and what a member gains | Notices | Packages | Lines | Needs |
|---|---|---|---|---|---|
| **1** | **A day that isn't in its paper is told so everywhere.** On a case's page a duty no longer reads "Overdue" without the doubt that its own page shows. An assistant isn't told of a deadline past by such a day, nor of a planned sum as a payment | A `nzdvr4ere`; B `n57dgy578` `ntv65v538` | `substrate/obligations` (`Arising`), `substrate/calendar`, `substrate/money` | 130 | 1313 is lifted for the last two ([1385](../../../../harvest/rulings/1385.md)); the mend of the first of them is commit cc0e989457. The drawing of `Arising` goes with unit 4. `placeLabel` cites `hqqbnv` in passing |
| **2** | **What leaves the team is told truly, and a picture shows all it has.** Taking an account off the public page, or looking at the team's own file, no longer says "Someone outside will see it". No line or amount is cut off, each line has a direction, and the chosen end is reached. A fact about a person recorded from Find says when its words weren't found | A `nfcx4qwyt` `n6xsf3nf9` `nq3es252q` `n6tk31fhf` | `ui/shell`, `ui/find`, `ui/settings`, `edge/words` | 230 | The contract of `ui/shell` has over 100,000 bytes: shorten first. After the case, which changes `ui/shell` |
| **3** | **What waits leads to where it is settled.** A withdrawn claim leads to the person's page; a letter's form names who began to hold an office; cells of a CSV file are told without "csv"; what the assistant proposed and no page takes up is said to be so | A `nc9n1wz34` `ngzzwgsts` `nefa6r4ma`; B `ndv3ngsqk` | `ui/home`, `ui/action`, `ui/question`, `ui/matter`, `ui/ai`, `edge/words` | 170 | `ndv3ngsqk` is free ([1385](../../../../harvest/rulings/1385.md)). "csv" stands in `ui/matter` (things.ts, plan-dates.ts) and `ui/action` (choosing.ts) too, in no notice. After the case and subjects-2 |
| **4** | **An event or a case entered twice can be put right, and a figure's next steps are there.** Joining and parting two events, "They took no part", "This case was entered twice"; the day a paper was filed; the three acts that Money trail promises | A `njtpakgw0` `nsexq9g6s` | `ui/subjects`, `substrate/time` (one kind of date), `edge/words` | 380 | After claude/br-undo and subjects-2. "filed" is folded into `gfac3f`; Port #43 puts that kind into claude/br-undo before its suites run |
| **5** | **A letter isn't told that it cites nothing where it cites a law, and more files can have a covered copy.** "Stat." ends no sentence; compact fonts of three rare kinds are read | A `nbpaxtmm3` (part 3 alone is left) `nf0p5q7fz` | `found/jurisdictions`, `slice/filings`, `found/redaction` | 110 | Decided: mended now, without a second way of cutting. Approved letters whose sentences are cut otherwise lose their marks, and no team has one yet. After the case, which changes `slice/filings` |
| **6** | **A copy of the team says what it leaves out:** that copies kept locked under a hold don't go along, and that the first Civicsmith is kept until the hold ends. Today only the page on holds will say it | B `nnqypf8h2` `nxd5j2cr8` `npe5b36bf` `nw1wq7mcb` | `slice/export` (`COPY_LACKS`), `tool/team-copy`, `slice/restore`, `ui/settings`, `edge/words` | 120 | Settled by [1371](../../../../harvest/rulings/1371.md). After the holds. Shares `ui/settings` with unit 2: say whose files are whose. Before a team's first hold |
| **7** | **No words of anybody's own in a place of a document,** neither an AI's nor a hand-made request's; a date's page must be in the paper | B `n8qqnrppr` (step B) `nkn9rnv03` | `intake/text`, `slice/content`, `slice/action-dates`, `slice/plan-replies`, `edge/words` | 300 | The paper is drawn (`b23-places/paper.md` on claude/port-b23-scratch) and wants a blind reading. Where nothing of a document was read, names stay free ([1385](../../../../harvest/rulings/1385.md)). The contract of `intake/text` has 56 bytes left. If it isn't ready, it goes with unit 8 |
| **8** | **What an AI is given and told is right** before a real one works: nothing that rests on a paper it may no longer read; a right id isn't sent back; no request that a model must refuse; each tool says which of its words are free | B `nb130nq5g` `nbbywq8as` `n0tbg9zbq` `ndcgpp9s7` | `slice/run-kinds`, `slice/assistant`, `slice/answer-check`, `fleet/agent`, `app/plane` | 280 | 1313 is lifted for these four, once Port B's drivers are next ([1385](../../../../harvest/rulings/1385.md)). Not beside Port B's drivers 9a and 9b, which open `slice/assistant`: best as their first commits. Read the provider's migration guide for `n0tbg9zbq` |
| **9** | **Nobody learns from an old table that a hidden paper settles a duty** | B `nj1rr41cy` | `kernel/record`, `substrate/obligations`, `substrate/datasets`, `substrate/analysis`, `edge/words` | 1,250 | Two or three workers, one after another. Item 1297 (no page of its own; see ARCH-HANDOFF.md); its measurement is put to Bob first. After the case; before any real team's papers. A landing of its own |

**Workers at once:** 1, 2 and 5 touch no file in common and can begin at once on claude/br-case-holds as it stands. 3 begins once subjects-2 is pushed to its end, 4 once claude/br-undo is, 6 after 2. In `edge/words` each unit puts its words into a file of its own.

**Two flaws are written down and not raised yet** (claude/port-b23-scratch, `b23-unfound`); they are raised as "unfound" lands:
- `slice/plans` `OptionDate`: a plan still says whose day it is of a day that wasn't found. It goes with unit 3, since `ui/matter` draws it; some 60 lines. That contract has 567 bytes left.
- `slice/steps` `startSteps`: a shared world of the tests has a wrongly shaped jurisdiction. The product is right. It goes with the next change of that world and never by itself, since some 25 suites hang on it.

**What the second walk finds** comes before what is left here, by the same rule: untrue or hidden, then blocked, then from the lowest layer up, each package opened once.

### What the second walk found, and where it goes (1 January 2027, 03:30 UTC; item [1388](../../../../harvest/rulings/1388.md))

| Into | Notices | |
|---|---|---|
| Unit 1 | `nygr4g9e9` **weight 1**, `nhxerzkbg` **weight 1**, `nvjre4zx7` with its sister (`isDateUnfound`), `np05e9esh`, `nwkxsg0zd` | A figure or a year that its passage lacks (`s9p9w3` names figures now); a plan's dates, at its head too; a duty met by an event that is then joined |
| Unit 2 | `nq4ypb7z0`, `nem8qtj4x`, and the same slip of saying that something goes out: `nsspz0hq3`, `nkgp6smfv`, `nx7a8ac1q` | "Another tab" opens in the same one, and the form is lost |
| Unit 3 | the second part of `ngzzwgsts` **weight 1**; `nx139b0s0`; the text joined to `nk1exhe9k` (`ui/document`) | "The body itself said when this is due" of a day that its paper doesn't give |
| Unit 4 | the new part of `nsexq9g6s`; `n1sw3n99y`, `nxs9vwebt`, `nb4fhdsha`, `nzpp82m2f` | `substrate/time` in one go: a link without a day, "can't be told yet how this was established" for good, an event entered by mistake |
| Unit 8 | `n0rhy0qt4`, `nkx8wje3j` | The assistant can't say that nothing is held; a true sentence refused. What would let a wrong quotation through is Bob's |
| Unit 10, new: single screens, weight 3 | `ngyb7d5hc`, `n4364a34g`, `nsy79769n`, `n0nhwsttd`, `nyhqzt57m`, `n6twwn2r3`, `n4v5zecds`, `n93g8msyj`, `ndr52tnr3`, `n3x6ybnyc`, `ngrrada4w`, `n2nk6rpe5` | With the landing where its package is opened there anyway and the mend is read in time; else with what the rest of the walk finds |
| Later | `nwswq7q4f` (somebody entered by mistake stays on the list) | Weight 4; its own design |

## 2. C: in hand (152)

| Branch | All | Notices |
|---|---|---|
| Port B, claude/sm-b23-unfound: unfound, tie-item, subjects-1 | 11 | `nhtyetp8k` `n8gbbcqpx` `nyj3551s8` `nb7rgv2kk` `n07p55f3x` `n1jzfpymx` `nbmr4bwz5` `nk3s8n7w6` `n70eaewx1` `nq1n75gbs` `nm045k0rr` |
| Port B, claude/sm-b23-subjects2 | 7 | `n4shwp5br` `nja34w65s` `na6e261gz` `nwwdqtp4f` `n49bgm5eb` `ngr6sgckn` `ntka5grfn` |
| Port B, claude/sm-b23-jobs-t: both jobs | 1 | `nqg5j491f` |
| Port B, the gate (claude/sm-b22-gate, then its new paper) | 3 | `n3xmthrxa` `nrr5xc5x1` `ns711nf6g` |
| Port #43, claude/br-undo | 4 | `nxcq6f9rx` `nk57g0z00` `ntzdaa84m` `nrsnf3mcc` |
| Port #43, claude/br-case-holds: the case | 54 | `nfbd4kbjt` `n7d8neja5` `nbbw27b74` `np5ktb3p1` `ns5kmjtr4` `ncxmcpcwh` `naq0y1baa` `n4smzjf9c` `n7ksrgmec` `nf4gm71te` `nxybmh8nq` `n7w54kcyf` `nypft64td` `nts1wwfe5` `n018fy9zm` `ntk1an5rj` `n7vvyrxxq` `ntsmyr4nb` `nnc3q5gy2` `np8wrzgqb` `nz6r2mh1j` `nf6vwqe5v` `n7jbxzpjs` `n3qcaj80g` `nw02tnpp6` `nq8hwq8z2` `nh7j653vk` `njmnt6634` `n3y4w6wx0` `n5kvqnv2w` `nf2fqb2tv` `nkezz5pes` `nc8hjj2q6` `nd3fwv4gz` `n02grms00` `n3v2bmjgq` `n9szgy5tx` `ngzezq9mh` `ny11qpbjf` `ngc74s9xm` `nt9va2cse` `nvwxgcbgs` `nfyh20jh5` `nzt3s5hmb` `n4ptsh5xs` `nd9hgtg1y` `nxrg3a4sd` `nvef8x1qg` `nd7yzd3j9` `n0m2dvfqg` `natt9wj3h` `n3kr60d6t` `nvmxm4qgd` `nzpppar33` |
| Port #43, claude/br-case-holds: a hold goes by its subject ([1349](../../../../harvest/rulings/1349.md)) | 72 | `ncdym7k20` `nyxh031wy` `nps254wb3` `nbmn7yyhn` `n03m4ys80` `ngvrbg75w` `n6kvgn1tp` `nz962vwr1` `n25rhbmd4` `n235eqnhy` `nnx12hddf` `ns1eqezt0` `nepm8s8b6` `npkqtg6ta` `nc53f0kxn` `n5ceq083q` `npyd4ham3` `nefva4r9s` `nvjcmppzf` `ns37baxx0` `nnjgeydjr` `nwwty35kw` `n9jxewfdf` `nyjb3nzq8` `napz5fc8f` `n2hhqjfbn` `n4we5tkqz` `nn3y8aszr` `nscvdhk33` `nths0vaye` `neqqv9egq` `nnvftvyn6` `nz2qgyrmp` `nwyt7kcwj` `n2jwrdtrq` `nnyadc5r4` `nbyssmsw0` `nq799nk7d` `njb2cmjg2` `ny45zznkw` `nmhpetam8` `nn8pydjcq` `nwvsrkcmr` `nqcz7k4tp` `n2x44w0my` `n26qmsaj9` `ndjfacggf` `njpg91qgz` `nhn41g6dn` `nrpr9xmsv` `n5gevjac4` `n6azrv5g5` `ng2fvq4dh` `nh0m0cdsm` `nc0b68374` `nj4qdzjjp` `n53mb5f2y` `nj23j4xdy` `n6wa3recd` `ng4excr40` `nx1j3v7j9` `n15xat9gk` `n952fg9e7` `n898a4qp6` `nrnbpz1as` `ns8nrddbh` `nq394rdzr` `nx4zx8jdt` `njcmb98sz` `nd472nkfm` `nqpvcpgcg` `nycyv5xxp` |

To mind as they land:
- `n07p55f3x` is met by subjects-1 (src/person-sector.ts) and isn't in that landing's `ids.txt`.
- `njtpakgw0` isn't closed by subjects-2; what is left of it is unit 4.
- The 72 of the holds, and `ns5kmjtr4`, aren't in the `ids-final.txt` of claude/br-case-holds. They close with it, once Arch's texts for `5qbxm3` and `zvg7vw` are folded; a fold raises new notices of the same entry, so fold first and close after.
- `nxcq6f9rx` can close with claude/br-undo: its words are true there of every cause, and a code of its own would say the same twice.

## 3. D: waits (88)

| Entry, or flaw | All | Notices | Waits for |
|---|---|---|---|
| Locked copies taken out for a lawyer: `m99y27` `0ww3af` `7vkb7r` | 11 | `ngpwsg44a` `nt8h26t51` `nnrmq9b77` `nwd2vjtvn` `n6ewrae5m` `n1wxrjd96` `nmqmb75qh` `nhad3b7vb` `n5bm7znf6` `nhhs976q8` `nzm6dc9re` | [1363](../../../../harvest/rulings/1363.md), [1366](../../../../harvest/rulings/1366.md), [1371](../../../../harvest/rulings/1371.md): after the walks, before a first real hold |
| Scanned tables and poor pages read by AIs: `a6fgd0` `a77h97` `y830vm` `hq0m7w` `fxg4qc` | 16 | `nbb07ee9z` `nkx9dahxw` `n4m3khrpp` `n2kq37rra` `n45rm6ksy` `n1xepga2c` `nrevdhwvp` `nd8q50g4p` `ny64mq0yw` `nh2b3mcp7` `n74vj60fc` `nhe1768wy` `nem2b8k5v` `ng7pgkhhk` `nv50mgqc0` `nj8veatz0` | [1120](../../../../harvest/rulings/1120.md), [1122](../../../../harvest/rulings/1122.md); after the first walk by [1255](../../../../harvest/rulings/1255.md). Of `fxg4qc` the fourth exception is built, and on for nobody ([1199](../../../../harvest/rulings/1199.md)) |
| The proposed determination: `edrpre` `w98yh3` `7tkt9r` `dwfzth` `jyarfw` `4p2ssf` | 16 | `nqn23z0zv` `ncsyx5jcb` `n6avepr8k` `nhha4ejby` `ndx460p7h` `n2qnxqy8x` `njn704dwx` `n0hjgytm7` `n2mq640tc` `n42rvvxgr` `nnmkmg5db` `n64fyceaa` `nathpbgj4` `nmch2mazq` `nbewb9am4` `nyyzfcek9` | [1125](../../../../harvest/rulings/1125.md), [1127](../../../../harvest/rulings/1127.md); after the first walk by 1255 |
| The spirit of a law: `xnw2z7` | 3 | `nstdvekpm` `nk1d7wc3b` `nxj8048vm` | [1158](../../../../harvest/rulings/1158.md), with the one above |
| Numbers of people by race and the like: `wg6dga` `rh116q` `8g2s0y` | 9 | `n56bnm5wb` `nf8zpwcbh` `nsfajy57q` `ncr8x6359` `nh8vhpbne` `nt50gmejz` `ngvqkt6py` `nk2b8zshh` `nt6bfv3kc` | [954](../../../../harvest/rulings/954.md), before the trial installation; 1255 |
| What a government is held to: `nh6ewp` `t76grp` `qnyhyj` `3j42t4` `dvv8xn` `g8fs3a` | 10 | `n3en6n9g3` `nv691neya` `nnkpxzfxq` `nb76wtw12` `n8razm03h` `nd557aecj` `n1j6g2fpr` `nkvjshza1` `nmts5e5jf` `nvv9ygtc6` | [957](../../../../harvest/rulings/957.md), [959](../../../../harvest/rulings/959.md); 1255. [`held-to.md`](held-to.md) |
| Like cases measured by a member | 1 | `nk11dd1v5` | 954; 1255. [`like-cases.md`](like-cases.md) |
| Standards that others took on, found by the assistant | 1 | `n8aa83yzx` | 959; 1313 |
| Acts for three of the five jobs, and what a recipe can't say (`fahg3b`) | 5 | `nhgvqx727` `nr48trbre` `nyb9fd0xk` `nfsry6s34` `nzj0zw0pn` | [1338](../../../../harvest/rulings/1338.md); nothing new of AI is begun by 1384 |
| The driver of the exchange: `hrs4jx` `fzfabr` | 2 | `ngr1h6fd5` `ng5jvdxw7` | 1338; Port B's 9a and 9b |
| The stronger AI, and the member last: `nxra50` | 2 | `nqwevzw4t` `nczggf51m` | [1373](../../../../harvest/rulings/1373.md), [1374](../../../../harvest/rulings/1374.md) |
| Answering from the record: `b7szx9` | 1 | `nwjk5fnrp` | [1377](../../../../harvest/rulings/1377.md), after the search is measured |
| Each model's own protocol: `7zhxq4` and two flaws | 3 | `n4768pa2p` `n7hc53vkf` `nnmmqe64a` | [1176](../../../../harvest/rulings/1176.md); 1313. [`protocols.md`](protocols.md) |
| What a reader clears counts as right: `nyh9e4` | 2 | `na7yv3akp` `n6xr883vv` | [1183](../../../../harvest/rulings/1183.md); nobody judges test answers for now ([1369](../../../../harvest/rulings/1369.md)) |
| Doubts of a second AI before publishing: `v7pe58` | 1 | `nyecdm7sc` | [1119](../../../../harvest/rulings/1119.md); 1313 |
| Nine kinds of work that nobody can ask an AI for | 1 | `nn913fa1k` | 1313, and Arch's word. Until then unit 3 says what is so |
| Claude Code through Bedrock, Google Cloud, Foundry | 1 | `ndaa5cdqj` | [1160](../../../../harvest/rulings/1160.md), reading 4: money and accounts. Before a plan is offered to a real team |
| Another team's answers beside ours | 1 | `nswf8t7dg` | [1157](../../../../harvest/rulings/1157.md) (`bcw5xd`); the side by side isn't built |
| The report of a fault: `9rb3br` `z9ye0f` | 2 | `nef7ra074` `ny8ssgn1b` | [1113](../../../../harvest/rulings/1113.md): just before the first general release |

## 4. E: nothing to change (37)

Each was held against the code of `main`. The number is the pull request to close it by. They were closed the same day, but for `n0f30yf8q` (with unit 1) and `nk1exhe9k`: a review copy's band in `edge/words` still says "Members of the project read this here", and Port #43 changes it with the case.

- `npnkbtk26`: the clause named says that its words weren't found, and who entered it, on a duty and a power; `clauseSaid`, power-said.ts (1430)
- `nd5fdcm9v`: the due day has its doubt beside it; `dueDoubt` in due-date.ts (1430)
- `n6b7sbzm6`: the same doubt stands beside each occurrence, one still to come too; due-date.ts (1430)
- `nncc6ae5j`: `doubtsOf` and the choice of a document's date draw it; parts.ts, timeline-forms.ts (1430)
- `n4bjpbkky`: the last day known is said; standard.ts, `screen.standard.last-known` (1430)
- `n9z9pse1m`: the same mend, asked by `zpzwpr` (1430)
- `n0b8cjdnc`: "not found" and "not checked" are told as "none stated" is; acts-table.ts (1430)
- `n0f30yf8q`: `placeLabel` reads a label as `hqqbnv` says; only the citation is missing, and unit 1 writes it (1430)
- `ntyc5qyrf`: Find says it of a date just recorded; find-in-found.ts (1421)
- `nk1exhe9k`: the frame says "seen only inside your team"; `ui/case` has no words of its own for it (1418)
- `nr5wr5ar6`: only the reason of the step was reworded; its words say "Somewhere else" already (1418)
- `n06r7n8pd`: the gate's questions ask for no hidden field (1397)
- `ntae9k76d`: a kind of run only names the tool; the field's name is judged in `intake/withholding` (1397)
- `n95qevvsr`: what a hold kept of an AI's words is taken daily once none stands; src/left-words.ts (1393)
- `n8hwntx7z`: no job is offered; `JOBS_OFFERED` in `found/ai-jobs` is empty (1401)
- `nzgwgha67`: who stops being an administrator, and those who are left, are told; the code cites `wt1d2f` (1434)
- `n6zjnp67c`: the lasting key is the keyholder's; `fleet/agent` has no part in it (1389)
- `n1vkwdbf0`: here the entry asks only for the test of a connection, which is as it was (1389)
- `n6q08ppxt`: other rules are told in tests alone; a member's run is told the approved ones (1357)
- `n3e4gjrxp`: the package tells no rules and doesn't cite the entry (1357)
- `nsnkz0kjt`: the gate tells the words that members' runs are told, which its caller hands in; trial rules are only in the apart test tools (1357)
- `nqj5n8bs6`: scoring is the gate's; the package doesn't cite the entry (1385)
- `nr4zh5mxr`: the package only names the six kinds of measure; the sentence is on how one is made (1090)
- `5871np`, where the package only says that its tables go along in a complete copy, or how one is signed, and nothing of that changed (1431): `n6zhzsgmv` `natmhgsvf` `nz0drabh2` `nzmtjzt68` `narg3bejq` `nz3r76cs9` `njjg019ke` `np89k7jbp` `nye4w3ygn` `n72amfdt3` `nzpc09pf6` `n3kejq0nd` `np5995tg6` `nfqxmfzhw`

## 5. Notices whose text is out of date or doubled

- `nsexq9g6s`: parts 1, 3 and 4 are mended; part 3 stands again in `nq3es252q`. Left are the three acts of its second report.
- `nbpaxtmm3`: parts 1 and 2 are mended by 1418; left is "Stat.".
- `nfcx4qwyt`: part 1 and the act's own words are mended; left is the sentence that `ui/shell` adds by the op.
- `n6xsf3nf9`: of part 1 the act's words are mended, and the page says that no site is asked; left is the same sentence of `ui/shell`. Part 2 is mended, and part 3 is by design and is said.
- `n8qqnrppr`: step A is mended. That every citing act asks `slice/content` isn't so: see its new paper.
- `ndaa5cdqj`: its first half, a member's own key, is done.
- `ndcgpp9s7`: every package asks now; left is that a tool must say which of its words are free.
- `n07p55f3x` asks what `nk3s8n7w6` does, and `n4bjpbkky` what `n9z9pse1m` does.
- `nyj3551s8`, `n8gbbcqpx` and `nb7rgv2kk` ask what `nja34w65s`, `nm045k0rr` and `nq1n75gbs` do.
