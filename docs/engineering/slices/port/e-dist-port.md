# What makes a release, and the installer's contract

23 December 2026, branch `claude/e-dist`. Choices, tradeoffs, what others owe and what a trial installation would do: [`../contracts/dist.md`](../contracts/dist.md). Nothing was deployed, published or signed, no image was built, no Cloudflare account used, and the canon not folded.

## What was done

- **`dist/bundler`** (new, tier edges): contract and code. From this checkout it makes one folder: the main program with the interface, the case checker and the copy program beside it; the nine members; what each is installed with; what the images made in a team's account are made from; and one statement over every file, for three signatures made elsewhere. It opens a release (in a Worker too), completes one, and names what is not as its source makes it. Commands: `pnpm --filter @civicsmith/dist-bundler release`.
- **`dist/installer`** (new): the contract alone, for the blind check. What its code needs is in `dist.md`.
- **No check of the repository needed mending:** none lists tiers.

## Measured

A release is made in 4.6 s here: 136 files, 25 MB. The main program is 6.2 MB (5.5 before it was made pure ASCII), the largest member 6.2 MB with its modules, of 64 MiB. Every program was started in workerd with its modules, classes, date and flags, and nothing else bound. Memory was not measured.

## Tests

Old: the names of the bundler's tests in `test/m/bundler` were read, and its requirements; the bodies were not read one by one, and the four files under `test/system` only counted. Nothing was copied, since they drive the old scripts, markers and Cloudflare's calls. *Their behavior proved here again:* the same bytes from any folder, staleness by name, unmet imports, ASCII with values kept, containers by digest, a stale image refused, assembly apart from signing, signatures refused where they should be, the notice, a trial build that can't be completed. *Dropped:* version sites, JSONC, the deploy scripts (the installer's, or `cye777`'s direct deploy, which nobody has written here), word trimming, advisories.

Added: 30 for the bundler, all passing; type cases for the installer. `turbo run typecheck test` passes on both, and Biome is clean.

**Not tested,** as nothing given can bring them about: `binding_unmet`, `keyholder_refused`, `control_failed`. Not tested either: signatures by a real `ssh-keygen`, which this machine lacks (the tests make the same form themselves); the copy program against a running Civicsmith; the `complete` and `check` commands, whose functions are.

## Contract changes to other packages

None. Both contracts are new, and only the installer uses the bundler's.

## Notices

Both packages have none open.

## Decisions

Eighteen for the bundler and seven for the installer, each with its tradeoff, in `dist.md`. The ones to look at first:

1. The main program has a line among the members in the signed statement, since it has parts of its own (`ppg605`), and `found/signatures` is unchanged. *Against:* ten names for nine members.
2. Settings that five members state only in their `CLAUDE.md` are written in `src/programs.ts`. *Against:* two places until their contracts state them. How many AI tester containers may run at once (3) and its machine (`lite`) are the session's.
3. The agent and the archive worker are in a release and marked as not called yet: the main program binds neither.
4. The installer does one step for each request, and the account is its only memory. *Against:* it reads the account each time.
5. The one-time password is drawn in the last step. *Against:* until then nobody can claim the copy.

## Found on the way

- **No installer can yet say "done":** the parts' builds are told to no stranger, and the credential the canon has for it (the probe's, `r39y0h`) exists in no package. Owed by `kernel/credentials`, `kernel/ops` and `app/plane`.
- **No package looks daily for a newer release** (`feywyd`).
- **A record can't be placed in a jurisdiction** (`0gq1va`), nor a copy start at Institution (`aw62az`). The contract shows both as not available.
- **Images for the browser and for AI providers' programs must be made in the account by something of ours,** since Cloudflare takes them only from the account's own registry and a Worker runs no Dockerfile. A way is recommended in `dist.md` and unproved: the first thing for the installer's unit.

## Questions

- **For Bob, one:** which AI providers' programs are put into a new copy (28, up to 2 GB each, of 50 GB in an account). *Recommend* none beforehand, each offered by name at the install and at any update. `dist.md`, "Truly Bob's". The contract follows the recommendation; raised on landing: `qftqhb5as`, on `wrnn3d`.
- **For Bob, a leave:** a trial installation, as `dist.md` lists it: raised on landing, `qr6wf6m4y`, on `cye777`.
- *Technical, `r39y0h`:* build the probe's credential, or let the canon name another. *Recommend* building it: replaced by every install and update, and good for one question alone.
- *Technical, `a98yf5`:* whether a release lists others' packages and their known weaknesses, as the old one did. *Recommend* an entry.
- *Technical, `q4ey8r`:* "each entry is copied from the member's own manifest": five members have none. *Recommend* a configuration in each contract.

