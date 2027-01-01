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
node tools/canon/cli/canon.mjs show k7m2qx,sb2bzx      # entries, each group's path and preamble once; --under, --full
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

In the viewer, `<CANON_URL>/#question:<key>` shows one question, whatever its state, with its answer: give Bob that link, or the key. Every question shows its key (like `qqc8qe7rz`), and a key named in another question's text or answer is a link to it. The search box above the questions finds them by words or by key in every state: those not on the open tab follow the list, each with its state. A whole key, or a question's address, finds that one alone; in the box at the top of the page it opens the question.

## Update notices

Design: `docs/engineering/NOTICES-DESIGN.md`. A notice is work a package's builder owes because the canon or a contract changed. A fold, or Bob's approval of one, raises them in the same transaction, to the packages that its `owes` names and to no other (harvest map §6 item 1408). There is one open notice per package and subject: a further change is added to its sources, and its diff runs from the entry as it was before the first of them.

```
"owes": {
  "k7m2qx": [{ "package": "kernel/record", "asks": "Keep the reason with each change." }],
  "@new": []
}
```

- **What it covers:** each entry that the fold adds, moves, changes in substance (body, why, standing, kind) or retires, and the entry that each `implements` link it adds or removes points to. The key is the entry's, or the `@ref` of one that the fold adds; a package is given by its key, its name or its `@ref`. A title-only edit, a source row or another kind of link needs nothing.
- **An entry left out** refuses the fold, and nothing is applied. The refusal lists, for each such entry, the packages with code that cite it, or implement it or a group above it, with their places as `main` stands. There is no other dry run: fold without `owes` to see whom a change concerns (one that needs none is applied).
- **The packages listed and not named** are kept with the change as looked at and asked nothing: `canon show <change>` shows them and those named. A notice already open for one of them stays as it is.
- **A back-out** tells the packages that the change named, and those that had taken or closed a notice of it. A change from before folds had `owes` tells every package that cites or implements the entry, when Bob approves it or when it is undone.

```
node tools/canon/cli/canon.mjs show c1234abcd              # a change: what it did, whom it told, whom it asked nothing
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

A unit is held by the open notices on its own packages and on the items it uses of others, and by no others (harvest map §6 item 440). The command takes the packages a unit changes and finds the items their files take of other contracts, with what those items refer to at any depth, as the build cache does (`usesOf` in `cli/contracts.mjs`); where it can't tell which, as for a contract taken whole, all of that contract. It names each open notice that asks something of the code, whenever it was raised: every one on the unit's packages, and of another package's a flaw found in an item used, or a requirement which that item cites. The unit takes those on its own packages; the others are settled first.

- **A notice raised while the unit was written** holds it like any other: the gate governs when a unit merges, not when its writing starts (item 281).
- **One that asks nothing of the code** is a requirement notice whose entry changed only in its title, its reason or its place, and that doesn't say what it asks. A change to a contract's doc comment counts, since the promise stands there.
- **Who asks:** whoever lands the unit, before turning on auto-merge (`docs/engineering/substrate/workflows/units.js`), and not `ci`. In `ci` it would also refuse the pull requests that settle the notices, and any urgent mend.

## Looking up a contract

A builder reads the few items it uses of another package's contract, and not the whole (harvest map §6 item 420). These read the contract files of the checkout they run in, so an unmerged branch shows as it is, and they need no network, no canon and no token.

```
node tools/canon/cli/canon.mjs outline --for slice/case-preparation withheld source   # items by words, among the packages it declares
node tools/canon/cli/canon.mjs outline kernel/notice                                  # one contract: its head, and each item in a line
node tools/canon/cli/canon.mjs item kernel/record readBundle promote kernel/store Clock   # items in full, of one package or several
node tools/canon/cli/canon.mjs uses kernel/record readBundle                          # who uses an item, and where (from the canon, as main stands); a name the contract doesn't have is refused
```

- **A line** is an item's name, kind and first sentence, cut at 200 characters. `--json` gives the sentence whole.
- **A search** finds the items that hold every word given, in their name, comment or declaration. A word matches the beginning of one (`disclos` finds "disclosed"), and a name counts as its parts, a one-letter word and an acronym among them. Those that hold the words in their name come first, then in their first sentence; among equals, what can be called comes before the types. It shows 20 unless given `--all`.
- **An item in full** is its comment, the keys it cites and its declaration, without what binds it to its code; a value that the contract itself gives stands. A constant bound with no type says so, and its type is not told. With it come the declarations in the same contract that it refers to, one level deep. What those refer to in turn, what comes from other contracts, and what only the package's own files declare, is named.
- **The rules it depends on:** a paragraph of the contract's head that begins `// Rule: <name>.` begins a rule, which goes on until the next rule or the end of the head. A comment points to it by `(rule: <name>)`, or `(rules: <name>, <name>)`, above an item or inside it. An item comes with the rules that it, a type shown with it, its section's prose or one of those rules points to; the head's other rules are named. What the head says before its first rule always comes, since nothing can point to it: so general paragraphs go first, and a head that names no rule is given whole.
- **A section's prose** comes with each item of the section, and with each item that refers to a type of it. Prose that covers later sections says so by "the next section", or "this section and the next two", and comes with their items too. Earlier sections whose prose isn't given are named.
- A package is named by its name, its folder, or its key, which is looked up in the `CLAUDE.md` files.

