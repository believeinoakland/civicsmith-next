# The contract of `fleet/browser`: integration

22 December 2026, branch `claude/contracts-browser`, from `main` at pull request 175; `claude/contract-browser` merged, then `main` at pull request 178. The unit's notes are `browser.md`, its blind check `browser-verify.md` (17 findings, all fixed) and its report `browser-port.md`. Nothing is asked of Bob: `FOR-BOB-browser.md` tells him what a member would notice.

Nothing conflicted. The root `tsconfig.json` holds the references of both sides, and `pnpm install` left the merged `pnpm-lock.yaml` as it was.

## Checked

The whole tree type-checks and Biome is clean on what changed. One branch was merged, it adds a package with no tests, and no other package was changed, so no test was run. There is no implementation, and nothing was deployed.

## Made here

No change to another package. What the contract asks of others is listed below, with why it was left.

## Left open: changes other packages must make

| Package | Change | Why not here |
|---|---|---|
| `intake/fetch` | its contract and code go over to this browser: the 16 points in `browser.md`. It answers the open notices `n8xypqchc`, `npm7ygm81`, `nym855b2s` and `nfrbqhkbp` | large: a contract, a table, a migration and the split of `render.ts` |
| `intake/capture` | the 9 points in `browser.md` | follows fetch's contract |
| `kernel/ops` | the three hints beside `BrowserIdentification`, read by the door | small, but fetch is its one reader: change both together |
| `kernel/authority` | a deactivation that fetch's consumer sees, to destroy a browser | `activeMember` answers it meanwhile |
| `found/html-capture` or `intake/fetch` | whether a served page has a password field | the session that changes fetch chooses where |
| `slice/assistant` | asks the member's open page for an opening; keeps it out of its log | not written yet |
| `slice/case-document`, `slice/publication` | a document fetched signed in may hold a session's key: judged before it is shown outside the team | needs a rule of what "judged" is; see T1 |
| `slice/operations` | the containers' monthly figure (`hgsrwd`) | belongs with its code |
| The installer and the composition root | the image; observability off for each container class; the sealing key; `Containers: Edit` on the token; the door that takes a sign-in page's connection | neither is written yet |

**Owed before this is relied on:** the live request from a deployed container (`browser.md`, "What only a real request can show").

## Folds to propose

The coordinator's. None is needed before the merge; each before the code is built.

| Entry | From | To |
|---|---|---|
| `m3nvka` | "is the one the member's own browser presents, read from their session" | add: "A remembered sign-in keeps the identification of the member's browser that made it, and follows that browser to its later versions." |
| `dmfxpy` | "sealed between uses" | "sealed between uses with a secret made from the member's own password, so that they are lost where a forgotten password is replaced" |
| `dmfxpy` | "for that member's own act" | "for that member's own act, or a direction of theirs to the assistant still being carried out, one site at a time" |
| `dmfxpy` | "Each member's remembered sign-ins are kept apart from every other member's" | add: "and each site's from every other site's" |
| `xy09dq` | speaks of signed-in fetches and rendering alone | add: "A fetch that needs no browser leaves from the same containers without one, since a request sent by the main program names the team." |
| `afffn7` | "The main program gives an address and what the fetch may reach" | "The main program gives an address and rules on each request before it leaves; a plain request goes out with no browser" |

## Technical question, for the coordinator

**T1. Who judges a document fetched signed in before it is published?** A source may write a key of the member's session into the page it serves, and the bytes can't be changed without ending their being the source's. *Recommended:* the member who approves publication is told that the document was fetched signed in and may hold such a key, and publishes it, or a redacted copy, by that act. It needs no new step, only a line on a screen that exists. *Tradeoff:* a member may miss a key that no reader could be sure of finding.

## Technical decisions, as text for a harvest map §6 item

> **The browser's contract** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/browser.md`, which holds every other point, and `integration-contracts-browser.md`). It carries out items 337 and 341. (a) *A remembered browser presents as the member's browser that last signed in there, on whatever device they are now, and follows it to later versions* (`m3nvka`, `dmfxpy`). *Tradeoff:* from another device, a site is shown one the member isn't holding, against a site that meets a new browser each time. (b) *What is remembered is sealed with a secret made in the member's page from their Civicsmith password, together with the browser's own key* (`dmfxpy`). *Tradeoff:* a forgotten password loses every remembered site; and the main program, which is given the password at sign-in and serves the page, could make the secret or read a sign-in if it were changed to. (c) *A sign-in is opened for one site and one act or direction, for 15 minutes at most, never renewed* (items 289, 290 and 315). *Tradeoff:* the assistant's long job pauses when the member closes Civicsmith. (d) *One browser for each member, divided by site and by whose account,* over item 341 (a). *Tradeoff:* a sign-in service used for two sites is signed in to twice, against a forgotten site leaving something behind. (e) *The main program rules on every request before it leaves; the container alone judges private addresses* (`y0zxhv`, `f79d4s`). *Tradeoff:* a round trip for each request, against a second copy of the policy. (f) *While a member signs in, the main program is told each request's origin alone.* *Tradeoff:* it can't tell one page of a sign-in from another. (g) *A browser asleep is waited for; one down or full is a fact about the team's copy, never a source's failure* (`9vj5qy`), *and nothing is fetched meanwhile.* *Tradeoff:* a public page waits too, against telling the source which team asks (item 287). (h) *Expunging a document captured signed in forgets that member's sign-in at that site* (`etn4a5`). *Tradeoff:* one more sign-in. (i) *A member's page connects through the main program, sealed against its logs and record* (`e5y0g4`). *Tradeoff:* unlike the keyholder it has no public address, so a changed main program could stand between. (j) *`fleet/provider-programs` keeps its own way of sealing,* since a provider's program may be used with the member away (`jhjpfs`) and a source's sign-in may not. *Tradeoff:* two ways to maintain. (k) *Passkeys aren't offered* (`w3w457`). *Tradeoff:* a site with no other way is read in the member's own browser, at the lower grade. *Owed:* one real request from a deployed container, to show that nothing on it names the team; `intake/fetch` and `intake/capture` go over to this contract. *For Bob to know, not to answer:* (a) to (d), (g), (h) and (k) change what a member meets (`FOR-BOB-browser.md`).

## For the discussion session: what comes near a ruling

- Item 341 (a), "one remembered browser for each member", is a session's decision; it is now divided by site and account (d).
- Item 315, "while that member's session is live", is narrowed to one site and one act or direction, 15 minutes at most (c).
- `m3nvka`: a remembered browser's identification is the member's, but not always that of the browser in their hand (a).
- Item 341 (b), "opened only by the browser's own program and never by the main program": true of what is kept. A main program changed for it could read a sign-in as it is made, and the member is told only of the hosting account (b, i).
- Item 332: the browser's sealing key is a Cloudflare secret that Civicsmith's own program reads. Item 332 speaks of AI tokens, so it isn't broken.
