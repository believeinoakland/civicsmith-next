`slice/sweeps` passed on the items of `slice/operations` until now. It now holds its own code: a sweep's runs, what each read, fetched and filed, matching, the proposals and the slate of what is due, in tables of its own. It registers the kind `sweep` with `slice/standing-acts`, and asks an address, and takes up a proposal of a watch or a request, through `slice/operations`, which keeps watches and named requests. This is the third step of [`w7-operations-contracts.md`](docs/engineering/slices/port/owed/w7-operations-contracts.md) (harvest map §6 items 525, 528, 529, 624).

- In step with it: `app/plane`, `edge/words` (a vocabulary `sweeps`), `tools/world-standing-acts`.
- Contracts in bytes: `slice/sweeps` 38,073; `slice/operations` 73,545 (94,554 before).
- What is owed: [`w7-sweeps.md`](docs/engineering/slices/port/owed/w7-sweeps.md).

## Flaws mended

Each with its test in `slice/sweeps`, but for the last.

- `nhdkf31v4`, both parts: a proposal is taken up only for the project it was made for (`other_project`), and a watch that stood already keeps in its history how a proposal of it was taken up.
- A run cut short takes up, as it ends, each page or link it had asked for and not noted yet. Before, a document it had filed stood in none of its runs and never counted towards the ceiling.
- A listing page that a run cut short never came to is told so, and is not said to be out of reach.
- A file refused by the formats that a sweep named before it was changed is asked for again, though the refusal came after the change.
- The id of a proposal that a call may not see is no position in the list of proposals (`yw3b6b`). `slice/following` and `slice/registers` have the same flaw on `main`: raised as `nexvbzeb9` and `ncfd20abg`.
- A page or link that is gone counts as gone since the first run that said so, unless one between found it there (`9jg1bq`).
- In a copy put back, a run asks again for what it waited for, and counts the fetch once.
- An archive's copy of a link no longer counts as its source answering. This one has no test of its own.

## How it was checked

- `pnpm check` of `slice/sweeps` and `slice/operations`, and `pnpm typecheck` of everything, before `origin/main` was last merged in. That merge changed neither package and had no conflict.
- After the merge, `pnpm check` of `app/plane` and `edge/words`, which both sides changed, and the four key lists: all pass.
- `ci` runs the rest, the tests of `slice/following`, `slice/import` and `slice/registers` among it, which use the changed starter.

## Contract changes, and who must act

Nobody must act; the page gives the reason for each. `canon merged --dry-run`: the merge would raise no contract notice.

- `slice/sweeps`: each item is declared here in the words it had, and everybody took it from this name already. `acceptStanding` refuses `other_project`, and no longer `project_unknown`. `ListingRead`'s `found` is `null` where a run ended before it came to the page. `Sweeps` and `takeOutOfForce` are the package's own handle, for the composition root and the tests' starter.
- `slice/operations`: the items of sweeps, proposals and the slate are removed. `OperationsStart` has lost `provenance` and `work`; `OPERATIONS_ITEMS`, `OPERATIONS_PACKAGE`, `startOperations` and `OperationsConsumer` changed, and all who use them are in step. A section is new for the package that sweeps, `judgeStanding`, `standAsked` and `captureCame` among it.
- Against the papers: `judgeStanding` answers an outcome, so that a refusal passes on which field is wrong or which address is closed; `captureCame` takes how the copy came, and is never `refused`.

## Technical decisions, as the text of a harvest map §6 item

**A sweep's runs, the proposals and the slate stand in one package, which asks addresses through the one that watches** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). In `slice/sweeps` and `slice/operations`, for items 529 and 624. (1) The fields of a proposed watch or request are judged by `slice/operations` alone. *Tradeoff:* a refusal crosses two packages before it is told. (2) An archive's copy of what is held already is told as such, never as the publisher's. (3) That a watch which stood already was taken up by a proposal is written as a change with its fields as they were. *Tradeoff:* its version moves, so a member who had it open reads it again before changing it. (4) A run that is cut short takes up what it asked for before it ends, whatever cut it. (5) A page that a run never came to has no finding. *Tradeoff:* whoever reads a run handles a `null`. (6) `acceptStanding` keeps what the caller's browser presents before it judges, as `changeSweep` does. *Tradeoff:* a refused taking-up has kept it. (7) The vocabulary `operations` still answers the codes of sweeps, by naming `sweeps`. *Tradeoff:* they are listed twice until `ui/intake` is next opened. (8) The item kind `sweep_condition` keeps its name and words. *Reading* of item 716: nothing removes a whole sweep. Nothing to fold.

## Left open

- For the landing of `slice/operations`: `readWatch`, `readNamedRequest`, and that a source went back where only an archive shows it (`njh20b4hs`). After it, `readSweep` and a project's own `dueSlate`. None of these is in a contract in force; they stand on paper.
- What item 715 rules for a sweep, a link whose data is held in a more final state, isn't built, as [`rulings-figures.md`](docs/engineering/slices/port/owed/rulings-figures.md) has it. No contract promises it yet.

