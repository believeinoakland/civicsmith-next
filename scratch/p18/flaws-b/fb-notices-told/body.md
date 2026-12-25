The contracts of `slice/export` and `slice/restore` say that a member's queue shows three notices, and nothing asked for them. Now the queue does:

- **A copy was begun** (`EXPORT_BEGUN`, `export-1`): to every administrator, one item for each of the newest 200 exports in the log. It says which kind of copy, when, by whom, the reason, the bound and whether there are older ones, and offers `exportLog`.
- **A copy leaves out leads of yours** (`LEADS_LEFT_OUT`, `export-2`): to the author of the private leads alone. It says when, how many and the bound, and never the reason. While a lead shared now would still go along, it says so.
- **Who gets in first was named** (`FIRST_IN_NAMED`, `restore-1`): to every administrator, one item for each naming, with the reason. The same item later says that the person got in.

All three are Noticed, can't be set aside, and sit under "Your team's Civicsmith". Each item and its op answer from one function, so they agree. `app/plane` gives both packages their hold on the queue, `edge/words` has the words, and the tests of `tool/team-copy` give the holds too.

Two things were mended on the way. After a purge of a whole restored copy, `letInNotices` forgot which copy it was put back from and said that nobody had got in; it now reads that from the log, which no purge clears. And whether a password was chosen by an earlier link is judged by the next naming itself, not by the next one in the answer.

## How it was checked

- `pnpm check` of `slice/export`, `slice/restore`, `app/plane`, `edge/words` and `tool/team-copy` passed after an earlier merge of main (153 tasks, 0 failed). There are three new cases, one for each item; the one of restore asks again after a whole purge.
- An independent check found four faults in the first version, all mended here: the tests of `tool/team-copy` didn't give the new holds, a purge lost who got in, exports and namings brought in a copy weren't told, and a tally row wrongly meant "begun here".
- Main was merged in again at a9d3bc0a1, without a conflict. Both sides had changed `app/plane`, so it alone was checked again (136 tasks, 0 failed). 618 and 619, merged since, change none of these files. `ci` runs the rest.
- The key lists are current.

## Contract changes, and who must act

- `ExportStart.items` and `RestoreStart.items` are new and required. Their users, `app/plane` and the tests of `tool/team-copy`, give them here.
- New in `slice/export`: `EXPORT_BEGUN`, `ExportBegunCode`, `LEADS_LEFT_OUT`, `LeadsLeftOutCode`, `EXPORT_ITEMS`. New in `slice/restore`: `FIRST_IN_NAMED`, `FirstInNamedCode`, `RESTORE_ITEMS`.
- Comments alone: `startExport`, `leftOutNotices`, `startRestore`, `letFirstIn`.
- Nobody must act. `canon merged --dry-run` says the merge raises no contract notice.

## Technical decisions, for harvest map §6

**The queue tells of each copy begun, each lead left out and each naming of who gets in first** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends the flaws `ns9wy9tqn`, `nbh0zp46d` and `n4spg3m3e`. (1) `slice/export` and `slice/restore` raise the items themselves, each from the function its op answers from. Their hold on the queue is a required part of what starts them, so a start that forgets it doesn't compile; one bound wrongly throws at startup. (2) *Reading* of `pg8wrt` and `ztvy8h`: every administrator is told of the newest 200 exports in the log, those a copy brought with it among them. The same holds of namings, without a bound. *Tradeoff:* after a copy is put back, administrators are told again of what some were told in the old place. Nothing that travels shows who was told there, so leaving them out could leave somebody untold. (3) What an export left out of a member's leads is told only where it was taken, since that doesn't travel. (4) The bound stands in each item's detail, there being no item for the whole list. *Tradeoff:* the sentence repeats. (5) A naming of an earlier copy always reads as named, never as entered: when that person got in doesn't travel. (6) The kind of copy is said by a code of its own. *Tradeoff:* the sentence for a complete copy stands unused until one can be made.

## Left open

When a complete copy can be made, `EXPORT_BEGUN` must say who signed it, and the members who may see sources must be told that one was asked for (`pg8wrt`). None can be made yet: every copy is a reduced one, so nothing is left unsaid today. That goes with the complete copy (item 556).

No fault is known in what this changes. No question for Bob.

## Notices