## Asked for, and only then

```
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
node tools/canon/cli/canon.mjs uses packages/found/signatures      # who uses the package's contract items, and where; name an item for it alone
node tools/canon/cli/canon.mjs merged --base <sha> --head <sha>    # after a merge to main (CI): the notices it missed (item 184), and those on contract changes
node tools/canon/cli/canon.mjs merged --dry-run                     # on a branch, once committed: the contract items it changed, who uses each, and the notices its merge would raise
```

A package is named by its key, its name (`kernel/record`) or its folder; one the canon does not have is refused. `sync-cites --since` replaces only the packages sent (item 139). Both forms send whole packages in parts of about 1 MiB, since D1 refuses a batch above 32 MiB; a part that fails is tried three times, and then the command says what failed and which `--from <package>` takes the sending up again. `ci` sends every package only when `cli/extract.mjs` or the pinned TypeScript changed; after a change to how `packageOf` in `cli/canon.mjs` names a file's package, run `sync-cites` by hand. `merged` raises a requirement notice for each entry a package newly cites that changed after the branch left `main`, unless the change's author looked at that package and asked nothing of it, and contract notices as the next section says. Writing the code behind an item is no change to it: `export declare const X: T;` and `export const X: T = XImpl;` are the same item where its type and its comment are (item 440). A changed comment is a change. `ci` runs both on every push to `main`, with the repository secrets `CANON_URL` and `CANON_TOKEN`. `canon cites <key>` still searches the whole checkout with `git grep`.

### Who must act on a contract change

Whoever changes a contract says in the same pull request which packages must act on it, and `merged` raises contract notices to those alone (`cli/stated.mjs`; harvest map §6 item 469). The lines stand under `## Must act` in the unit's page in `docs/engineering/slices/port/owed/`, whose `README.md` gives their form.

- **A line that names packages** raises one notice to each, with the line's own words and the items' before and after, however many items the line has.
- **A line to `none`** raises nothing.
- **An item that others use and no line covers,** or a line that can't be read (a package misspelt, say), raises one notice for the whole contract to the contract's own package. It names those items with their users, and holds that package's next unit until somebody has decided who must act. An item that no other package uses needs no line.
- **A statement that proves wrong:** whoever finds a package it missed raises the notice then, by `canon notice <package> <item> <file> --kind contract --packages <the package missed>`. Type checks find most changes of shape; a promise that changed only in a comment is found by reading.

Only the lines a merge brings are read: one that stood in the page before says nothing of a later change. A rerun raises nothing new.

**Dependency: TypeScript 5.9 (`typescript@5.9.3`, pinned), for this tool only.** The repository's packages use TypeScript 7, whose npm package offers only the new compiler's API, which runs the native compiler as a separate process and has no in-process parser. The extraction needs only a parse of each file, which TypeScript 5.9's JavaScript API gives in-process, with no build step. The commands that extract (`sync-cites`, `stale --local`, `merged`, `coverage`, `outline`, `item`, `notices --below`) find it once `pnpm install` has run at the root, which gives the build cache the same version, or `npm ci` here; `npm test` needs `npm ci`. Every other command needs nothing installed. Revisit when TypeScript 7's API offers a parse in-process.

## The tests of AI models

