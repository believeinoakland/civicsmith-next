# Report: the contract of `fleet/browser`

22 December 2026, branch `claude/contract-browser`, from `main` at pull request 175. Contract only. Notes: `browser.md`.

**Done.** The package did not exist; it is scaffolded as the merged fleet packages are, with nothing in `src/` and every item declared. `contract.ts`, `CLAUDE.md` (4 keys, by `canon package-keys`), `package.json`, two `tsconfig.json`, the root `tsconfig.json` and the lockfile. Type-checked; Biome clean; every citation's title compared with the canon's.

**Tests.** None kept, dropped, added or run: there is no implementation. Which old cases to keep is in the notes, "For the implementation".

**Contract changes elsewhere.** None made. `intake/fetch` needs 16, listed in the notes, and `intake/capture` 9. A contract notice should go to `intake/capture` when fetch's contract changes; no other user of fetch's is touched on `main`.

**Notices taken.** None: `fleet/browser` has none open. `n8xypqchc` (`xy09dq`), `npm7ygm81` (`dmfxpy`), `nym855b2s` (`bm1s5j`) and `nfrbqhkbp` (`sm9h8n`) are open on `intake/fetch`. They are what the list in the notes answers, and are for the session that changes fetch.

**Read late.** `origin/claude/s-provider-programs` was not on the remote when this was first written. It was read for the fixes below; how its sealing differs, and why both stand, is in the notes (question 2).

## Decisions (each with its tradeoff in the notes)

1. A remembered browser presents as the member's browser that last signed in there, on any device.
2. A member's other engine is presented as it is; nothing about ours is hidden or made up.
3. Sealed with the member's secret, made from their Civicsmith password. A forgotten password loses the sign-ins; a changed one does not.
4. An opening is for one site and one act, or a direction still under way, lasts 15 minutes at most and is never renewed.
5. One browser for each member, divided by site and by whose account.
6. The main program rules on every request; the container alone judges private addresses.
7. A container down or full is a fact about the team's copy, never a source's failure.
8. Nothing is fetched while the browser is down.
9. Expunging a document captured signed in forgets that member's sign-in at that site.
10. A member's page connects through the main program, sealed against its logs and record; no public address.

## Canon folds to propose (the coordinator's)

| Entry | Change |
|---|---|
| `m3nvka` | A remembered browser keeps the identification of the member's browser that signed in there. |
| `dmfxpy` | Sealed with a secret of the member's own; lost where a forgotten password is replaced; divided by site; opened one site at a time for an act; its use by the assistant within the member's session. |
| `xy09dq` | Plain fetches leave by the same containers, with no browser (item 341 says so; the entry does not). |
| `afffn7` | The same, and that the main program rules on each request. |

## Questions

- **Technical, `m3nvka` with `dmfxpy`:** which device does a remembered browser present as? *Recommend and followed:* decision 1.
- **Technical, item 315 with `dmfxpy`:** does "within the member's session" allow ending sooner? *Recommend and followed:* yes, decision 4.
- **For Bob:** none now. One would arise only if the live request shows that Cloudflare names the team to sites it serves itself (notes, "What only a real request can show").

**Owed before any of this is relied on:** that live request, from a deployed container.

## Fixes

22 December 2026, from `browser-verify.md`: 17 findings, 17 fixed, none rejected. There is no implementation, so no test could be added or run; the package was type-checked and Biome is clean. `laterVersion`'s new wording was written out in a scratch script and gives the right answer in 13 cases, listed in the notes for the implementation's tests. Cloudflare's pages were read again for V4, V13 and V14.

| Finding | | Why, and how |
|---|---|---|
| V1 | fixed | In a sign-in the main program is told only each request's origin, a mailed link's included; in a signed-in visit, a part's origin and the document's address without its query (`Given`). A key in the path of a document a visit is led to is still seen, and the contract says so. |
| V2 | fixed | An `Opening` is for one place and one act or direction, and is never renewed; the notes' timer and call at load are gone. |
| V3 | fixed | A ticket joins again for as long as the sign-in lasts; `signInView` takes a way to connect and comes back by itself; five minutes away before it ends. |
| V4 | fixed | A joining lasts at most 10 minutes, inside the storage object's 15, and `ended` then says `still-open`. The end is told again to a page that comes back, and `remembered` shows what was kept. |
| V5 | fixed | A ruling may take 12 seconds, over fetch's 8; the notes put `admit` in the rule for each redirect of the document. |
| V6 | fixed | A version is taken whole, part by part; any other number must be the same. |
| V7 | fixed | The promise is now about what the browser itself tells; a load's query is withheld, with a digest to match it by; the source's own bytes are said to be able to hold a key. |
| V8 | fixed | The contract and the notes say that a changed main program could read a sign-in. Nothing in this design can prevent it, since that program serves the page. |
| V9 | fixed | `memberSecret` and `secretMakings` are here, with derivation, rounds, salt and what happens when the way changes. The notes say the main program is given the password. |
| V10 | fixed | `renews` is gone; `open` gains `not-remembered`; `changeSecret` is `ok` with nothing to seal. |
| V11 | fixed | https alone, said for visits and sign-ins, with `not-https`; an address written as a number is judged as a name is. |
| V12 | fixed | The page's title and words, and each field's error, are given as text; what stays a picture alone is said. |
| V13 | fixed | `containerLogs: false`, and an image that writes nothing out. |
| V14 | fixed | The notes take `durable_object`, with its limits: no region, and no `max_instances`. |
| V15 | fixed | Read on its branch; both ways of sealing stand, for a reason the canon gives (`jhjpfs`, `dmfxpy`). |
| V16 | fixed | `signInView` is given randomness and a wait. |
| V17 | fixed | The ten repeated citations are gone. `m3nvka`, `f79d4s` and the rest, which the package entry does not implement, stay on their declarations. |

**Contract changes.** No package's contract uses this one yet (`packages/*/*/contract.ts` searched), so no notice is owed.

- *New:* `NotHttps`, `Given`, `memberSecret`, `secretMakings`, `SecretMaking`, `StillOpen`, `SiteText`, `SignInPage`; `BrowserLimits.joinMs` and `awayMs`; `Load.addressSha256`; `SiteField.error`; `title` and `says` on a page shown; `rejoining`, `elsewhere`, `lost`; `containerLogs`.
- *Changed:* `Leaving` (`given` for `queryWithheld`, `by` gains `member`); `laterVersion`; `Visit.as`; `Opening`, `open` and `close` (one opening, or all); `SignInTicket`, `joinSignIn` and `signInView`; `rulingMs` 5 to 12 seconds.
- *Gone:* `SignedInAt`.

**For the sessions that follow.** `intake/fetch`'s items 3, 4, 5 and 11 changed, and `intake/capture` gained items 8 and 9 (notes).
