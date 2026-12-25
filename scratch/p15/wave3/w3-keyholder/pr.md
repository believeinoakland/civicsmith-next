Wave 3 of the splits: the `slice/ai-accounts` family needs the keyholder to tell the gateway of an AI the team brings itself (canon `x25wvn`, harvest map §6 item 534).

## What it does

- `tellGateway` makes a custom provider at the account's gateway for the scheme and host of an AI's address, turned on, under a name drawn at random. Asked again, it finds what it made and makes no second. If what stands there differs, it answers `gateway-changed` and leaves it alone.
- `forgetAtGateway` takes away what stands under that name and nothing else.
- Both answer `gateway-not-granted` where the team declined the permission (`AI Gateway Write`), and `store-not-installed` where the installation has no credential for the store of keys.
- The requests to Cloudflare that `src/key-store.ts` had are now in `src/cloudflare.ts`, shared with the new `src/own-ai.ts`. The store of keys behaves as before.
- The contract on paper is now the package's `contract.ts`, and the paper is removed.
- `edge/words`: four new types are listed as met by nobody, since they pass between programs. No words were added.
- `slice/ai-accounts`: only the tests' stand-in for the keyholder changed. It has the two new methods.

Nothing calls the two methods yet: `slice/ai-catalog` will, when it gets its code.

## How it was checked

- `pnpm check` passes for `fleet/keyholder` and, after the stand-in was mended, for `slice/ai-accounts`.
- The builder reported `edge/words`' tests passing, and clean type-checks of `edge/words`, `fleet/agent`, `fleet/ai-tester`, `slice/web-search`, `dist/ai-scorer`, `dist/bundler` and `app/plane`. The contract hasn't changed since, so they weren't run again.
- `main` hadn't moved since the branch began, so there was nothing to merge in.
- Nothing was tried with a real credential or account.

## Contract changes, and who must act

- `Keyholder` has two more methods. Nobody must act: `slice/ai-accounts` is mended here, and `fleet/agent`, `fleet/ai-tester` and `slice/web-search` need no change.
- `KeyDoor` and `WorkerConfiguration` changed in their comments alone. Nobody must act.
- New: `OwnAiName`, `OwnAiNameMalformed`, `GatewayNotGranted`, `GatewayCode`, `GatewayChanged`. `slice/ai-catalog` uses them when it is built.
- Against the paper there is one change: with no credential for the store, the gateway is told of no AI either.

`canon merged --dry-run` would raise no contract notice.

## Technical decisions, for harvest map §6 (number to be given)

> **The keyholder tells the gateway of a team's own AI by making and deleting, never by changing** (25 December 2026, the session, under items 208 and 243; it carries out 534). (1) The making is asked first and once, and waited for 30 seconds at most, so nothing is made later than the contract's five minutes. (2) Where Cloudflare says the name is taken, the entry is found by its exact name and its whole address compared, not the origin alone as `w3-ai-contracts.md` said: a path added there would send calls elsewhere. A closing slash is no change. (3) A name said to be taken that the list doesn't show, or an entry without its address or its state, is `gateway-unavailable`, to be asked again. (4) After "not found" to a deletion the list is read once more: gone is `ok`, still there is `gateway-not-granted`, since Cloudflare gives one answer for both. (5) *Reading:* Cloudflare's pages don't state the status for a missing permission. 403 is taken for it; any other refusal but 408 and 429 is `gateway-refused`. (6) The provider's display name is the drawn name, since no rule for display names is stated. *Tradeoff:* until a real answer is seen, a team that declined the permission could be told "refused" instead, or the reverse for a credential that has ended. That is judged in one function, so one change mends it.

## Left open

- What Cloudflare's pages don't say, as `w3-ai-contracts.md` lists it: the status for a missing permission, whether an address comes back as it was sent, how many custom providers an account may have, and what becomes of a key stored for a deleted one. The first use with a real credential settles these.
- What `slice/ai-catalog` must know is in `docs/engineering/slices/port/owed/w3-keyholder.md`.

**Known faults:** none.

**Questions for Bob:** none.

## Notices

- Met here: n98h2nca2, nzwaqfq47 (`fleet/keyholder`).
- Ask nothing of the code as it now is, so they close with this pull request: n88fpz7rj, njc92xw4h (`fleet/agent`), nrqxn8dxj (`fleet/ai-tester`).
- Stay open on `slice/ai-accounts`, where this branch changes only a stand-in in the tests:
  - ne2r2j8zp, nnd1cd54m: saving an AI that isn't listed tells the gateway. That needs `slice/ai-catalog`, a later unit of this wave.
  - ncv8x44bz: the package's narrower purpose, which comes with the split.
  - nk2d1jxeq: the two kinds of a team's copy, which has nothing to do with the keyholder.
- Stay open on packages that this branch doesn't change. They are named only because `edge/words` or `slice/ai-accounts` uses them, and this branch touches none of the items they are about:
  - `intake/capture`: nee07ts06, n9n5sk9q0, njh20b4hs
  - `intake/fetch`: n5maxxv4s
  - `intake/sources`: n4hm1vaqs
  - `kernel/authority`: n44x1xgev, nqpdcgc5e
  - `kernel/provenance`: nt24c0r7d, nc81j0dzq, nzc2vycb5
  - `kernel/store`: nth26ce81
  - `slice/action`: nrc1mh7ag
  - `slice/contradiction`: n0febwv3y
  - `slice/docket`: nc2c5ew9c, nw64wzkr0, ng4vytzhb
  - `slice/export`: n3vnae3ns, ng9whkjat, nmdz5sztv
  - `slice/filings`: nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h
  - `slice/following`: n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p
  - `slice/inquiry`: nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae
  - `slice/looks`: njkw330j4
  - `slice/publication`: nsge677kq, n66wnxbqy, n8a83rg7f
  - `slice/registers`: n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y
  - `slice/restore`: neqnpx95g, nzk02016z
  - `substrate/analysis`: ndr821k2t, n6a7ev269
  - `substrate/norms`: nq7rqpe67
  - `substrate/time`: n7tfaedzg, namzcrbh7, n6kdt9e6v, n800w5111, nyxxf5yaz, nj4eqstbz

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
