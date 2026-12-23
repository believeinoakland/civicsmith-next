# `dist/bundler` and `dist/installer`: choices

The contracts are `packages/dist/bundler/contract.ts` and `packages/dist/installer/contract.ts`. What was built and tested is in [`../port/e-dist-port.md`](../port/e-dist-port.md). Cloudflare's pages were read on 23 December 2026.

## The bundler: choices, with their tradeoffs

1. **A release is a folder:** `release.json` (the list), `statement.txt` (what is signed), `notice.json`, `signatures/`, and a folder for each program with its script, `settings.json`, modules and what its images are made from. *Against:* some 140 files, where one archive would be one.
2. **The statement is `found/signatures`' `fleetStatement`, unchanged,** and the main program has a line among the members too, named `main`. The canon has every part come from one signed statement (`ppg605`), and that form has no place for the main program's own parts: the interface and what it is installed with. *Against:* the list holds ten names for nine members. The other way was a new form of the statement in `found/signatures`.
3. **What a program is installed with is a signed file (`ProgramSettings`), which names no account's thing:** each binding says what it is (a file store, a drawn secret, another program) and the installer fills it in. *Against:* a new kind of binding is a change to both packages. The installer holds no list of its own that could differ.
4. **Settings are taken from each program's contract where it states them** (main program, agent, browser, keyholder, spreadsheet worker). The other five state them only in their `CLAUDE.md`, so they are written in `src/programs.ts`. *Against:* two places until those contracts have a configuration (below).
5. **A binding whose other end has no code is left out until it is there** (`AWAITED`, one today: the assistant's desk). Any other that leads nowhere stops the release. *Against:* the release says so only by the binding's absence and `calledAs`.
6. **All nine members are in a release, though the main program calls seven.** `calledAs` is `null` for the agent and the archive worker, and the installer leaves those out and names them. *Against:* 130 KB nobody uses yet.
7. **The keyholder is built by running its package's own command,** and its files held to the digests it printed. The one change to its script is that characters outside ASCII (dashes in remarks, today) are written as escapes, and only where the bundler reads the same program before and after. *Against:* a second process, three file names known here, and a script whose digest is not the one its own build names.
8. **Scripts are minified and pure ASCII.** One character outside Latin-1 makes the engine hold the whole script at two bytes a character; the old main program went from 86 to 50 MB idle by this (the old K4616). The bundler escapes strings and names itself; the 78 characters left in the main program stand in patterns, where they are escaped here. *Against:* templates are written as joined strings, and the script is 6.2 MB where it was 5.5. Memory was not measured again.
9. **The checker and the copy program aren't minified,** since a stranger reads them. *Against:* 2.2 and 4.9 MB.
10. **They are served by every copy, under `/release/`,** and stand in the release too. *Against:* `api/` and `release/` are closed to the interface's own files.
11. **The copy program takes the hosting account's credential from `CIVICSMITH_OPERATOR_TOKEN`, or the file `CIVICSMITH_OPERATOR_TOKEN_FILE` names,** and sends it only over TLS to the address typed, following no redirect. *Against:* somebody has to set a variable.
12. **Images are not claimed to be reproducible.** Two builds of one differ in their dates and in what Debian's tools write. A published image is held by the digest the registry gave and by the digest of what it was built from; a changed source stops the release (`image_stale`). *Against:* a stranger can't rebuild it byte for byte.
13. **An image that states its build is built anew for each version** (AI tester, archive worker), as their Dockerfiles have it. *Against:* two images more to publish each time.
14. **A release from a source that Git doesn't show the main line to have can be made and never completed.** *Against:* it trusts this checkout's last fetch; the workflow that cuts a release fetches first.
    What the commit is shown for is more than Git's `status`: no file that Git was told to look past, nothing hidden by this machine's own ignore list, the installed packages as the lock names them and unchanged since (`pnpm store status`), and **every file of the interface held by the commit**. *Against:* the interface's folder is a build, which Git ignores as a rule, so until this package bundles `ui/interface` from its source (which that package owes it) a release that can be completed needs that folder committed. A trial does not. And pnpm names a package this repository patches (`tesseract-wasm`) as changed whether it was or not, so that one is held to the lock alone; a fresh install in the workflow covers it.
15. **Completing one proves the refusals too:** each signature is tried over changed bytes, in the other namespaces and with no key trusted. It is by our own verifier. *Against:* a stock `ssh-keygen -Y verify` is still to be run by the workflow, which `statement.txt` is there for.
16. **The shell and the logs of every container are off,** not the keyholder's alone. *Against:* nobody can look inside one that fails.
17. **Sizes of containers:** scanner and renderer `standard-1`, three at most, as the old configuration had them; archive worker `standard-1`, one; AI tester `lite`, three. The last is the session's, since its package says only that the smallest serves.
18. **Not brought:** a list of others' packages in each image, and the look-up of known weaknesses in them at each release (the old R27 to R29). No entry of the canon asks for them. *Recommend* an entry: it is a check that a release ships nothing known to be weak.
19. **An image is read back from the registry before a release names it** (`readImages`): that it is there under the digest stated, is for the platform containers run on, and says by a label what it was built from. *Against:* making a release that can be completed needs the network; and the label is the image's own word, which whoever publishes one could write otherwise.
20. **Settings with a field this version doesn't know are refused,** since an installer would pass over it in silence. *Against:* an installer opens only releases of its own form, which is so already, as each carries its release.
21. **All of `public/` is closed to the interface's files,** with `api/` and `release/`, and so are hidden files and source maps. *Against:* only some addresses under `public/` are the program's today.

## The installer: choices, with their tradeoffs

1. **One step for each request, and the account is the only memory.** The page asks `carry_on` until it is done. A closed browser loses nothing, and no request outlasts a Worker. *Against:* each request reads the account again, and a removal or an image takes many.
2. **The permission stays in the founder's browser,** in a cookie no script reads, since checking, installing and going on again are several requests and the installer keeps nothing. *Against:* a credential lies in a browser for up to its short life; the last step gives it back to Cloudflare.
3. **The one-time password is drawn last,** and drawn again if that answer is lost. *Against:* until then the copy has none, so nobody can claim it.
4. **The place, the level and the name can't be chosen again,** and an update's type has no field for them.
5. **`Institution` and `Enterprise` are offered as not yet available,** and `keptIn` is empty, until the main program can do them (below).
6. **The browser's image, and those of AI providers' programs, are made by a helper in the team's account.** The images must stand in the account's own registry, which is what Cloudflare's policy `durable-object` takes, and a Worker can't run a Dockerfile. *Recommended for the code:* a throwaway Worker of ours, with one container started from Cloudflare's own managed Debian image with Node, which fetches the base by digest, runs the steps in a folder of its own, checks each hash, and sends the result to the account's registry by a credential that lasts minutes; then it is removed. *Against:* a small image builder to write and keep, and it needs that managed image. The other way is a published image of ours that holds BuildKit. Neither was tried: it is the first thing to prove.
7. **AI providers' programs are each chosen, none beforehand.** There are 28 of them, at 0.3 to 2 GB for each that was built, of 50 GB in an account. See "Truly Bob's".

8. **Two credentials ask which release each part serves.** The work's own is drawn by each install or update, lies in the browser beside the permission and is taken from the copy at the end; the founder's is drawn once, with the password, and no update changes it (`t3j48v`). *Against:* one more secret to bind. The other way was one, replaced and shown again at each update, which changes a credential of the team's.
9. **An update never goes back:** `version_older`, or `held_unreadable` where the account does not tell the copy's release. *Against:* a bad release is mended by a newer one alone.
10. **Unfinished work goes on only by its own plan,** which the account holds and `Copy.begun` tells to any browser. *Against:* whoever chose the wrong place removes the half-made copy and begins again.
11. **The lock lapses ten minutes after the last request** of its work. *Against:* someone else waits that long where a browser was closed.
12. **A member that failed makes the work not whole** (`Finished.whole`), and the copy stays unfinished; a file that is not as it was signed stops everything before anything is made. *Against:* one image that can't be made leaves the page saying "not complete", though the copy runs.
13. **What it costs is in `Checked`,** by plan, before the founder agrees; what is paid by use is named without a figure, with Cloudflare's page. *Against:* no monthly total.
14. **Programs given out only as a file are not offered** (10 of 28 today), and the page names them. *Against:* a team that has such a file can't use it until the installer takes one.

## What the installer's code needs

- **From Cloudflare, by hand, once (Bob's acts):** an OAuth client that is public, with PKCE and no secret, `callback` as its return address, a verified domain, and `PERMISSIONS` as its scopes. The scopes' ids are to be read from Cloudflare's own list then. Making it public can't be undone.
- **An address** the installer is served at.
- **The builder** of (6), proved on an account.
- **Pages:** drawn with `ui/assets`, their words in `edge/words` (`src/words/screens.ts`): a sentence for each `CheckName`, `StepName`, `StopCode`, `RequestCode`, `Without`, `PermissionReason`, `Working`, `Level`; the guide "Get ready"; who controls the copy (`ad1tdc`).
- **The old situations** (`build/plan/install-situations.md`, S1 to S13 and F1 to F13, in the old repository): each is a test. The old `ready.mjs` holds Cloudflare's codes as measured: Free answers the list of containers with 401 and code 1000; a refused CPU limit is 100328.
- **How the release is carried:** 25 MB of files, 17 MB of it scripts and data modules. As modules of the installer's own Worker, compressed, it fits the 64 MiB; read one at a time, it fits the memory. To be measured.

## What others must do

Met as this landed: the AI tester's image is sent all that its Dockerfile copies; the keyholder's build stops at a link among its images' files; the copy program names its two variables when it has no connection.

| Who | What |
|---|---|
| `kernel/credentials`, `kernel/ops`, `app/plane` | The credential the canon calls the probe's (`r39y0h`): a binding (`PROBE_TOKEN`) whose bearer may ask `own_facts` and nothing else: two bindings of it, the founder's, drawn once and kept, and the work's own, which each install and update draws and takes away again. Without it no installer can read which release each part serves (`5msw7y`), since a stranger is refused and an update holds no other credential. Then two rows in `src/programs.ts` and two names in `InstalledSecret` |
| `fleet/keyholder` | Its script could be ASCII by its own build |
| `kernel/store`, `app/plane` | A place in a jurisdiction (`0gq1va`): the namespace restricted to `eu` or `us` before the object is obtained, by a setting beside `STORE_LOCATION`. Until then `keptIn` is empty |
| Nobody's yet | Level 2, Institution (`aw62az`): the record split over several objects |
| Nobody's yet | The daily look for a newer release (`feywyd`): fetch `notice.json` and `signatures/notice.sig` from where releases are published, `verifyReleaseNotice`, and hold each administrator's decision. No package implements it, and the screen `x9nkj5` waits for it |
| `app/plane` | A binding for the archive worker, for whoever reads such archives (`intake/acquisition` hands none over today); and for the agent, with `AssistantDesk`, when `slice/assistant` has code. Both then come into a release by themselves, once `src/programs.ts` compiles again |
| `fleet/ai-tester`, `archive-worker`, `file-scanner`, `ocr-worker`, `pdf-worker` | A configuration in their contract, as the others have: classes, limits, schedule, machine, how many at once; and `fleet/agent` and `fleet/browser` their compatibility date and flags. The release runs all under the date and the flag their tests run under |
| `ui/*` | `ui/interface`, to be bundled here from its source; until then a folder, committed, with `index.html` at its root, nothing under `api/`, `public/` or `release/`, no hidden file, source map or link, names of letters, digits and `._@$+~()[]-`, files of 25 MiB at most; and whether an unknown address shows the first page (`InterfaceSettings.unknown`) |
| `fleet/provider-programs` | A program's source (package, image, file) in `ProgramFacts`; here it is worked out from the locks |
| Whoever writes the release workflow | A fresh checkout and a fresh install from the lock; fetch; the whole battery on the main line (`pnpm test:all`, then `pnpm walk`: `ci` makes neither, harvest map §6 item 438); `images` published, by the commands as they are, which label each; `assemble`, which reads them back; the locked environment, where Bob approves, signs with stock `ssh-keygen`; `complete`; `ssh-keygen -Y verify` with its controls; `check`; a deploy to scratch and its walk; the installer built by `releaseToEmbed` (`6p2xrn`) |

## What a person would meet that the canon does not state

- *Settled:* the three choices for an account that holds a copy (`w0ey46`); typing the short name to remove one (`3xrp5p`); a permission that is asked again when it ends (the old installer's F6); all accounts offered by name when there are several (the old G149).
- *Decided by the session:* Workers Paid and a payment method are found by trying, and what was tried is taken away or named; a decline of the logging permission leaves that line undetermined and stops nothing; a member that fails is left out, the work goes on, and its end says that it is not complete (`r5n5sz`); an update can add AI providers' programs; whoever holds the hosting account sets their own credential at Cloudflare when they need one, and the installer neither draws nor shows it (`r39y0h` lets it show only three things).
- *Truly Bob's, one (`qftqhb5as`, on `wrnn3d`):* **which AI providers' programs are put into a new copy.** Each image takes minutes to make and up to 2 GB of the account's 50 GB, for a program that perhaps nobody in the team will use, and all of them may not fit. (A) none at the install, each offered by name there and at any later update: an administrator who wants one runs the installer again. (B) a set of Bob's choosing at every install: a longer first install, and storage paid for by every team. (C) made when a member first asks: the copy would need leave to change the hosting account, which it must not have. *Recommend* A; the contract has it (`Plan.aiPrograms`). What is built keeps a program off until its installation names it (§6 item 369 (h)), and nothing says who chooses.

## A trial installation: exactly what it would do

For Bob to allow (`qr6wf6m4y`, on `cye777`); nothing of it was done. In the one account of §6 item 97 (or a throwaway account of his), under a short name of its own, say `trial1`:

1. **Puts three images** in the account's own registry: the AI tester's and the file scanner's two. Nothing is made public. It needs a machine with Docker and `registry.cloudflare.com` allowed. The release names Docker Hub's addresses, so the direct deploy puts the account's own in their place. A first release publishes four on Docker Hub, the archive worker's with them; that isn't part of the trial.
2. **Makes a release without a signature** (`assemble --trial`), so that no key is used, and puts it up by a direct deploy (`cye777`).
3. **Creates in the account:** Workers `trial1` and one for each of the seven members it calls; their Durable Object classes; two R2 buckets, `trial1-captured` and `trial1-published`; two AI gateways with their logs off; container applications for the scanner, the renderer, the AI tester and the browser; and, for the browser's image, the helper Worker, which is removed. The agent and the archive worker are left out.
4. **Draws secrets** there: three for the main program, a signing key, one each for the browser and the keyholder, and a one-time password.
5. **Turns on two public addresses** under the account's `workers.dev` name: the copy's and the keyholder's.
6. **Checks:** the build each part serves; that a container's direct request names nobody (`measurements/container-headers`); that a container reaches the keyholder with its `props`; that the shell is refused; memory and first start on Cloudflare's machines; one file given, scanned, read and found again.
7. **Costs** cents while idle: containers are paid by use, and the account is on Workers Paid already.
8. **Removes all of it** at the end, images too, and lists what the account then holds against what it held before.

It touches no other Worker, bucket or team's site, and enters no person's data.
