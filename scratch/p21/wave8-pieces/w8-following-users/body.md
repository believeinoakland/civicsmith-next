Tests start `slice/following` by one starter: the second job of "In what order" in `w8-following-contracts.md`, wave 8 of the splits.

- **`tools/world-following`**, a new package beside `tools/world-standing-acts` and resting on it. `startFollowingFamily` starts `slice/following` over what a world gives and answers its one handle as `readings`, `following` and `watches`. Beside it stand the lists a world spreads into its own: `FOLLOWING_FAMILY`, `FOLLOWING_FAMILY_HOLDS`, `..._FORGETTERS`, `..._RESTING`, `..._READINGS`, and `followingFamilyRebuilds`. The landing of the three pieces then changes the inside of this package, and no world.
- **The world of `slice/registers`** takes it. No case changed. No other world starts `slice/following`, but that package's own, which starts it by hand since the starter rests on it.

It stands in `pnpm-workspace.yaml`, `biome.json` and the pattern of `ci.yml`, as the starters before it.

**How it was checked:** `pnpm check packages/slice/registers` passed (types, and all its tests); `biome check` on the changed folders. No test was added. `main`, merged in since, brought only documents.

**Contract changes:** none; `canon merged --dry-run` raises no notice. **Must act:** none.

**The technical decisions, as the text of a harvest map §6 item** (decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words):

> **Tests start the family of `slice/following` by one starter.** The second job of the family's papers, for items 525, 528 and 529. (1) `startFollowingFamily` of `tools/world-following` asks a world for every field that the starts of the three papers name but `readings` and `following`, which one start gives the next. So it takes `acquiring` already, which only `slice/follow-readings` will use, and no world changes at the landing. *Tradeoff:* a world gives a handle that nothing reads until then. (2) The readers that the family gives others (`followsResting`, `watchedReader`, `interestTurns`) and the slots stay the world's to register, as with `startQuestionFamily`, since a world without the slots filled is one that is tested. *Tradeoff:* a few lines stay in each world. (3) Which package rests on documents is a list of its own, `FOLLOWING_FAMILY_RESTING`, since at the landing `slice/follow-readings` takes that place, while those that forget a document are two others together. *Tradeoff:* one list more, equal to another today. (4) `slice/registers` alone uses the starter now; its second user comes in wave 9 with `slice/register-imports`. *Tradeoff:* a package for one world, against a sixth package in the landing.

**Left open:** what the landing changes in the starter is listed by name in `docs/engineering/slices/port/owed/w8-following-users.md`. Nothing is asked of Bob.

**Known faults of this change:** none.

**Open notices it lands past** (item 533). It changes tests' set-up alone and no code or contract of a package, so it touches none of these:

- `slice/registers`, left to wave 9, which writes it anew: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `ne3tezdp4`.
- `slice/following`, left to this wave's landing: `nvxazjeqv`, `nm7bt8c7x`.
- Of packages that `slice/registers` only uses: `nkm9b30wj`, `nee07ts06`, `n37hemscx`, `nv22nhc78`, `n8texng9k`, `npn44n0kg`, `naj2pg6qt`, `nxztk9rnq`, `n0zwtcdgs`, `n1n934d00`, `n3cx6qkb4`, `n7zyr13hm`, `nt0sv4cvt`, `nt7g2rpeq`, `nz97qgqbb`, `n2jkf3f68`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
