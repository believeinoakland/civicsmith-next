# What the code of content, operations, find, following and inquiry waits on below them: integration

22 December 2026. `claude/below8` starts from `main` at pull request 173 and merges `claude/s-b8-kernel`, `claude/s-b8-sub` and `claude/s-b8-found`, then `main` as it stood at pull request 182. No merge had a conflict; the root references and the lockfile came out right by themselves, and `pnpm install` changed nothing. Reports: `b8-kernel-port.md`, `b8-sub-port.md`, `b8-found-port.md`, each with its verification beside it.

## Checked

The whole tree type-checks (76 of 76). Biome is clean on what changed, and no citation in it has an old title but those of `1yvbjm`, below. No package was changed by two of the branches. Run, since this stage changed them, or `main` and a branch both did, all passing: `kernel/credentials`, `kernel/provenance`, `substrate/ties`, `substrate/analysis`, `substrate/obligations` (115), and `found/jurisdictions` (231). `ci` runs the rest.

## Made here, as the reports ask

- **`kernel/credentials`:** `keepSecret`, `openSecret`, `replaceSecret` and `destroySecret` throw in a call made for a member who is away.
- **`kernel/provenance`:** registering limited material, a receipt from a member's own browser, a member's own fetch and an expunging each ask for the member's session, so none is taken from a call made while they are away.
- **`substrate/ties`:** its eleven acts ask for a member's session, as every other substrate package does.
- **`substrate/analysis`:** why a document can't be cited ("not yet read", "withdrawn") is passed on as the record gives it, where it was looked up again and lost.
- **`substrate/obligations`:** the defect that `b8-sub-port.md` found standing on `main`. A recurring duty adopted over a year ago derived no new occurrence, so nobody was told of one overdue. Decision 1.
- **Contracts only:** `slice/find` (a length of time with no one number has `null`), `slice/content` (what cannot be cited yet), and `slice/content`, `intake/capture` and `intake/file-safety` (each has its own space of derived files).

Tests: 3 cases added (credentials, analysis, obligations); ties' and provenance's were extended. Ties' test members now have sessions, since the acts ask for one.

**`intake/fetch`, its tests only.** `ci` first failed on one of them, in code nothing here changes. The gap after each request is drawn at random, and a run of short ones spends a host's allowance, so a case that asks one host many times was now and then held, as the contract says. Seen twice, in two cases. The cases now draw no gap shorter than a host's even share, but for the one that is about the drawing. The package's 177 tests were run three times, and pass.

## Decisions, as text for a harvest map §6 item

