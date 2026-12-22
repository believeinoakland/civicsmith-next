# Report: the contract of `fleet/browser`

22 December 2026, branch `claude/contract-browser`, from `main` at pull request 175. Contract only. Notes: `browser.md`.

**Done.** The package did not exist; it is scaffolded as the merged fleet packages are, with nothing in `src/` and every item declared. `contract.ts`, `CLAUDE.md` (4 keys, by `canon package-keys`), `package.json`, two `tsconfig.json`, the root `tsconfig.json` and the lockfile. Type-checked; Biome clean; every citation's title compared with the canon's.

**Tests.** None kept, dropped, added or run: there is no implementation. Which old cases to keep is in the notes, "For the implementation".

**Contract changes elsewhere.** None made. `intake/fetch` needs 16, listed in the notes, and `intake/capture` 7. A contract notice should go to `intake/capture` when fetch's contract changes; no other user of fetch's is touched on `main`.

**Notices taken.** None: `fleet/browser` has none open. `n8xypqchc` (`xy09dq`), `npm7ygm81` (`dmfxpy`), `nym855b2s` (`bm1s5j`) and `nfrbqhkbp` (`sm9h8n`) are open on `intake/fetch`. They are what the list in the notes answers, and are for the session that changes fetch.

**Not found.** `origin/claude/s-provider-programs` does not exist on the remote, and no branch holds that package. Its sealing was taken from its canon entry `3z91de`. Whoever writes it should compare: the member's secret should be made once, for both.

## Decisions (each with its tradeoff in the notes)

1. A remembered browser presents as the member's browser that last signed in there, on any device.
2. A member's other engine is presented as it is; nothing about ours is hidden or made up.
3. Sealed with the member's secret, made from their Civicsmith password. A forgotten password loses the sign-ins; a changed one does not.
4. An opening lasts 15 minutes and only the member's own call renews it.
5. One browser for each member, divided by site and by whose account.
6. The main program rules on every request; the container alone judges private addresses.
7. A container down or full is a fact about the team's copy, never a source's failure.
8. Nothing is fetched while the browser is down.
9. Expunging a document captured signed in forgets that member's sign-in at that site.
10. A member's page connects through the main program, sealed end to end; no public address.

## Canon folds to propose (the coordinator's)

| Entry | Change |
|---|---|
| `m3nvka` | A remembered browser keeps the identification of the member's browser that signed in there. |
| `dmfxpy` | Sealed with a secret of the member's own; lost where a forgotten password is replaced; divided by site; its use by the assistant within the member's session. |
| `xy09dq` | Plain fetches leave by the same containers, with no browser (item 341 says so; the entry does not). |
| `afffn7` | The same, and that the main program rules on each request. |

## Questions

- **Technical, `m3nvka` with `dmfxpy`:** which device does a remembered browser present as? *Recommend and followed:* decision 1.
- **Technical, item 315 with `dmfxpy`:** does "within the member's session" allow ending sooner? *Recommend and followed:* yes, decision 4.
- **For Bob:** none now. One would arise only if the live request shows that Cloudflare names the team to sites it serves itself (notes, "What only a real request can show").

**Owed before any of this is relied on:** that live request, from a deployed container.
