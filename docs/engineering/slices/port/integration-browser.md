# Integration: our own browser, in a container

22 December 2026, branch `claude/browser`. `claude/s-browser` (`a983dbc4`) merged without a conflict, then `origin/main`, also without one. `tsconfig.json` holds both sides' references, and `pnpm install` changed nothing in `pnpm-lock.yaml`.

**What now exists.** `fleet/browser` is implemented to its contract: a Worker, one container image's program, and two clients. It sends plain requests, opens and renders pages in Chromium, and lets a member sign in to a source on the source's own page and be remembered there. What it does and why is in `browser-port.md`; what the blind verification found, and how all 20 findings were settled, is there too and in `browser-verify.md`.

**Nothing uses it yet.** `intake/fetch` still renders through Cloudflare's hosted browser, and still sends plain requests from the main program. Until it moves over, no member meets any of this.

**Nothing here has met a real site or Cloudflare.** The image was never built, nothing is deployed, and no real sign-in was tried.

## How it was checked

- The whole tree type-checks after both merges (88 tasks), and Biome is clean on the package.
- Only one branch was merged and no package was changed here, so no test was run again. The unit's report states 106 passing; `ci` runs them.

## Technical questions decided

Text for a harvest map §6 item, "decided by the session under Bob's delegation, items 208 and 243":

1. **The browser speaks HTTP/1.1 only** (`xy09dq`, `dn5xhj`). It is the only way found to stop Chromium from fetching, unruled and with a member's session cookie, what a host names ahead of its answer. *Tradeoff:* pages load slower, and some sites may refuse a browser without HTTP/2. If they do, the other way is a Chromium built without that feature.
2. **Each visit has one way out of its own, which opens a connection only to a host it was let reach** (`afffn7`). *Tradeoff:* a proxy of ours to maintain, against trusting Chromium's switches, which did not stop it.
3. **The engine is driven by its own protocol, with no library** (`afffn7`). *Tradeoff:* more code here, against a large dependency and an open port.
4. **The browser's image is made in the team's account, from Google's own archive of Chromium, checked against its hash** (`ef9gr8`), as item 349 has it for the program host. `ef9gr8` is to say: "The program host's and the browser's artifacts hold Civicsmith's own part and the hashes of the programs others publish." *Tradeoff:* a new installation depends on Google still serving that version, against handing out a build whose terms may not allow it. Those terms have not been read; if they forbid this use too, Debian's `chromium` takes its place.
5. **A site's question ("Are you sure?") in a sign-in is shown to the member, who answers it** (`129dhy`). Leaving a page is not asked about. *Tradeoff:* what was typed on a page is lost if the member leaves it, as nothing warns them.
6. **Kept of a site: cookies, `localStorage` and `indexedDB`, up to 10 MiB** (`dmfxpy`). Past that, what was kept before stands. *Tradeoff:* a site that keeps more, or keeps it in a frame under another site, asks the member to sign in again.
7. **A sign-in never goes over `http`** (`f79d4s`, item 348). *Tradeoff:* a site that offers only `http` can't be read signed in.
8. **Ten pages at once for a team's copy: five containers, two pages each, tried in order** (`56px7a`). *Tradeoff:* a page may wait for a container to start, against ten pages sharing half a processor.

The other decisions in `browser-port.md` stand as written there, each with its tradeoff, and belong in the same item.

## What can be proved only at the first deployment

- That the image builds, and that Cloudflare's container lets Chromium's sandbox start. If it doesn't, every page answers `browser-not-started`.
- That no request from a container names the team, above all to a site Cloudflare serves. If one does, whether Civicsmith may still capture from such sites is a question for Bob (`../contracts/browser.md`, "What only a real request can show", which lists five checks).
- How real sites take HTTP/1.1, a data center's address, and the mark that a program drives the browser.
- That a remembered sign-in survives the container starting elsewhere.
- How long a cold start takes, and whether two pages fit in the container's 1 GiB.
- That Cloudflare's `destroy()` settles only once `start()` may be called again.
- That neither the Worker nor the container leaves anything in the account's logs.

## Left for others

No package was changed for this one: what the unit lists is settled, but it is one unit's work and not small.

| Who | What |
|---|---|
| `intake/fetch`, next unit | Goes over to this contract: the 16 points of `../contracts/browser.md`. They predate item 348, so it also asks `https` first and `http` only where a site offers no other, and sees from each address, a part's too, that the connection was unprotected. The hosted browser and the main program's own requests end with it |
| `intake/capture`, with or after it | The 9 points of the same document |
| `kernel/ops` | Three hints beside the member's browser identification |
| `slice/assistant` | Asks the member's open page for an opening, and never keeps it in its log |
| `app/plane` | Binds the browser; passes a member's connection to a sign-in, and gives the page its member's owner name |
| `edge/words` | Words for the refusals, the notices and `readable-by-changed-civicsmith` |
| The installer | The image, the three classes, both logs off, `SEALING_KEY`, and `Containers: Edit` on its token |
| The canon | `ef9gr8` reworded (decision 4) |

## Contract notices

All eight open on `fleet/browser` were read. Met by the code: `n5wgygbad`, `n8w2hh8fc`, `nbtmfx466`, `nyfn9c6n9`, `n53gdsgxn`. Asking nothing of it: `npj2rvykw`, `n868q9a74`, and `n1ks9v2dp`, whose entry leads to decision 4. They are closed once this merges. The changes to the contract owe no notice, since no package uses it yet.

## For Bob

One question, in `FOR-BOB-browser.md`: whether the browser may stop telling pages that a program drives it. It has not been raised in the canon viewer. Today the mark stays on.
