The first job of the family whose contracts are on paper (`docs/engineering/slices/port/owed/w7-operations-contracts.md`, "In what order", 1): the users of `slice/operations` are brought into step before any of its code moves. No promise to a member changes.

- **`tools/world-standing-acts`, new:** `startStandingActsFamily` starts `slice/operations` for a test and answers its handle as `acts` and as `operating`. It rests on what `tools/world-capture` and `tools/world-acquisition` answer. Beside it are the lists that a world spreads into its own: declarations, bundles with kinds of work and of items, forgetters, readings and rebuilds.
- **The worlds** of `slice/following`, `slice/import` and `slice/registers` take it. What each chose stays as it was, and no case changed.
- **The starts:** `slice/import` and `slice/registers` take `acts: StandingActs` in place of `operating`, for `fetchingPause` alone. `slice/following` takes it beside `operating`, for the pause and the addresses closed. `app/plane` gives each `acts: operating`.
- **The clock:** `slice/following` and `slice/registers` take `@civicsmith/clock`, and their copies of `time.ts` are gone (their part of `nfbztdag1`, which stays open for the packages left).

**How it was checked:** `pnpm check`, whole and once each, of `slice/following`, `slice/import`, `slice/registers` and `app/plane`: all passed. The last two ran after main was merged in, which brought documents alone. Biome, and the key lists by `canon package-keys --check`, are clean.

**Contract changes, and who must act:** `FollowingStart`, `ImportStart`, `RegistersStart` -> none: only the composition root and tests' worlds start them, and all are in step here. `canon merged --dry-run`: no contract notice.

**Technical decisions, for harvest map §6:**

> **The users of `slice/operations` take the handle of `slice/standing-acts` before its code moves, and tests start the family by one starter** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). The first job of the family's five, for items 525, 528 and 529. (1) The declarations of `slice/following`, `slice/import` and `slice/registers` name `slice/standing-acts` in `dependsOn` already, though that package isn't bound yet; the last two no longer name `slice/operations`, none of whose ops they call. So no landing opens them for it. *Tradeoff:* until the first landing a declaration names a package that the store doesn't know, which it doesn't refuse. (2) `startStandingActsFamily` of `tools/world-standing-acts` asks a world for every field that the three papers' starts name, but for the handles that one start gives the next. *Tradeoff:* once the code has landed, it still asks for all of them in one list, whichever piece takes each. (3) It has a list of forgetters, as the starter of acquisition's family has, since each world names those to capture; `slice/sweeps` joins it with its landing. (4) It answers no handle of `slice/sweeps`, since no world takes one. (5) *Reading:* the slots stay the world's to fill, since no world of the three filled any.

**Left open:** what each landing does is in `docs/engineering/slices/port/owed/w7-operations-users.md`, "Owes". `tools/template/README.md` doesn't name the starter yet, since this unit wasn't to change that package. No question for Bob came up.

**Known faults:** this unit adds none and met no new one.

**Notices this lands past** (item 533), each read, none on what the branch changes:

- `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`, `nm7bt8c7x`, `n4xy4nd6h`: wave 8's, which writes the pieces anew.
- `slice/import`: `npf3wx2xw` (the two kinds of a team's copy, item 556); `nwyam7e8z`, `nz2svs4qt` (item 606); `nmee9kmve` (wave 9).
- `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`: wave 9's.
- `slice/operations`: `naj2pg6qt`: the landings' after this.
- Of packages these only use, each with its own wave or ruling:
  - `intake/capture`: `nee07ts06`, `njh20b4hs`, `n37hemscx`, `n16sk35x1`, `nv22nhc78`
  - `intake/acquisition`: `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `nzg5cefm2`
  - `kernel/provenance`: `nc81j0dzq`, `nzc2vycb5`; `kernel/record-declared`: `n2jkf3f68`
  - `slice/looks`: `npn44n0kg`; `slice/inquiry`: `nsebscrpg`, `nc31fb0qs`, `n67v3w6ae`
  - `substrate/entities`: `nxztk9rnq`; `found/readers-civic`: `nkbysawzf`; `found/jurisdictions`: `nkm9b30wj`
  - `slice/case-document`: `nacsc5zn1`, `npm2gc6pc`; `slice/case-facts`: `njmxs004w`; `slice/case-judging`: `ntq7z3j2m`; `tool/case-checker`: `nq2hqr0zk`; `slice/case-drafts`: `nk27zmq85`
  - `slice/public-read`: `njxj772mg`, `nacj7yq2f`; `slice/publication`: `nsge677kq`, `n8a83rg7f`, `n2vk7fsz0`, `n4v0831jb`, `njm2e91yz`, `n7h0qgxn4`
  - `slice/contradiction`: `np4yqcjs2`; `slice/export`: `n3f7kadte`, `ng9whkjat`, `nmdz5sztv`; `slice/restore`: `n049b2t3n`, `neqnpx95g`

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
