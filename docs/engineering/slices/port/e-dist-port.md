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

- **For Bob, one:** which AI providers' programs are put into a new copy (28, up to 2 GB each, of 50 GB in an account). *Recommend* none beforehand, each offered by name at the install and at any update. `dist.md`, "Truly Bob's". The contract follows the recommendation; not raised in the viewer by this session.
- **For Bob, a leave:** a trial installation, as `dist.md` lists it.
- *Technical, `r39y0h`:* build the probe's credential, or let the canon name another. *Recommend* building it: replaced by every install and update, and good for one question alone.
- *Technical, `a98yf5`:* whether a release lists others' packages and their known weaknesses, as the old one did. *Recommend* an entry.
- *Technical, `q4ey8r`:* "each entry is copied from the member's own manifest": five members have none. *Recommend* a configuration in each contract.

## Rows for `OWED.md`

The table "What others must do" in `dist.md`. The rows there on `dist/bundler` are met: the entry, the feed's words, the checker and the build file among the interface's, the keyholder by its own build, `NODE=node24` for the two programs, and the 16 providers and both gateways' settings, which the settings carry to the installer.
