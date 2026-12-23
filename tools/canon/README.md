# canon

The Civicsmith canon index: a Cloudflare Worker over D1 (the entries, links, properties and the record) and R2 (visual assets), the viewer it serves, and the `canon` command every session uses. Design: `docs/canon-index/DESIGN.md`; organization: `ORGANIZATION.md`; gates: `GATES.md` (harvest map §6 items 87-97).

## Using it from a session

Set `CANON_URL` and `CANON_TOKEN` in the environment (or `CANON_DB=<file>` for a local canon). Give the role per session as an argument: `--as architect` or `--as builder` (the default). Call `canon` as a standalone command, and put long text (a fold, a question, an answer) in a file.

The hosted canon is at `https://civicsmith-canon.believeinoakland.workers.dev`. In a Civicsmith cloud session `CANON_URL` is set by the environment, and the real session token is a network secret on the Worker's host that the proxy puts into the `Authorization` header, so a session never sees it: `CANON_TOKEN` is a placeholder (`proxy`). Node's built-in `fetch` ignores the session proxy unless `NODE_USE_ENV_PROXY=1`; without it the command fails with `fetch failed`. Since 20 December 2026 the Civicsmith environment sets both variables (`NODE_USE_ENV_PROXY=1`, `CANON_TOKEN=proxy`), and its setup script allows the bare call without the classifier's review, so call it bare, alone on its line, from the repository root:

```
node tools/canon/cli/canon.mjs ls
```

No `VAR=` or `export` before it, no `cd … &&`, pipe, redirect or alias: any of these stops the allow rule from matching (Process4 measured it, `docs/lessons/process4/AUTOMODE.md`). Use `--json` and read the result rather than piping it. A session started before 20 December still needs the two variables set.

```
node tools/canon/cli/canon.mjs ls                      # the top branches
node tools/canon/cli/canon.mjs show k7m2qx             # an entry with its context
node tools/canon/cli/canon.mjs why k7m2qx              # its reasons, upward
node tools/canon/cli/canon.mjs find signs edition      # full-text search
node tools/canon/cli/canon.mjs from strength.md R40    # entries recorded as coming from an old id
node tools/canon/cli/canon.mjs fold change.json --as architect
```

A fold is one JSON file: a reason, optional source and `distinct_from`, and a list of operations applied together or not at all: `add` (with `ref` so later operations can say `@ref`), `edit`, `move`, `retire`, `link`, `unlink`, `prop`, `source`, `unsource` (remove a source row recorded in error), `asset`. In a change waiting for Bob, every `edit`, `move`, `retire`, `unlink`, `prop` and `unsource` carries a `note` saying why. Run `canon help` for every command.

## Questions

```
node tools/canon/cli/canon.mjs questions                              # the open ones (or: answered, folded)
node tools/canon/cli/canon.mjs ask k7m2qx question.txt --kind question
node tools/canon/cli/canon.mjs ask k7m2qx question.txt --kind question --also   # a different question from the one open there
```

When a question for Bob is raised, and by whom: the root `CLAUDE.md`, "Questions for Bob". `ask` refuses a second question or challenge on an entry that already has one open, and names the open one's id and first line; `--also` raises it all the same. A lapse neither blocks nor is blocked, and a question on no entry (`-`) is not checked. The command makes this check, not the Worker.

## Update notices

Design: `docs/engineering/NOTICES-DESIGN.md`. A notice is work a package's builder owes because the canon or a contract changed. A fold, an approval or a back-out raises them in the same transaction, for each entry it adds, changes in substance (body, why, standing, kind) or retires, to the packages that cite it or `implement` it or a group above it, and for each `implements` link added or removed. Only packages with code get them: a citation outside their `CLAUDE.md`, or a use of another package. A title-only edit, a move, a source row or another kind of link raises nothing. There is one open notice per package and subject: a further change is added to its sources, and its diff runs from the entry as it was before the first of them.

```
node tools/canon/cli/canon.mjs notices                     # packages with open notices, lowest tier first
node tools/canon/cli/canon.mjs notices k7m2qx              # a package's open notices, each with its before and after
node tools/canon/cli/canon.mjs notices k7m2qx --take       # take them all, and read them
node tools/canon/cli/canon.mjs notice k7m2qx signEdition evidence.txt --kind flaw
node tools/canon/cli/canon.mjs notice k7m2qx Edition before-after.txt --kind contract --packages p1q2r3,s4t5v6
node tools/canon/cli/canon.mjs notices-done n1234abcd,n5678efgh --by "#41"   # here --by names the pull request
```

