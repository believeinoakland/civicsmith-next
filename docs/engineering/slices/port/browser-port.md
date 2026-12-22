# Report: `fleet/browser`, implemented

22 December 2026, branch `claude/s-browser`, from `main` at pull request 181. Mode: new, to its contract. Nothing was deployed, and nothing left this machine but what fetched Chromium's archive, to pin its hash, and read Cloudflare's pages.

**Done.** Every item of `contract.ts` is bound. Three programs: the Worker (`src/worker.ts`: `Outlet`, `Pages`, `Member`), the container's (`container/main.mts`, one image) and two clients (the main program's, and the member's page's). `CLAUDE.md` says which file does what.

## Not proved

- **The image was never built** (no Docker daemon, and Debian's hosts are refused here). What it would run was run: the files the Dockerfile copies, started as it starts them, with the very Chromium it fetches, as user 10001 with its sandbox on.
- **Cloudflare's part**: that a container lets Chromium's sandbox start (if not, every page answers `browser-not-started`), how long a cold start takes, that no log is kept, and the five checks in `browser.md`. An `https` request to a site outside Cloudflare is among them.
- **No real site was signed in to.** Real sign-in pages may tell this browser from a member's (Q1).
- The tests ran with an 8 GB heap setting. The program was not measured in a `basic` container's 1 GiB, nor ten pages on half a CPU each.
- CI's Chromium is another build than the image's.

## Tests

55 old cases of `intake/fetch` read (`render` 23, `held-back` 3, `pages` 11, `logins` 18). **Kept: 17** (13, 2, 0, 2), 15 of them now against a real engine. **Dropped: 38:** what stays `intake/fetch`'s (archives, holds, attempts, who may use a login, the day's allowance) and what tested the hosted browser's protocol. **Added: 70.** Now 87: `send` 11, `visit` 27, `sign-in` 36, in workerd 6, `client`, `held-back`, `view`, `laterVersion` and `memberSecret` 7. All pass, in about four minutes. Every refusal code is asserted.

They found, and the code now handles: a body cut short when either side closed before all was read; a page's worker taken for a list of pages to fetch ahead; the engine fetching a dictionary by itself; its window for "open another program?", which held the page for good; `host: …:80` on a plain request; a break in a body that the engine reports as its end; a fault of the engine's told as the source's. Two failed only now and then, and were run 160 to 180 times over after the fix.

## Contract changes

No package uses the contract yet (`packages/*/*/contract.ts` and `src` searched), so no notice is owed.

| Item | Change | Reason |
|---|---|---|
| `BrowserNotice` | gains `readable-by-changed-civicsmith` | point (c); item 345's "owed" |
| `Opening` | says the open page makes the next one without asking the member | point (a), `dmfxpy` |
| `SecretOther` | says what a forgotten password loses, and that a known one loses nothing | point (b), `dmfxpy` |
| `NotHttps`, `Visit`, `PlainRequest` | in no one's browser `http` is allowed; in a place or a sign-in it never is | `f79d4s` as Bob changed it (item 348) |
| `Fetched` | says when a break cannot be told from an end: no length stated and the connection closed by design | the engine does not report it; the other cases are caught |

## Notices taken

`n5wgygbad` (`xy09dq`), `n8w2hh8fc` (`dmfxpy`), `nbtmfx466` (`m3nvka`), `nyfn9c6n9` (`afffn7`), `n53gdsgxn` (`f79d4s`). Read, nothing to change: `npj2rvykw` (`sppjdb`), `n868q9a74` (`e5y0g4`), `n1ks9v2dp` (`ef9gr8`; see Q2).

**For `intake/fetch`:** it must try `https` first, ask `http` only where the site offers no other, and see from the scheme of an address, a part's too, that the connection was unprotected. `browser.md`'s 16 points predate item 348.

## Decisions, each with its tradeoff

1. **Each visit's context has one way out, a SOCKS proxy of its own in the container** that opens a connection only to a host it was let reach; the engine itself has none. *Tradeoff:* a proxy of ours to keep, against trusting Chromium's switches, which did not stop it.
2. **No library drives the engine**: its protocol over pipes. *Tradeoff:* more code here, against a large dependency and an open port.
3. **Two pages to a machine, five machines, tried in order.** *Tradeoff:* a sixth page may wait for a cold start, against ten pages on half a CPU.
4. **Kept of a site:** cookies, `localStorage`, `indexedDB`. Not what it stored in a frame under another site, nor a key the engine won't give out. *Tradeoff:* such a site asks again.
5. **Over 10 MiB at a visit, the place keeps what it had before.** *Tradeoff:* the site may ask again, against a sign-in lost at once.
6. **The page's connection: X25519, a new key each time.** *Tradeoff:* no member's browser older than about two years can sign in here.
7. **A part whose kind its name doesn't tell is asked for as a frame.** *Tradeoff:* the source sees `sec-fetch-dest: iframe`; asked otherwise, the engine withholds another host's data.
8. **A link is given as a `button`,** since a member who can't see the picture has no other way to it.
9. **A signed-in document led elsewhere is shown to the engine before it is answered,** to see whether it asks for a password. *Tradeoff:* up to 15 seconds, and the page's own requests, each ruled on.
10. **Dedicated workers run; shared and service workers don't.** The old render ran none.
11. **`http` never carries a sign-in.** *Tradeoff:* a site with only `http` can't be read signed in.
12. **The tests run one file at a time**, so that none depends on load.

## Questions

- **Q1, for Bob, `xy09dq` with `dn5xhj`: may the browser stop telling pages that a program drives it?** Chromium sets `navigator.webdriver` to true. No request carries it, but a page's code can read it, and some sites refuse a sign-in for it. *For switching it off:* the member's own hand signs in, through a tool that acts as they do. *For leaving it:* it is true, and hiding it may look like getting around a refusal (`4bcd76`). *Recommend:* leave it on, and decide once a real sign-in has been tried. *Followed:* on.
- **Q2, technical, `ef9gr8`: which Chromium may an image we hand out hold?** Google's build for testing is the one given out by version and hash, but handing it on may not be allowed by its terms, which I have not read. *Recommend:* as `ef9gr8` now has it for the program host, the image is made in the team's account from Google's own archive, checked against its hash; else Debian's `chromium`. *Followed:* the Dockerfile fetches it and checks the hash.
