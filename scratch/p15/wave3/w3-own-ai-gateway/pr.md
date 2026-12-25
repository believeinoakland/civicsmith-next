**What it does.** When an administrator adds an AI that isn't listed and that takes a pasted key, Civicsmith now tells the team's gateway of its address by itself, through the keyholder, and takes that away again when the AI is removed (item 534, `x25wvn`, `jg6v82`).
- `slice/ai-catalog`: its contract is the paper's, which is taken out of `splits/contracts/`. A new table, `own_ai_at_gateway`, holds how far each AI is with the gateway. Its name there is drawn, and the row written, in the transaction that adds the AI; each ask is written before it is made. `ai-catalog-upkeep` finishes what an act began. The address of a saved AI, and whether it takes a key, can't be changed.
- Where Civicsmith can't tell the gateway, an administrator makes the entry by hand and gives its name.
- `slice/ai-accounts`: a corrected name stops the accounts whose keys went by the old one until the key is entered again (`doorChanged`). It answers whether any key of a removed AI may still be at the gateway (`keysGone`). `AiAttention` tells administrators of a name to give, and of what was left at the gateway.
- `edge/words` has the words of all this. `app/plane` hands the catalog the keyholder's client.
- Migrations: a name given before becomes the administrator's; an AI without one takes no key, as before.

Also mended: a key readied while the plan's door changed is refused; `saveOwnAi` answers `ai_unknown` for an AI removed while it waited; and `edge/words` no longer says "Refused by its provider" where the provider refused nothing.

**How it was checked.** A blind check read the unit. Its four findings were all real and are mended in 868971ad, a commit that it hasn't read; the new case for the first wasn't run against the old code. `pnpm check` passed over `slice/ai-catalog`, `slice/ai-accounts` and `edge/words` after the mends. `main` was then merged in without a conflict, and `app/plane` and `edge/words`, which both sides changed, passed again. `canon package-keys --check --since origin/main` is clean, and `canon merged --dry-run` would raise no contract notice. Nothing was tried with a real gateway. Not tested: `keysGone` for a place recorded before places kept their plan, which is taken as possibly the plan's own unless an account has it.

**Contract changes**
- `slice/ai-catalog`: as its paper has it (`OwnAi`, `saveOwnAi`, `removeOwnAi`, `AtGateway`, `CatalogNow.atGateway`, `AiCatalogReach.gateway`, `AccountsOnPlans`), and two things beyond it: `AtGateway` has a fifth cause of `to_be_typed`, `put_back`, and `removeOwnAi` a fifth answer, `not_known`. Must act: nobody. `edge/words`, `app/plane` and `slice/ai-accounts` are in step here; `ui/entry`, `dist/ai-list` and `slice/assistant` use none of what changed but by its comment.
- `slice/ai-accounts`: `AiAttention` has `gateway_name` and `left_at_gateway`; the comments of `Connection` and `NotConnected` cover a corrected name. Must act: nobody. `edge/words` has the words, and `slice/ai-use` passes the type on as it is.

**Technical decisions** (for a harvest map §6 item)

What the gateway was told of a team's own AI is kept by the installation that told it (technical, by the session under items 208 and 243; it carries out item 534, Bob's, and goes on from item 567; none of it is Bob's words).
1. Nothing of the gateway travels in a team's copy, neither what was told nor a name typed there. In a copy put back an administrator gives the name by hand, or removes the AI and adds it again. *Reading* of `x25wvn`: a copy put back doesn't tell the gateway by itself, since the permission is used only as an administrator adds or removes an AI. Tradeoff: this holds also where the copy stands in the same Cloudflare account.
2. Removing such an AI answers `not_known`, since what the earlier Civicsmith told may still stand.
3. No answer, or one that can't be read, counts as unanswered, and is asked again every 15 minutes by the same name, without end. Tradeoff: a keyholder that is gone for good is asked on.
4. That the gateway was told outweighs another ask's refusal, whichever came first; a name typed stands over both.
5. A corrected name also stops an account that serves by another way while a key is being entered for it. Tradeoff: it stops though what it presents still holds.
6. No name of the form Civicsmith draws, whichever installation drew it, and no listed plan's door, is taken from an administrator.

**Left open** (`docs/engineering/slices/port/owed/w3-own-ai-gateway.md`)
- `gateway_name` and `left_at_gateway` move to `slice/ai-use` with the rest of `AiAttention`, when it has its code.
- The screen of `jg6v82` isn't built; whoever builds it meets `put_back` and `not_known` too.
- The contract of `slice/ai-accounts` is 114,277 bytes, over the limit of 100,000, until `slice/ai-use` takes its items.

**Known faults.** None in what the branch brings.

**Notices**
- Closed by this pull request: `nn00y8wa1` (`slice/ai-catalog`), `nnd1cd54m` and `ne2r2j8zp` (`slice/ai-accounts`), built here; `nb9m3nd98` (`slice/ai-use`), whose code this rule asks nothing of, since it only passes on what is built here.
- Landed past, on a package changed: `n2ajsad55`, `npkpqvx27` (`app/plane`): the two kinds of a team's copy (item 556), not built yet; the branch only hands the catalog one client there.
- Landed past, on packages that `app/plane` and `edge/words` only use, none of whose code the branch touches:
  - `kernel/store`: `nth26ce81`
  - `found/civil-time`: `n5jmgdzwd`
  - `kernel/instance`: `n7j9tkp30`
  - `slice/public-read`: `njxj772mg`
  - `intake/capture`: `nee07ts06`, `n9n5sk9q0`, `njh20b4hs`, `n37hemscx`
  - `intake/fetch`: `n5maxxv4s`
  - `intake/sources`: `n4hm1vaqs`
  - `kernel/provenance`: `nt24c0r7d`, `nc81j0dzq`, `nzc2vycb5`, `nqk77h66s`
  - `slice/action`: `nrc1mh7ag`
  - `slice/case-document`: `nacsc5zn1`
  - `slice/contradiction`: `n0febwv3y`
  - `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`
  - `slice/export`: `n3vnae3ns`, `ng9whkjat`, `nmdz5sztv`
  - `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`
  - `slice/following`: `n115fsra4`, `n78qx3m7p`, `nakhwgshs`, `nvxazjeqv`, `npsqh258p`
  - `slice/inquiry`: `nwzbapbnm`, `nwn652cc4`, `nmrthqe10`, `n0x4kyta4`, `nsebscrpg`, `nh6bnf90p`, `nc31fb0qs`, `nb2csc3hn`, `nv84d3xgn`, `nhcsqv9qm`, `n67v3w6ae`, `ne355a6s9`
  - `slice/looks`: `njkw330j4`
  - `slice/network`: `nhznt452y`
  - `slice/publication`: `nsge677kq`, `n66wnxbqy`, `n8a83rg7f`, `n2vk7fsz0`
  - `slice/registers`: `n5xgxk5p4`, `neef2n7at`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`
  - `slice/restore`: `neqnpx95g`, `nzk02016z`
  - `substrate/analysis`: `ndr821k2t`, `n6a7ev269`
  - `substrate/norms`: `nq7rqpe67`
  - `substrate/obligations`: `n1f8brdc2`
  - `substrate/time`: `n6kdt9e6v`, `nyxxf5yaz`, `nj4eqstbz`, `n7w8yvbcx`

**Questions for Bob.** None.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