No fault that this branch makes or leaves in the packages it changes is known. No question is raised for Bob.

## Notices

**Met here, to be closed by this pull request**
- `slice/operations`: `nhdkf31v4`, both parts.
- `slice/operations`, raised by a fold as this pull request was made ready, read and asking nothing of its code: `npftz65np` (item 753: the words it locks are in no table here; who gave something isn't kept here) and `n4dgxkmx8` (item 761: nothing here asks an archive which addresses it lists).
- `slice/sweeps`, the fold of the split, each read and asking nothing more: `n1h19z542`, `n1wm9dahz`, `n6cemq0eq`, `n9khf25d7`, `nd16wbzta`, `ndqn04zt0`, `nezkxmhcb`, `nf85ry8ae`, `nmcpgddzd`, `nngmfpj0f`, `nwqwaq4ct`, `nx9qdecv9`, `nxph46w1n`.

**Landed past (item 533), on a package this branch changes or only uses**
- `n7xhptww9` and `ns1tv0y74`, on `app/plane`: which words of other packages travel locked (item 753), and that releasing a litigation hold asks for the password (item 761). The branch changes only how operations' family starts there.
- `nrwahawp8`, on `intake/gathering`: `forgetRequestsUnder` throws where it is called as its contract says. Nobody calls it, and it is taken out when that package is next opened.
- On packages this branch only uses, and of whose code it changes none, the notices of items 753 to 761 among them, which came with the same fold: `intake/capture`: `nprwmqkdy`; `intake/fetch`: `nd3hpx892`; `intake/review`: `nnkdsm40d`, `n65d9kgw6`; `intake/withholding`: `nmnmdvkmd`; `kernel/ops`: `n5j07ntzj`; `kernel/provenance`: `nzc2vycb5`, `nka17xgcb`, `nsk3nhqh8`; `kernel/record`: `ng5164yk6`; `kernel/store`: `nf9cbt57t`, `nt62w7ha6`, `n2nefdezf`; `slice/looks`: `nzxwsqjw6`; `slice/standing-acts`: `nmdg8vjsh`, `n0gm1x7ne`; `intake/attestations`: `nn8bp77tz`; `substrate/entities`: `nzsjqsax0`; `kernel/record-declared`: `n3hfr0dkw`; `kernel/members`: `ntyrfbs7w`; `intake/interpretation`: `nvxapanfc`, `nrjyc6rtm`; `slice/public-read`: `nkj0kn8ec`, `n9c0mr00q`; `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `np5jffa8d`, `nafkzvvdn`, `nwcd1neqz`; `intake/inbox`: `n4jzhxe1a`; `intake/source-parts`: `nwyrwq1dw`; `intake/sources`: `nkrpg6nww`, `npr7hhmqe`, `n17r7dfn6`; `slice/case-drafts`: `nc592jb1s`, `n5msws6x6`, `nyezfg57s`; `slice/content`: `nnvqx8dy3`, `nnc71w5xb`, `naxbm0y1j`, `nce3mdwj9`, `nsepjj782`; `slice/contradiction`: `n0febwv3y`, `np4yqcjs2`, `n8r6sp0a0`, `n0fcppb25`, `nc85fdcgd`, `nqn2wz9ev`, `n3qjgaqkj`, `nmvekp1jh`, `nvp06gxkf`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`, `nx9n83903`; `slice/export`: `n0pt3bqa0`, `n2be8pv96`, `ncqzm428w`; `slice/following`: `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `ncayvgnvg`, `n3kk52dev`, `nexvbzeb9`; `slice/import`: `nwyam7e8z`; `slice/network`: `nhznt452y`; `slice/public-docket`: `nf5rxem3y`, `njfy28f6n`, `nsqam6kw6`, `ncykdtp8r`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `ns7x7np4w`; `slice/restore`: `n4geg7zeb`, `nq0kfnq5y`; `slice/review-copies`: `nzp6r9we3`, `n8y4jqzy2`; `slice/steps`: `n78rm7dc1`; `substrate/analysis`: `n2wrjj1pq`; `substrate/money`: `nzc6x7mf5`, `n14t40wmy`, `n1t7s6dg0`, `n30564cdd`, `nge3j8k0e`, `nk8rfxazz`, `n7rd7fr5g`; `substrate/organisations`: `nnw93yf3m`, `nb5p4229f`; `substrate/people`: `nqw6n8g1n`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `tool/case-checker`: `nht6agymd`, `nnswcq7ss`; `slice/action`: `nrc1mh7ag`, `nneeqyyyj`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`, `n8mn47ccv`, `n2k6q7cm4`; `slice/determinations`: `np71q4whx`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n5vtqatjy`, `n04wdshqh`; `slice/projects`: `njmekaycm`, `ndqwb1yt1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eo6uRf2uHgmdezUQLw