A file under `packages/<tier>/<name>/` belongs to the package entry whose title begins with `` `<tier>/<name>` ``. Each notice records its `sender`: the package whose report or contract change raised it, or, for a requirement notice, the change that raised it (whose author the viewer shows). Notices older than migration `0003-notice-sender.sql` get what their rows show; the rest show as "unknown".

**In the viewer** (Bob, 21 December 2026), the Notices tab groups every notice, of any state, by a field chosen with "Group by": state (the default, with Open expanded), kind, the package it is for (by title and tier), who raised it, or the day it was raised. Each group is a collapsible header with its count; a "Package" filter keeps the notices a package sent or receives, and lists each package with its tier and count. Each notice's header says what happened and what is owed ("Contract change: kernel/ops changed CallContext — kernel/record must check its use"), then its state, when it was raised, by whom and for whom; the diff and detail follow as before. The choice, the filter and which groups are open are kept in the browser. Only counts are loaded at first; a group's notices load when it is opened, newest first, twenty at a time with "Show more". The 15-second refresh fetches the counts only and reloads an open group whose count changed.

```
GET /api/notices/groups?by=state|kind|receiver|sender|created[&involving=<pkg>][&state=…]   counts per group, and per package
GET /api/notices?limit=20[&cursor=<next>][&state=…][&kind=…][&package=…][&sender=…][&day=YYYY-MM-DD][&involving=<pkg>]
                                    a page, newest first: { notices, next }; sender= (empty) is the notices with no sender known
```

Without `limit`, `GET /api/notices` answers the command as before. The live database takes each file in `migrations/` once, in order; `schema.sql` is the whole current schema.

### Before a unit merges

```
node tools/canon/cli/canon.mjs notices --below slice/steps,slice/inquiry   # exits 1 if a notice stands in the way
```

Every package is stable before what rests on it merges (harvest map §6 items 200, 202, 281, 354). The command takes the packages a unit changes, follows their `package.json` down (what only their tests use is left out), and names each open notice on any of them that asks something of the code, whenever it was raised. The unit takes those on its own packages; the others are settled first, the lowest package first.

- **A notice raised while the unit was written** holds it like any other: the gate governs when a unit merges, not when its writing starts (item 281).
- **One that asks nothing of the code** is a requirement notice whose entry changed only in its title, its reason or its place. A change to a contract's doc comment counts, since the promise stands there.
- **Who asks:** whoever lands the unit, before turning on auto-merge (`docs/engineering/substrate/workflows/units.js`), and not `ci`. In `ci` it would also refuse the pull requests that settle the notices, and any urgent mend, while one is open far below them.

## Asked for, and only then

```
node tools/canon/cli/canon.mjs outline kernel/notice      # a contract's items, each with its type and first sentence
node tools/canon/cli/canon.mjs tiers                      # whether a package depends on a higher tier; exits 1 if one does
node tools/canon/cli/canon.mjs coverage kernel/notice     # what a package owes that its code or its tests don't cite
node tools/canon/cli/canon.mjs coverage --unclaimed       # what asks something of code and no package implements
```

Nothing runs `tiers` or `coverage` by itself (Bob, item 419). Coverage takes the entries a package `implements` and all below them. An entry asks something of code by its kind (requirement, rule, design, experience, screen, wizard) and its standing (not open): a convention defines a word, and a journey or use case is met through its screens and rules. A citation of a group counts for what is under it; the list in `CLAUDE.md` counts for nothing, since the canon wrote it. An entry cited nowhere is a place to look, not a defect: another package that implements it may be the one that builds it.

## The key lists

`canon package-keys <folder>` writes the list in a package's `CLAUDE.md`. `ci` runs `canon package-keys --check --since <base>`, which compares the lists of the changed packages with the canon and says which command mends one that is out of date; a changed package without a `CLAUDE.md` is refused too. A fold that retitles or links an entry of a package can make the list of an open pull request that changes the same package out of date: run the command again. While the canon can't be reached the command exits 3, and `ci` warns and goes on.

## Citations and uses (notices, part 2)

`cli/extract.mjs` reads every TypeScript file under `packages/` with the TypeScript compiler's parser (harvest map §6 item 138) and finds:
- each citation in the one form (canon `n51h7f`), with its key, its title as written, its path and line, and the declaration it attaches to (item 135): the function, type, constant, member or op it sits in, or the test, named within its `describe`. A citation in a package's `CLAUDE.md`, between its key markers, attaches to `package`;
- each named import from another `@civicsmith/*` package: the contract item, and each declaration that uses it.