## Rows for `OWED.md`

The table "What others must do" in `dist.md`. The rows there on `dist/bundler` are met: the entry, the feed's words, the checker and the build file among the interface's, the keyholder by its own build, `NODE=node24` for the two programs, and the 16 providers and both gateways' settings, which the settings carry to the installer.

## Fixes

23 December 2026, from the blind check ([`e-dist-verify.md`](e-dist-verify.md)): 23 findings, all real, all fixed; none rejected. V17 to V23 are of a contract without code, so their fix is in its types and words. The sections above are as they were before.

| | What was done |
|---|---|
| V1 | Fixed. `readAll` reads the notice last: its form, this release's version and statement, its signature. `verify` with it |
| V2 | Fixed. `sourceOf` takes the interface's folder and asks that the commit has every file of it; it also refuses files Git was told to look past or this machine alone ignores, and packages changed since they were installed. A patched package is held to the lock alone |
| V3 | Fixed. The keyholder's script (30 bytes, all dashes in remarks) is written in ASCII, refused where that would change the program |
| V4 | Fixed. Settings and making are checked whole, field by field, with no field over (`src/form.ts`) |
| V5 | Fixed. A link in the interface's folder is refused by name; one among an image's files stops the digest |
| V6 | Fixed. All that is given is checked where it enters, by the same `src/form.ts` |
| V7 | Fixed. All of `public/` is closed, not only today's addresses |
| V8 | Fixed. `statement.txt` is compared as bytes |
| V9 | Fixed. `read` and `readAll` answer `signers_differ` |
| V10 | Fixed. `staleFiles` is given the places of all in the folder; `verify` names what the list doesn't; `assemble` refuses a folder that holds something |
| V11 | Fixed. Hidden files and source maps are refused |
| V12 | Fixed. The notice is written from the signed fields alone, and one with any other is refused when read |
| V13 | Fixed. The compiler's project files count where a Dockerfile copies them |
| V14 | Fixed. `readImages` holds each record to the registry, and `assemble` and `check` ask it. Tried once by hand against Docker Hub's own public image (`library/alpine`), read only: it answered as the code expects |
| V15 | Fixed. A test for each; the codes nothing given can bring about are tested on the function in `src/` |
| V16 | Fixed. A release is made from a copy of the checkout in another folder and compared; one is opened and read whole in workerd |
| V17 | Fixed. `version_older`; a release the account doesn't tell is `held_unreadable`, unless too old to say |
| V18 | Fixed. The work's own credential, drawn and taken away by each work, apart from the founder's, which no update changes |
| V19 | Fixed. `Finished.whole`; a file not as signed stops the work in `check`, and is no reason of `Without` any more |
| V20 | Fixed. `Copy.begun`, read from the account; `plan_other` |
| V21 | Fixed. The lock lapses `LOCK_SECONDS` (600) after the last request, and `other_install_runs` says how long is left |
| V22 | Fixed. `Checked.costs` |
| V23 | Fixed. `Offers.aiProgramsNotOffered` names them; the installer takes no file |

**Contract changes, `dist/bundler`:** `sourceOf` takes the interface's folder and may answer `interface_unconfirmed` (V2); `OpenRelease.read` and `readAll` may answer `signers_differ`, `readAll` also `release_malformed` (V1, V9); `staleFiles` takes the places (V10), so `placesIn` is new; `readImages` and `image_unread` are new (V14). No package's contract uses what changed: `dist/installer`'s names `OpenRelease` and neither function's answer. **`dist/installer`:** `VersionOlder`, `PlanOther`, `Copy.begun`, `Finished.whole`, `Cost`, `Checked.costs`, `Offers.aiProgramsNotOffered`, `LOCK_SECONDS`; `files` taken out of `Without.why`. Nothing uses that contract.

**Found on the way:** the AI tester's image can't be built as its `.dockerignore` stands (`dist.md`, "What others must do"). Read, not tried, as this machine builds no image.