A store of its own beside the canon, in the same database and bucket: which model was asked which test, what it answered, how its faults were read, and what may still be spent. Design: [`docs/engineering/ai-tests.md`](../../docs/engineering/ai-tests.md). Its tables begin with `ai_`, its files with `ai-tests/`, and no canon entry is read or written by it. Code: `src/ai-tests.js`, `cli/ai-tests.mjs`. `canon ai-tests help` lists every command.

**How an account takes work:**

```
node tools/canon/cli/canon.mjs ai-tests ready                          # what this account lacks
node tools/canon/cli/canon.mjs ai-tests next --can read,write,confirm  # claims one task and prints it; add ask with the gateway
node tools/canon/cli/canon.mjs ai-tests renew k1234abcd                # within twenty minutes, while you work
node tools/canon/cli/canon.mjs ai-tests done k1234abcd --note what-came-of-it.txt
```

- **Who you are** hangs on the session's name: the cloud session's own id, or `--by`. Keep it the same from a claim to its end, and never take another's.
- **read:** `next` lists the answers. `read <answer>` prints one whole; `read <answer> <misled|missed|form|none|key> <file>` says what it is (`none`: no fault after all; `key`: the test is at fault). The latest word of a reader who didn't ask governs.
- **Clearing** (Bob's answer to `q0tgn2xzp`, 29 December 2026): `none` for an answer that the program failed clears it, and it counts among the flawless; `status`, `export` and the map say beside them how many were cleared. The store refuses it to the session that asked, also where another scored the answer again, and for an answer that failed a check which stands for a rule of Bob's (`NOT_CLEARED` in `src/ai-tests.js`, each with its reason; a check that the store doesn't know counts as one). Where a check's name doesn't tell whether a rule was broken, as by a quote cut within its sentence or a reason written for the member, or only a word wasn't known (`UNCLEAR` there), the reader says that none was, `--no-rule-broken`, and in the reason why. An answer over a long text is stored under what it really failed; one stored as `long_text` alone can't be cleared. In a test with Spanish in it a reader says with every `none`, of an answer that passed as of one that failed, that they know it: `--knows-spanish`. One cleared before by other terms isn't counted, and stands in a column of its own, as it did.
- **answers:** `answers <test> <model>` lists what a model answered, at any version, for whoever goes on from it or scores it again; it makes no task.
- **write:** `test <name> <file> --job <n>` stores the words and the scoring as a new draft (with `--to-read` where its answers hold sentences that code can't judge: then every answer is read, and until then counts as "by code", never as flawless), whose confirming is queued by itself. The old version's answers no longer count.
- **confirm:** try to prove the test wrong. If you can't, `confirm <name>@<version> <file>`; if you can, `done` with a note, and queue its mending with `task write <file>`. Who wrote a test can't confirm it.
- **ask:** `hold <provider> <dollars> --for <words>`, ask, `answer <file.json> <whole answer>` for each item as it comes, `settle <hold> <dollars>`, `done` once ten items have an answer. An item that has several counts once, everywhere, by its latest; the others stay, and `answers` lists them. A hold never settled counts as spent. `missing <model> --queue` queues what a model still lacks.
- **Material that names people** (papers, questions on them) goes in by `material <file> --for <words>`, and never into this repository. Neither do whole answers or notes on them; `export` writes figures and the verdicts of `judged.csv` alone.

**What the database holds to by itself,** each in one statement, so that two sessions at once can't pass it: one holder to a claim; no more askers of a provider at once than set; money held and spent together within the limit; a hold settled once; an answer stored once for its run and item. Answers, readings, money and a test's words are never changed. A file or a text with what looks like a key is refused.

**The limits are Bob's.** Until he sets a provider's, nothing of it can be held or asked. The proxy of a cloud session puts the session's token on every request, so he sets one from his own computer with his key (`limit openai 1 --at-once 2`), or in the browser's console on the viewer's page, signed in, the amount in billionths of a dollar:

```
fetch("/api/ai-tests/limit", { method: "POST", headers: { authorization: "Bearer " + localStorage.getItem("canon-token") }, body: JSON.stringify({ provider: "openai", amount: 1e9, at_once: 2 }) }).then((r) => r.json()).then(console.log)
```

What was spent before the store was there is told once, by any session: `settle --before openai <dollars> --for <words>`.

## What the Worker enforces

Structure only; whether a change is right is the architecture role's judgment.

- Builders read and ask; only the architecture role folds; no session can give a change Bob's authority.
- A fold says of every entry it changes who still owes something (`owes`, above).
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