```
node tools/canon/cli/canon.mjs sync-cites --since <sha>      # the packages changed since <sha> (CI); without --since, all of them
node tools/canon/cli/canon.mjs stale packages/kernel/ops     # citations whose title is no longer the entry's (item 190)
node tools/canon/cli/canon.mjs stale packages/kernel/ops --local   # the same, for this checkout's unmerged code
node tools/canon/cli/canon.mjs uses packages/found/signatures      # who uses the package's contract items, and where
node tools/canon/cli/canon.mjs merged --base <sha> --head <sha>    # after a merge to main (CI): the notices it missed (item 184)
```

A package is named by its key, its name (`kernel/record`) or its folder; one the canon does not have is refused. `sync-cites --since` replaces only the packages sent (item 139). Both forms send whole packages in parts of about 1 MiB, since D1 refuses a batch above 32 MiB; a part that fails is tried three times, and then the command says what failed and which `--from <package>` takes the sending up again. `ci` sends every package only when `cli/extract.mjs` or the pinned TypeScript changed; after a change to how `packageOf` in `cli/canon.mjs` names a file's package, run `sync-cites` by hand. `merged` raises a requirement notice for each entry a package newly cites that changed after the branch left `main`, and a contract notice on each package that uses a contract item the merge changed or removed. `ci` runs both on every push to `main`, with the repository secrets `CANON_URL` and `CANON_TOKEN`. `canon cites <key>` still searches the whole checkout with `git grep`.

**Dependency: TypeScript 5.9 (`typescript@5.9.3`, pinned), for this tool only.** The repository's packages use TypeScript 7, whose npm package offers only the new compiler's API, which runs the native compiler as a separate process and has no in-process parser. The extraction needs only a parse of each file, which TypeScript 5.9's JavaScript API gives in-process, with no build step. Run `npm ci` in `tools/canon` before `npm test` or the commands that extract (`sync-cites`, `stale --local`, `merged`, `coverage`, `outline`); every other command needs nothing installed. Revisit when TypeScript 7's API offers a parse in-process.

## What the Worker enforces

Structure only; whether a change is right is the architecture role's judgment.

- Builders read and ask; only the architecture role folds; no session can give a change Bob's authority.
- Keys exist before they are edited, moved or linked; link kinds, entry kinds and standings come from fixed lists (`src/vocab.js`); property names must be defined in the canon as entries of kind `property`.
- An added entry whose title closely matches existing ones is refused until the fold names them in `distinct_from`.
- A group cannot be retired while it has current children. A cited entry can be retired: `canon cites` lists the code to update (harvest map §6 item 134).
- A change touching a branch with `guarded = bob` (inherited down the tree) waits for Bob's approval in the viewer, which applies it with his authority.
- Every change is recorded with before and after; `back-out` undoes one as a new change, refused while later changes touch the same entries.
- A fold is refused, and retried, if another change landed while it was being checked.

## Development

`npm ci`, then `npm test` (Node 22.5 or later; one dependency, TypeScript 5.9, for the extraction). `node cli/serve-local.mjs` with `CANON_DB=<file>` serves the viewer locally (key `local-bob`).

## Deploying

Done 18 December 2026: deployed to `civicsmith-canon.believeinoakland.workers.dev`, database id in `wrangler.toml`, schema applied; Bob sets the two secrets in the Cloudflare dashboard. For a redeploy: `CLOUDFLARE_API_TOKEN=placeholder WRANGLER_SEND_METRICS=false npx wrangler deploy` (the proxy supplies the token). A redeploy that brings a new file in `migrations/` applies it first, once: `npx wrangler d1 execute civicsmith-canon --remote --file migrations/<file>`. Originally, in the Cloudflare account named in harvest map §6 item 97, once: create the D1 database and the R2 bucket, put the database id in `wrangler.toml`, apply `schema.sql`, set the `SESSION_TOKEN` and `BOB_TOKEN` secrets, then `npx wrangler deploy` (commands in `wrangler.toml`).

## Not yet built

- `canon cites` still finds the provisional form (`canon k7m2qx`) anywhere in the checkout; the index holds only the packages' citations.
- The optional audit (§6 items 95-96) is a session construct, to be added with the building skill.
- Sign-in for the viewer uses Bob's key held in his browser; Cloudflare Access could replace it.