**Questions for Bob:** none new. *Technical, `r39y0h` and `t3j48v`:* the canon has the probe's credential shown on the final panel and an update change no credential; the contract now has two, which keeps both. It replaces the recommendation above, under which one was replaced by every update.


## On landing

`main` merged in at pull request 319 (the interface's shell); the one conflict was the list in `tsconfig.json`. No package was changed on both sides. Three small things others owed were done here:

- `fleet/ai-tester`: its image is now sent every file its Dockerfile copies, with the test the archive worker's image has. Still not built.
- `fleet/keyholder`: a link among its images' files stops its build, where it was left out in silence. Nothing given brings it about, so it has no test.
- `edge/words`: with no connection, the copy program names the two variables a credential is read from, and `https://`.

The tree type-checks (110 packages), and those three packages' tests pass (119, 102 and 39). The bundler's own were not run again.

## What a first trial installation needs, in order

1. **Bob:** his word, and in which account (`qr6wf6m4y`). Only he can.
2. **Bob:** `registry.cloudflare.com` allowed in the environment. Only he can. In a throwaway account, also the account, its paid plan and a token.
3. *A session:* the three images of a trial built with Docker, for the first time (the AI tester's and the file scanner's two), and the browser's unless the helper of step 6 makes it.
4. *A session:* the direct deploy (`cye777`): it puts a release made with `--trial` in the account, fills in what each setting names, draws the secrets, puts the account's own images in the place of Docker Hub's, reads the bytes back, and removes it all. Nobody has written it.
5. *A session:* a folder for the interface. Until `ui/interface` is there, one plain page serves: what is tried is asked at `/api/`.
6. *A session:* the trial, as `dist.md` lists it. A small thing apart in the same trial: the helper that makes an image inside the account, which decides how the installer is written.

It does not need the installer, the probe's credential (the trial holds the hosting account's own), a signature, Docker Hub or the OAuth client. An installation **by the installer** needs also: the probe's credential, the installer's code, a signed release with `ui/interface` in it, and from Bob the OAuth client, the installer's address, two more repositories at Docker Hub, and his approval where the release key is.

## Decided on landing

- **Two credentials ask which release each part serves:** the founder's, drawn once and never changed (`t3j48v`), and the work's own, taken away at the end (`r39y0h`). *Tradeoff:* one more secret to bind.
- **A trial's images go to the account's own registry,** not to Docker Hub. *Tradeoff:* the pull from Docker Hub stays untried until a first release; nothing unproved is made public.
- **A release should be checked for known weaknesses in the packages it holds** (an entry under `a98yf5`, to fold). *Tradeoff:* a release can be stopped by a weakness that doesn't touch us.
- **Each member's settings belong in its own contract** (`q4ey8r`); five have none, and the bundler states them until they do. *Tradeoff:* two places until then.
- Read, not decided anew: "each copied from the member's own manifest" holds for the main program's line too.

The canon's entries are not folded here; `OWED.md` lists them.

## Text for harvest map §6

> **How a release is made, and what installs it** (23 December 2026, decided by the session under Bob's delegation, items 208 and 243; carries out part of item 415; `../../engineering/slices/port/e-dist-port.md` and `../../engineering/slices/contracts/dist.md`, which holds every other point with its tradeoff). `dist/bundler` is built; `dist/installer` is a contract. (a) *One signed statement covers all, the main program with a line among the nine members* (`ppg605`). *Tradeoff:* ten names for nine members. (b) *An image is held by its digest and by what it was built from, not claimed to be reproducible.* *Tradeoff:* a stranger can't rebuild it byte for byte. (c) *A release from a source `main` doesn't hold can be made for a trial and never completed.* *Tradeoff:* the interface's built folder must be committed until it is bundled from source. (d) *The installer does one step for each request, and the account is its only memory.* *Tradeoff:* it reads the account each time. (e) *An update never goes back.* *Tradeoff:* only a newer release mends a bad one. (f) *Two credentials ask which release serves, the founder's and the work's own* (`r39y0h`, `t3j48v`). *Tradeoff:* one more secret. (g) *Read by the session:* `q4ey8r`'s "manifest" is the member's contract. Open with Bob: AI providers' programs in a new copy (`qftqhb5as`), and a trial installation (`qr6wf6m4y`). Not proved: anything on Cloudflare.
