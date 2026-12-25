**What it does.** Mends one known flaw of `main`, `n45wrp3g6`. Where a team's copy put back holds changes but did not carry its feed's key, the new key was drawn by SQLite's `randomblob(32)`. It is now drawn from the Randomness given to `recordRebuild`, as every other feed's key is (`kr2j97`). `app/plane` gives it, and so do the tests of `slice/restore`. The key's form and length are the same, a scope with no feed still gets no key, and each scope still gets its own.

In `ui/published`, the contract's `publishedCase` and each row of the list of published cases now cite `5c6yd3`. Pull request 508 had cited it at the list, written the key list again and met its notice, `nmv8j1tjq`.

**How it was checked.** `pnpm check` of `kernel/record`, `ui/published`, `app/plane` and `slice/restore` passed. After `main` was merged in with 509, the last three were checked again and passed; `main` had changed nothing in `kernel/record`. Biome is clean. One assertion was added, for the mended flaw, in a case that already stood: the new key comes from the randomness the rebuild was given.

**Contract changes.** `kernel/record` `recordRebuild` takes a third parameter, `randomness`. Nobody must act: both callers are changed here.

**Decisions, for harvest map §6:**

> **The key of a feed put back without one is drawn from the randomness the program is given** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; it carries out items 531 and 533, and none of it is Bob's words). (1) `recordRebuild` of `kernel/record` takes the Randomness as its last parameter, and `app/plane` gives it the one that it gives every package. It isn't read from the record kernel, which holds one too, since the rebuild is given the store's handles and no kernel. *Tradeoff:* a caller passes the same value twice, once to `createRecord` and once here. (2) The key is made by the same function as the key of a scope's first change, so the two can't come to differ in form.

**What is left open.**

- `n91sf3k3j` (`ui/published`, `t5w5rx`): an edition that a court order reached is to say what was done and why. That note comes with `slice/publication`'s own unit, in wave 5 (item 559, `wp95fe`). It stands in this unit's page of what is owed. This branch adds only citations there.

**Known faults of this change:** none.

**Notices on what the changed packages use, which this branch lands past** (item 533). It touches none of what they are about:

- The two kinds of a team's copy (item 556), not built yet: `n2ajsad55`, `npkpqvx27` (`app/plane`); `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `nyrt5zb4p`, `nzk02016z`, `n6c5b8h02` (`slice/restore`); `nth26ce81` (`kernel/store`); `n4hm1vaqs` (`intake/sources`); `nc81j0dzq`, `nzc2vycb5` (`kernel/provenance`); `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv` (`slice/export`).
- What a court order reaches (item 559), wave 5: `njxj772mg` (`slice/public-read`), `nacsc5zn1` (`slice/case-document`), `ne7b6y98g` (`slice/docket`), `n8a83rg7f`, `n2vk7fsz0` (`slice/publication`).
- `n23gykytp` (`slice/restore`): its tests under a loaded machine. The cause isn't known, and only one argument changes in those tests here.
- Flaws in the code of packages that `app/plane` only uses, each with its own job: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb` (`slice/docket`); `n5maxxv4s` (`intake/fetch`); `n7w8yvbcx` (`substrate/time`); `n9n5sk9q0` (`intake/capture`); `nt24c0r7d` (`kernel/provenance`); `njkw330j4` (`slice/looks`).
- `n37hemscx` (`intake/capture`): how near in time an archived copy must be (item 558), for that package itself.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
