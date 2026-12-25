The first piece of authority's family in wave 2 of the splits (`docs/engineering/slices/splits/ORDER.md`; harvest map §6 items 525, 528, 529, 531 to 533). `kernel/authority` is the next.

## What it does

- **`packages/kernel/members`**, below `kernel/authority`: the members, their capabilities, administrators, invitations and settings, with 11 tables and an `under_hold` of its own. The code is moved, its contract is the one written on paper.
- **New, from the paper:** `startMembers` and `MembersAsked`, `waysToJoin`, `hostingHolder`, `membership`, `membersByHandle`, `lastDepartureReader`, `registerDepartureWatcher`, `expungeMemberWords`, `memberWordsExpungedUnderHold`.
- **`kernel/authority`** asks `MembersAsked` where it read the members' table, and passes the moved items on. `ProjectLifecycle`, `LifecycleReader`, `lifecycleReader`, `ownProjects`, `ProjectOrigin` and `projectOrigin` are left to the next unit.
- **`app/plane`** starts both, and tells `intake/fetch` of a member's departure. **`edge/words`** has the vocabulary `members`; its words, and those of the refusals of joining and claiming, are among what a page for somebody outside the team begins with.
- **`ui/settings`:** Your account shows a member their own cover, and reads from `membership` whether it is published with their handle.
- **Promises that the code did not keep, mended:**
  - An access item offers its act only while the act could succeed.
  - An invitation records whether the operator made it.
  - The operator's proposal never carries an addition, and `outstanding` names those who can endorse again.
  - An administrator's unused invitation is withdrawn once somebody else becomes an administrator (question `q3jr50re4`).
  - A term is at most 36,500 days; a longer one made an invitation that threw.
  - Who is made an administrator keeps, for when they stop, the capabilities they were given.
  - `setPairingPublished` has the rung reversible, since an administrator's call sets another member's.
  - A long handle that is taken gets suggestions.
  - A founder whose handle is `admin` can be named in acts and reads.
- **Brought into step:** the declarations of `intake/fetch`, `slice/contradiction`, `kernel/credentials` and `slice/ai-accounts`, and the test worlds that start authority.

## How it was checked

Checked blind against the contract by two readers; their findings were real. All are mended here but two, raised as flaws on other packages (`n5maxxv4s`, `n23gykytp`). The corrections themselves were read by nobody else. `pnpm check` passed for the changed packages before the corrections (two failed under load and passed when run alone: `negpjgnty`, `n23gykytp`), and for `kernel/members` and `ui/settings` after them. After `main` was merged in (one conflict, in `edge/words`): the whole workspace type-checks, and `pnpm check` passes for the four packages that both sides changed, `edge/words`, `app/plane`, `intake/fetch` and `slice/ai-accounts`. `ci` runs the rest.

## Contract changes, and who must act

- `kernel/authority` `expungeWords`, `WordsItem`, `authorityWordsExpungedUnderHold`: must act, `slice/action`, which reads two feeds of words expunged under a hold once it reads any.
- `kernel/authority`, every other item that moved: passed on with the same name and type, but for the hold it takes. Must act: none.
- `kernel/members`: `MemberFacts`, `memberFacts` and `ownFacts` give a member their own cover; `endorseAdministrator` tells of the withdrawal; `TermMalformed` of the bound; `setPairingPublished` of its rung. Must act: none.
- `intake/capture` `RestingReader`: its comment names `kernel/passages`, which has `restingOutside` now. Must act: none.

## Technical decisions, as the text of a harvest map §6 item

> **Who the members are stands in `kernel/members`, below `kernel/authority`** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It carries out items 528, 529 and 543. (1) A departure is told once the deactivation is committed, and `app/plane` opens fetch's transaction for it. *Tradeoff:* the root writes through fetch's handle until `intake/member-sign-ins` offers a form of its own. (2) An administrator's unused invitation is withdrawn when somebody else becomes one (*reading of `xr00fe` and `bge0y3`*, before Bob as `q3jr50re4`). *Tradeoff:* two invited at once need a second link. (3) An administrator who stops holds what they were given before; the founder, and whoever was invited as one, all three capabilities (*reading of `nymgbb` and `ghzhnq`*). (4) `ownerlessProjectsReader` asks where each owner stands. *Tradeoff:* one more read for each. (5) `membersByHandle` matches the beginning as text. *Tradeoff:* no index narrows it; teams are small. (6) `by_operator` is in the table's first step and `under_hold.project` keeps its nullable column. *Tradeoff:* the type, not the table, says that it is filled; no installation exists yet. (7) The state's variable in members is still `auth`. *Tradeoff:* an old name, so that git shows the moves.

