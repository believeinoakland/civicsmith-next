**What it does.** `slice/ai-catalog` gets its code, moved from `slice/ai-accounts` on the conditions of item 557: the list of AIs and its reader, the AIs allowed, the checks required and written, what is kept away from AI, a team's own AI and its tests, their 13 tables, and the consumers `ai-list` and `ai-catalog-upkeep`.
- `slice/ai-accounts` now rests on it, drops the 95 items that left, and fills its slot (`AccountsOnPlans`) for what a new list, or the end of a team's own AI, does to accounts. `aiChanges` merges the changes of both packages.
- `app/plane` starts it, and `edge/words` and the test world of `slice/restore` are in step.
- Comments of `dist/ai-list` and `fleet/ai-tester` that named the old package are mended.

Faults of the moved code, mended here:
- `followTest` wrote a test down as stopped, though the tester was never asked, where the stop came while the upkeep read it.
- `sendTestResults` sent the results twice where two sendings ran at once.
- `allowAis`, `switchAccount`, `acceptWarning`, `setAccountAis`, `setLimits` and `lendable` read the catalog before a later wait, and `credential` didn't wait for the shipped list.
- `connectAccount` could put an account on the plan of an AI removed meanwhile.
- The name by which a gone model was looked up could be read in two ways.

**How it was checked.** A blind check read the unit; its nine findings were all real and are mended in 58bb6c1f, a commit that it hasn't read. No contract changed for them. `pnpm check` passed over the five packages before those mends, and after them over `slice/ai-catalog` and `edge/words`. `main` was then merged in without a conflict, and `app/plane` and `edge/words`, which both sides changed, passed again (138 tasks, none failed). They passed once more on this branch joined with pull request #508, the same files as `main` has since this one merged; that joining (ef926225) was pushed after the merge and adds nothing. Not run here since the mends: `slice/ai-accounts`' own tests, and those of `slice/restore`; `ci` runs them. `canon package-keys --check --since origin/main` is clean, and `canon merged --dry-run` would raise no contract notice.

**Contract changes**
- `slice/ai-catalog`: the paper's contract, with today's words where the paper has item 534's (`OwnAi`, `saveOwnAi`, `removeOwnAi`). Beside the paper, `CatalogNow.plans` is new, for `chooseAssistant`. Must act: nobody. What is new is used by `slice/ai-accounts` alone, in step here.
- `slice/ai-accounts`: 95 items left, `aiChanges` goes by the instant over both packages, and `AiAccountsReach` keeps `send`. Must act: nobody. Every user already takes the 95 from `slice/ai-catalog`.
- `dist/ai-list`, `fleet/ai-tester`: comments alone. Must act: nobody.

**Technical decisions** (for a harvest map §6 item)

`slice/ai-catalog` has its code (technical, by the session under items 208 and 243).
1. Its tables begin in their final shape, and `slice/ai-accounts` drops its step for checks, since nothing is installed (529). Tradeoff: a development copy with rows loses those settings, or must be made anew.
2. The accounts act in the catalog's own transaction, so a list and what it does to accounts land together. What the removed accounts presented is done away with right after. Tradeoff: where the program stops between, the upkeep does it later, after its usual grace.
3. Until the accounts are registered no list is taken, and the shipped one isn't marked as judged.
4. `offered` answers `needs_newer_release` for an AI there is none of. Reading: the type has no nearer word.
5. The built-in account is given in the transaction of the choice, or of the list, from the list held.
6. An own AI may be connected by federated credentials, since only a provider's sign-in is left out; a provider that the deployment doesn't name is refused `federation_absent`.
7. Changes of one instant read the accounts' first, then the catalog's.
8. The daily sending of counts stays in `slice/ai-accounts`, as the consumer `ai-counts`, until `slice/ai-use` has its code. Tradeoff: it moves twice.
9. Three support files of the tests stand in both packages. Tradeoff: two copies to keep.

**Left open** (`docs/engineering/slices/port/owed/w3-ai-catalog.md`)
- What the gateway is told of a team's own AI (item 534) is the next unit's, `w3-own-ai-gateway`. Until then `slice/ai-catalog` promises what `slice/ai-accounts` did on `main`.
- `shareCounts`, `send` and `ai-counts` go to `slice/ai-use` with its code.
- The contract of `slice/ai-accounts` is 113,655 bytes, over the limit of 100,000, until `slice/ai-use` takes its items. That of `slice/ai-catalog` is 69,435.

**Known faults.** None in what the branch brings.

**Notices**
- Closed by this pull request, asking nothing of the code as it now is: `njgnczs93` (`41ck40`) and `ncv8x44bz` (`kafe1f`), what each package holds, now true; `nk2d1jxeq` (`j69h1r`), since neither package has a table of a source.
- Landed past, on the packages changed: `nn00y8wa1`, `nnd1cd54m` (`x25wvn`) and `ne2r2j8zp` (`jg6v82`): telling the gateway of an own AI, which rests on `fleet/keyholder`'s new code and is the next unit's; the acts are moved here with the promises they had. `n2ajsad55`, `npkpqvx27` (`app/plane`) and `n049b2t3n`, `neqnpx95g`, `nrm72yf4t`, `nyrt5zb4p`, `nzk02016z`, `n6c5b8h02` (`slice/restore`): the two kinds of a team's copy (item 556), not built yet; the branch only starts one more package there. `n23gykytp` (`slice/restore`): a test that failed once under load, its cause not known; the branch adds only the new package to that test world.
- Landed past, on packages that `app/plane`, `edge/words` and `slice/restore` only use, none of whose code the branch touches:
  - `slice/public-read`: `njxj772mg`
  - `kernel/record`: `n45wrp3g6`
  - `kernel/store`: `nth26ce81`
  - `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`
  - `intake/fetch`: `n5maxxv4s`
  - `intake/sources`: `n4hm1vaqs`
  - `kernel/provenance`: `nt24c0r7d`, `nc81j0dzq`, `nzc2vycb5`
  - `slice/contradiction`: `n0febwv3y`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`
  - `slice/export`: `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`
  - `slice/looks`: `njkw330j4`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`
  - `substrate/analysis`: `ndr821k2t`, `n6a7ev269`
  - `substrate/norms`: `nq7rqpe67`
  - `substrate/time`: `n6kdt9e6v`, `nyxxf5yaz`, `nj4eqstbz`, `n7w8yvbcx`
  - `slice/case-document`: `nacsc5zn1`
  - `slice/action`: `nrc1mh7ag`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`

**Questions for Bob.** None.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