> **What the packages below content, find, following and inquiry decided** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/below/b8-kernel-port.md`, `b8-sub-port.md`, `b8-found-port.md` and `integration-below8.md`, which hold every other point with its tradeoff). (a) *A recurring duty is looked at over the last two years by default, or the last year where two hold over 500 occurrences* (`e8d7zz`, `6t0dsw`). *Tradeoff:* an older occurrence nobody met is no longer in the default list and its recorded state no longer changes by itself; it is still found by its dates or its key. (b) *A call made for a member who is away touches no secret, no receipt and no removal* (`xrdpye`). A sealed secret throws, since only a defect asks. *Tradeoff:* none that a member meets. (c) *A document whose first reading has not ended is refused as a source, by name* (`x48v7a`), and so is an observation its author withdrew (`zqz560`). *Tradeoff:* a member waits for the reading, against a citation nobody could check. (d) *Each package keeps the files it derives in a space of its own.* *Tradeoff:* the same bytes may be stored twice. (e) *A member's choice of mention lapses while no reading gives it at its place, and answers again if one does* (`jxdmhc`). *Tradeoff:* it can come and go. (f) *That a member chose a mention is told, and not who* (`2x4bv8`). *Tradeoff:* nobody can ask whoever chose. (g) *One item gathers every case of a stage overdue; a dismissed one stays, showing the decision, and a project may set it aside or a member mute it* (`qq843j`, `sm6c0p`, `yhdy2t`). *Tradeoff:* a project that set it aside isn't told of a later case until the progression has a new version. (h) *A figure that can be read two ways is found and given no value* ("$5 to 10"). *Tradeoff:* the member reads it. (i) *"May not" is no requirement; "shall not" is.* *Tradeoff:* some prohibitions are missed by "Find in this". (j) *A listing of over 10,000 entries, or a sitemap of over 50,000, is refused whole* (`63h1kb`). *Tradeoff:* a very large page can't be followed as one. (k) *How a legislative system names a body is said by the profile, never worked out from its address.* *Tradeoff:* each new profile states it. (l) *Standing intent has opaque ids* (`WATCH`, `NREQ`, `SWEEP`, `FOLLOW`, `PWATCH`; `a7ncz0`), since a gap in a count would tell that one was made. *Tradeoff:* they can't be read aloud.

**Folds that go with it,** made with harvest map §6 item 353 (`cey0njnjt`), which also adds to (b) what a member's own subscription may serve: `a7ncz0`, "the ids of information, projects, cases, drafts and some others are opaque" gains "standing intent (watches, named requests, sweeps, follows)"; `sm6c0p` gains "A question that a member dismissed stays in the queue and shows the decision; a project may set it aside and a member may mute it."

For Bob to know, not to answer: (a), (c), (g) and (i) change what members see. No question here is only his, so there is no `FOR-BOB-below8.md`.

## What still blocks the code of each

All five also wait for the code of `intake/capture`, `intake/file-safety` and `intake/acquisition`, whose contracts are merged.

| Slice | Blocks it | Blocks a part, or can follow |
|---|---|---|
| **content** | nothing more: ties, the record and the store have what it asked | `slice/case-document`: an observation has no place to say that it relays an unnamed source; a workbook or a member's document that held nothing to clean is refused as an original. `slice/publication` and `tool/case-checker` change with it |
| **operations** | `intake/capture`: the formats an order takes, with its refusal; whether an archive may be asked, on the act's own failures; how many of given documents wait for a member; a document's address and whether it is limited, without sight; whether a member captured an address since an instant. `intake/fetch`: the archive fallback's figures as set. `intake/acquisition`: how a document is watched, and whether its list could not be read, for the scheduler | whether a project is closed (`slice/projects`, not written): until then no sweep runs |
| **find** | `intake/capture`: 200 documents in one read; a document's facts without sight, and a feed of those that change with no write to its bundle. `intake/acquisition`: a document's units without sight, in batches; kind and format of 200; whether a limit cut a reading and why it could be read better | `slice/bias`, `operations`, `publication`, `guides`: which of their bundles have text to find. Until then none of theirs is found |
| **following** | `intake/capture`: the archive choice, and an address without sight, as operations asks. Then operations' own code | the package that brings in public registers (`3gq50j`, `6w0wxd`) still has no name; the plans, standing questions and objectives that fill its slots |
| **inquiry** | the code of `slice/content` alone | what is above fills its slots |

**For the coordinator:** the code of `intake/capture` is being written now (`claude/s-capture`) from a contract without the changes that operations, find and following ask of it. *Recommended:* give them to that unit before it finishes, since they touch what it is writing; and those of `intake/acquisition` before its code begins.

## Left open

- **The composition root:** open the derived files once for each package; give `awayCredentials` to the keeper of standing questions alone; bind `TIME_ITEMS` and call `registerTimeItems`.
- **`slice/operations`, `slice/following`, in their code:** decode a page's bytes with `found/formats-container`'s `decodeText` before `readListing`. A sweep whose page is an index of sitemaps reads no document from it (`vvbs2x`).
- **Oakland's client name in Legistar** repeats what the profile held and was not reread: its help page refused this session. The RSS 2.0 specification itself was not reached either, only the validator's notes on it.
- **`slice/find`'s "$500" in brackets:** brackets mean below zero in a table and not in a sentence, so find decides by where the figure stands.

## Notices

**Met, to close with the merge:** `kernel/authority` `n472pcbkz`, `n5kbb27x2`, `n5x1v553s`, `nf6x596ck`. `kernel/credentials` `navgbwebr`, `nekmbm6a2`, `nkpxvqtza`, `ns2yxry16`, `nthfhdd7f`. `kernel/record` `n5ytsdy0r`, `npgzwcef0`, `nrygpzp4b`, `nv860efzf`. `kernel/store` `n7031zdk1`, `nvtqc6pts`. `kernel/dimension` `nr8cvsqf4`. `kernel/work` `n64v9r74g`. `substrate/ties`: all 14. `substrate/time` `n19ya4f52`, `n2g00x7ra`, `nawn3szkb`, `njgcz4f2w`, `nsxg2pbs1`, `nxcd7mrnf`. `substrate/obligations`: all 7. `substrate/entities`: all 7. `substrate/analysis` `nka7yz1e1`.

**Left open:**
- `kernel/credentials` `nwdqaaj8p` (`1yvbjm`): a member's AI sign-in stays with the provider's own program or the keyholder, and the package seals such a secret today. Its seven citations keep the old title until then.
- `kernel/credentials` `ncnpwv80y`, `nvex5p3dd`, `kernel/ops` `ng6qngttn`: a remembered sign-in is lost with a forgotten password, and keeps its browser's identification. For the unit that builds the team's own browser.
- `kernel/provenance`, three: with `claude/capture`, which has read them.
- `substrate/analysis`, the other thirteen, and `found/runtime-limits` `nz7dv9fes`: not read for this work.