## What is left open

`docs/engineering/slices/port/owed/w2-members.md`: what `ui/feed`, `ui/settings`, `ui/entry` and `ui/intake` can now show, and `slice/action`'s two feeds.

Known faults of this unit: none. Question for Bob: `q3jr50re4` on `xr00fe`.

## Notices

- **Met here,** to be closed with this pull request: on `kernel/authority` `nff7mmk7k`, `n44x1xgev`, `nqpdcgc5e`, `ntbtedhy6`, and `nxv14t6em`, which asks nothing of the code, since neither package holds anything of a source; on `ui/settings` `nfahaghap`, `n2texabes`; on `intake/capture` `nq80w5dgj`, a comment.
- **Not touched** (item 533), on packages this branch changes:
  - `n5maxxv4s` (`intake/fetch`): on `main` fetch is told of no departure, and here it is told of each; but a member brought back before fetch's next wake, where telling it failed, keeps their browser. The mend is in the contract on paper of `intake/member-sign-ins`, which needs this branch first.
  - `negpjgnty` (`intake/file-safety`), `n23gykytp` (`slice/restore`): tests that fail on a loaded machine, their causes not proven.
  - Item 556, a team's two kinds of copy, on code this branch doesn't touch: `n2ajsad55`, `npkpqvx27` (`app/plane`); `nsrappgfp` (`intake/capture`); `n58cx2a6h` (`intake/file-safety`); `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y` (`intake/sources`); `nvfkdrc91` (`kernel/credentials`); `nk2d1jxeq` (`slice/ai-accounts`); `nftb6qz2c` (`slice/contradiction`); `n5e0wt0r1` (`slice/docket`); `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `nyrt5zb4p`, `nzk02016z`, `n6c5b8h02` (`slice/restore`); `nnnfe0pwq` (`substrate/money`); `nrmq5g5hj` (`ui/settings`).
  - Items 558 and 559, on responses' arrivals, archived copies and what a court order removes, code this branch doesn't touch: `n37hemscx`, `n881bme8q` (`intake/capture`); `naw8jef0m`, `ng6t9m0y6`, `nv5nq3h98`, `n5cqa3wqb`, `nab5ntm9r`, `ne7b6y98g`, `nj9dh2yzk` (`slice/docket`).
  - Of these only the declarations or the test world change here, and each notice is for the package's own later wave: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n2my9c2kt` (`intake/capture`); `ne2r2j8zp`, `nnd1cd54m`, `ncv8x44bz` (`slice/ai-accounts`); `n0febwv3y` (`slice/contradiction`); `n0hpsbvde`, `n94a77hjq`, `nyfgf1s8y`, `ng4reptpa`, `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `n74nm8zmk`, `nrfdfpwrn` (`slice/docket`).
- **On packages this branch only uses, and doesn't change:** `nth26ce81` (`kernel/store`); `nt24c0r7d`, `nc81j0dzq`, `nzc2vycb5` (`kernel/provenance`); `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv` (`slice/export`); `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p` (`slice/following`); `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae` (`slice/inquiry`); `njkw330j4` (`slice/looks`); `nsge677kq`, `n66wnxbqy`, `n8a83rg7f` (`slice/publication`); `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y` (`slice/registers`); `ndr821k2t`, `n6a7ev269` (`substrate/analysis`); `nq7rqpe67` (`substrate/norms`); `n6kdt9e6v`, `nyxxf5yaz`, `nj4eqstbz`, `n7w8yvbcx` (`substrate/time`); `nrc1mh7ag` (`slice/action`); `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h` (`slice/filings`); `nx6xfn98f`, `ntz2fwgdq`, `nzqzsrf99`, `nsht4gy8k`, `ndbpzm81t` (`slice/understanding`); and of item 559 `njxj772mg` (`slice/public-read`), `ne355a6s9` (`slice/inquiry`), `nhznt452y` (`slice/network`), `n2vk7fsz0` (`slice/publication`), `nacsc5zn1` (`slice/case-document`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
