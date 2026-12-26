Meets `nxqb1nv5f` (`ui/intake`) and `nexvyh6m7` (`ui/find`): the lists of follows showed one that runs as if it were read, though its readings brought nothing (`mz962p`).

## What it does

- **Watched addresses, what is followed** (`followsOf`): each follow says how many looks in a row brought nothing Civicsmith can read, and since when. Those the team's own Civicsmith held back or broke off are counted apart, with "That says nothing of the source." (`9vj5qy`). A follow whose source was never reached no longer reads "Never checked".
- **Public registers, watched numbers** (`followedRow`): the same, by the same words, also where every look was held back, which said nothing until now. It says "Overdue", and a follow that isn't run no longer has the clock.
- **The like** (BUILDERS.md, rule 10): the list of watched addresses said nothing of `Watch.failing`, and now does, with what the last look found as the reason. A named request, which has no `failing`, says what its last look found where that brought nothing. A watched address's own page said that the held-back looks were "of" those counted, where the contract counts them apart; mended. No list of these two packages shows policies' watches. Sweeps already tell what may need a look, and imports what cut their last reading.
- **Words:** one key serves both screens for each fact (`screen.watched.failing`, `failing-held`, `failing-held-alone`, `failing-held-means`, `never`, `not-reached`, `reached`). `screen.registers.failing` and `never-reached` are gone. Why a follow isn't run is said in the words of `operations` first, as on Watched addresses.

## The reason

For a follow that isn't run, `running.why` is told. For one that runs, neither `FollowReading` nor `FollowRunning` carries the code of a reading that reached nothing, so the screens say that it isn't read and since when, and guess no reason. That is a flaw of `slice/following` `Follow`, on main and in wave 8's paper, raised as `nm7bt8c7x`; `claude/w8-following` meets it, and the screens then say it. This pull request can't mend it: it changes no contract.

## How it was checked

`pnpm check packages/ui/intake packages/ui/find packages/edge/words`: passed, after main was merged in. One case a screen: a follow that failed, one held back, one that is read. Both lists were drawn in Chromium from given readings at desktop and phone width and looked at beside the drawings `watching` and `registers`. The drawings have no failing follow; the sentence stands where a row's own sentence does.

## Contract changes

None. Must act: none.

## For harvest map §6

**A follow that isn't being read says so in the same words wherever these screens list it** (25 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out `mz962p` and `9vj5qy`). (a) *One sentence for a watched address and a follow:* "Looks in a row that brought nothing Civicsmith can read". The older one, "didn't reach the source", would be untrue of a follow whose source answered with an empty shell. *Tradeoff:* a watched address says a little less exactly that its source wasn't reached; its last look, beside it, says it. (b) *Looks held back or broken off are never added to the others,* and are said to say nothing of the source; pacing and a browser that stopped are told together, since `heldBack` counts them together. (c) *Read by the session:* a named request and a watched address are the like of a follow, so their rows give the last look's finding where it brought nothing. (d) *Where the program doesn't tell a reason, the screen gives none,* and a flaw notice asks for it. *Tradeoff:* until wave 8 the reason for a follow that runs is told in the queue's item alone.

## Left open

- `nm7bt8c7x`, above; and `netzz0wfn`, the same flaw in `ui/subjects`, which this doesn't change and which can use the same keys.
- No question for Bob.

## Notices it lands past (item 533)

`n6s06fgp4` (`ui/find`, `vkn739`) asks nothing: the citation is at the columns of a register being brought in, and what changed is the lists of agendas. The rest are on packages this branch only reads by their contracts, and doesn't touch: it changes screens' words and rows alone.

<details><summary>By package</summary>

- `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs, n37hemscx, n16sk35x1
- `intake/fetch`: nsw2rrypj, nbcbp264x, n72edy8ab
- `slice/operations`: n5ae0wmy8, npecr7ev7, nka9vbk56, nhdkf31v4, naj2pg6qt, nmf4hxn43, nmwjpwrxa
- `intake/sources`: n4hm1vaqs
- `slice/looks`: njkw330j4
- `slice/content`: nc9mbjwqb, nnvqx8dy3, n1jxr3j7h, n6hvpf8t4, nd6nyqjsr
- `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p, n4s597928, n61cbh9n0, n79zcpkv1, ng2x76b13, nmbk0zfmj, nmmmxn7s4, nqy6zn6pr, ntcb6n2te, nz0dwfz22, nm7bt8c7x
- `substrate/entities`: nxztk9rnq
- `kernel/provenance`: nc81j0dzq, nzc2vycb5, n64q7711z
- `fleet/browser`: nckq250j3
- `substrate/organisations`: n210vpge2, n3vszsy56, nv3n4x2k5
- `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae, ne355a6s9, nnc7r9c5w
- `intake/acquisition`: nr3kac6vw, nnht6tt7j, n0zwtcdgs, n1n934d00, n3cx6qkb4, n3rkpvz5n, n7zyr13hm, na52qc09t, njvvn30w9, nnhw9c918, nt0sv4cvt, nt7g2rpeq, nz97qgqbb, nzg5cefm2
- `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f, n2vk7fsz0, n4v0831jb, njm2e91yz, n7h0qgxn4
- `substrate/ties`: nbkrbrtgg
- `slice/case-facts`: njmxs004w
- `substrate/judgments`: ne9r878gq
- `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y, nnzb0y2g2, ndq3mkvfv
- `found/calc`: nyx6sqxfa
- `substrate/analysis`: ndr821k2t, n6a7ev269, n72b7t8zg, n89fb96g0, na2d546sp, nknvvhfdr, nzw153r66, n1wwcd62w
- `found/reading`: nc94tqyb9, n98w20rpg
- `slice/public-read`: njxj772mg, nacj7yq2f
- `tool/case-checker`: nq2hqr0zk
- `slice/action`: nrc1mh7ag, nneeqyyyj
- `slice/case-document`: nacsc5zn1, npm2gc6pc
- `slice/case-drafts`: ny036h6wr, nhaf189te
- `slice/case-judging`: ntq7z3j2m
- `slice/contradiction`: n0febwv3y, np4yqcjs2
- `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb, ne7b6y98g, nmkxs8sep, nc11kfe82, nk6kedcxf, n6qvcnjc7
- `slice/export`: n3f7kadte, ng9whkjat, nmdz5sztv, ns9wy9tqn, nbh0zp46d
- `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h
- `slice/import`: nwyam7e8z
- `slice/network`: nhznt452y
- `slice/restore`: n049b2t3n, neqnpx95g, n4spg3m3e
- `substrate/interest-checks`: n2hg4t53r

</details>

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