- **To be closed with this pull request:** `ns9wy9tqn`, `nbh0zp46d`, `n4spg3m3e`.
- **Lands past**, none bearing on what this changes:
  - Item 556's two kinds of copy, which ask for the complete copy, and this builds none. `slice/export`: `n3f7kadte` `nabnj6w2t` `nap4j8g1v` `ng9whkjat` `njswq6e80` `nmdz5sztv` `ntq0d6rf9` `nxv0wrp77`. `slice/restore`: `n049b2t3n` `neqnpx95g` `nrm72yf4t` `n6c5b8h02`. `tool/team-copy`: `n5qwgj44g` `nbjhtb5sp`. Of these `nmdz5sztv` comes nearest: the kind of copy it asks for is said here, the signer waits as above.
  - 138 on packages that `app/plane` and `edge/words` only use. This changes no code of those packages, and none of the notices is about exports being told, leads left out or who gets in first:
  - `kernel/store`: `n1stn6078`
  - `substrate/entities`: `nxztk9rnq`
  - `found/calc`: `nyx6sqxfa`
  - `kernel/provenance`: `nc81j0dzq` `nzc2vycb5` `n64q7711z`
  - `slice/looks`: `njkw330j4` `npn44n0kg`
  - `slice/network`: `nhznt452y`
  - `slice/public-read`: `njxj772mg` `nacj7yq2f`
  - `slice/publication`: `nsge677kq` `n66wnxbqy` `n8a83rg7f` `n2vk7fsz0` `n4v0831jb` `njm2e91yz` `n7h0qgxn4`
  - `substrate/analysis`: `ndr821k2t` `n6a7ev269` `n72b7t8zg` `n89fb96g0` `na2d546sp` `nknvvhfdr` `nzw153r66` `n1wwcd62w`
  - `tool/case-checker`: `nq2hqr0zk`
  - `intake/capture`: `nee07ts06` `n9n5sk9q0` `njh20b4hs` `n37hemscx` `n16sk35x1`
  - `fleet/browser`: `nckq250j3`
  - `slice/inquiry`: `nwzbapbnm` `nwn652cc4` `nmrthqe10` `n0x4kyta4` `nsebscrpg` `nh6bnf90p` `nc31fb0qs` `nb2csc3hn` `nv84d3xgn` `nhcsqv9qm` `n67v3w6ae` `ne355a6s9` `nnc7r9c5w`
  - `intake/acquisition`: `nr3kac6vw` `nnht6tt7j` `n0zwtcdgs` `n1n934d00` `n3cx6qkb4` `n3rkpvz5n` `n7zyr13hm` `na52qc09t` `njvvn30w9` `nnhw9c918` `nt0sv4cvt` `nt7g2rpeq` `nz97qgqbb` `nzg5cefm2`
  - `intake/sources`: `n4hm1vaqs`
  - `slice/case-drafts`: `ny036h6wr` `nhaf189te` `n4wt9zenx` `nk27zmq85`
  - `slice/content`: `nc9mbjwqb` `nnvqx8dy3` `n1jxr3j7h` `n6hvpf8t4` `nd6nyqjsr`
  - `slice/contradiction`: `n0febwv3y` `np4yqcjs2` `nvjy63jwf` `n8r6sp0a0`
  - `slice/docket`: `nc2c5ew9c` `nw64wzkr0` `ng4vytzhb` `ne7b6y98g` `nmkxs8sep` `nc11kfe82` `nk6kedcxf` `n6qvcnjc7`
  - `slice/following`: `n115fsra4` `n78qx3m7p` `nakhwgshs` `nvxazjeqv` `npsqh258p` `n4s597928` `n61cbh9n0` `n79zcpkv1` `ng2x76b13` `nmbk0zfmj` `nmmmxn7s4` `nqy6zn6pr` `ntcb6n2te` `nz0dwfz22` `nm7bt8c7x`
  - `slice/import`: `nwyam7e8z` `nbxkpj8c5` `nbzw8jef0` `nqj33snp2` `ns2nfv5j7` `ntqw7s2px` `nwvbmjxgc`
  - `slice/operations`: `n5ae0wmy8` `npecr7ev7` `nka9vbk56` `nhdkf31v4` `naj2pg6qt` `nmf4hxn43` `nmwjpwrxa`
  - `slice/registers`: `n5xgxk5p4` `neef2n7at` `new10q472` `nrn5g6s3d` `n2363re3q` `nz270fskv` `n1h7danhm` `nxtynbw0y` `nnzb0y2g2` `ndq3mkvfv` `n86xc76wj` `nvh6jw4jr`
  - `slice/case-facts`: `njmxs004w`
  - `slice/case-document`: `nacsc5zn1` `npm2gc6pc`
  - `found/reading`: `nc94tqyb9` `n98w20rpg`
  - `slice/action`: `nrc1mh7ag` `nneeqyyyj`
  - `slice/case-judging`: `ntq7z3j2m`
  - `slice/filings`: `nycr84pmv` `nn26qb5gn` `nd769mwqm` `npkrne1nr` `n4n4mt5xs` `nb42zqkk4` `nhhkz177h`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
