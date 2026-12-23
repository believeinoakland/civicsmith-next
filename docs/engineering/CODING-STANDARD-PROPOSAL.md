# The coding standard

19 December 2026. A step in Bob's sequence (harvest map §6 item 92): the coding standard comes before the commenting standard and before porting. **Adopted.** Bob's requirements and the typed handles were ruled in harvest map §6 items 121-126, and the eight decisions below "as recommended" in items 127-134 (19 December 2026). Its rules are entered in the canon under Engineering (item 133). Where this file and the canon differ, the canon governs. Entered as change `ckwxsxq4w` (19 December 2026): under The coding standard `z4kz1j` (A), `pg6v0z` and `rzqj80` (B), `mxqax7` (C), `kr2j97` (E), `vg78jc` (H), `rgtx4a` (the process); under The commenting and citation standard `jjnbmj` (F); under Tests `2nzkzj`, `6arkxn`, `z0v3vz` (G1-G3); under Words as codes `19f91f` (D). G4, no load-dependent tests, is Bob's K4787, left to the rulings' population.

## What the standard must meet

From Bob, in conversation (18 and 19 December 2026), unless another source is named:

1. **No unnecessary tests, and no passed test run again.**
2. **TypeScript, if it can be justified:** is the structured, consistent and standardized use of TypeScript justified as part of the standard?
3. **Builders follow the standard on every update.** Once code conforms, other functions can rely on it, such as those that index what packages provide and use.
4. **Conformance must be consistent.** If source lacks the proper key references, nobody can be sure it is updated properly.
5. **Consistency comes from process, not cross-checks.** Defining processes that keep code and references consistent avoids the risk entirely. Any cost of checking conformance at a merge must be justified. A package's contract and code may be large even when the change being merged is modest.
6. **Canon entries are never deleted, though their content may evolve.** So no check is needed on key references in either direction.
7. **Every requirement that needs building should be cited by some code and some test.** How to ensure that is an area for research.
8. **Not every op or contract item cites a key.** Some are technical support with no functional requirement behind them.
9. Lightweight, with efficiency and scale in mind (item 90). No process layer, only Claude Code's own build setup with a small skill set (item 87). Skills are skills, not gates. A gate is paid for only by a measured failure or Bob's word (item 94, `../canon-index/GATES.md`).
10. Rules already ruled (harvest map §2):
    - Tables are private unless exposure is declared and justified (items 5, 26).
    - Storage is reached only through the store's contract (items 12, 13, 22).
    - Every capability is an op (item 1).
    - Work that ends in a proposal goes through `kernel/work` (items 9, 83).
    - No load-dependent tests (K4787).
    - Code identifiers keep `group` (item 60).

## The approach in one paragraph

The standard makes conformance hold **by construction** wherever it can. The compiler, the package system and the store's handle make the wrong thing fail to build or fail to run, so no scan has to find it. Where construction can't reach, conformance holds **by process**: a builder leaves every package it touches conformant, and a fold to the canon hands builders the exact list of code it reaches. Automatic checks are kept only where they already run as part of building and testing, and their cost scales with the change, not with the package. There are no citation checks and no whole-package conformance scans.

## The standard

### A. Language: TypeScript, strict

**Rule.**
- Every product package is written in TypeScript with `strict` on. Also on:
  - `noUncheckedIndexedAccess`, so a lookup may come back empty;
  - `verbatimModuleSyntax`, so imports compile one file at a time, as the Workers bundler needs.
- Code is ES modules only.
- `any` never appears in a contract. Data arriving from outside (a request, a file, a model's answer) enters as `unknown` and is checked where it enters.
- Ids get distinct types (`EntityId`, `MemberId`), so one kind of id can't be passed where another is expected.

**Why.** Judged on Bob's four grounds for interfaces (harvest map §2):

| Ground | What TypeScript gives |
|---|---|
| Interface fragility | A contract is a type file the compiler checks. If a contract changes, every user it breaks fails to build, in the build, not in production. |
| Minimum visible complexity | Refusal codes, closed vocabularies (relationship kinds, item 102) and codes for words become exact lists of values in the contract. The contract states its rules; prose doesn't have to. |
| Encapsulation | A package exports only what its contract names (rule B). Nothing else can be imported, so nothing else can be misused. |
| Execution performance | None lost. Types are removed at build. Wrangler compiles TypeScript itself, so there is no extra build tool. |

Three more gains bear on the other requirements:

- **The index of what packages provide and use (requirement 3)** can be read from the contracts' types and the imports, rather than from comments. That is reliable without a check.
- **Fewer tests (requirement 1).** Tests that prove a function refuses the wrong kind of value become unnecessary, because the compiler proves it.
- **Builders.** Claude writes and changes typed code more reliably, because the compiler answers at once where a change breaks something.

**Cost.**
- The old tree is about 1.09 million lines of `.mjs`, and only 36 files of it are type-checked. But the port rebuilds each package to its new contract rather than moving files, so writing in TypeScript adds little to work that happens anyway.
- Types disappear at runtime. So op inputs are still checked when they arrive, against the op's declaration in `kernel/ops`. The TypeScript type is derived from that declaration, so the two can't disagree.

**Scope.** Product packages. The canon tool (`tools/canon`, plain JavaScript) is a development tool and adopts the standard only if it is rewritten.

### B. Packages and contracts

**Rule.**
- A package is one folder with:
  - `contract.ts`, its contract;
  - `src/`, its code;
  - `test/`, its tests;
  - `CLAUDE.md`, naming its contract and the canon keys it is responsible for;
  - `package.json`, whose `exports` field names `contract.ts` and nothing else.
- Packages declare their dependencies in `package.json` and are joined by TypeScript project references.
- A package depends only on packages in tiers below its own.
- **Every use of another package names an item of its contract** (Bob, item 126). Calling an op, subscribing to an event, registering and reading an exposed table each take a typed handle as a required parameter, never a name. A handle exists only where the owning package declares the item in its contract, and a package gets one only by importing that contract. Canon keys are never a parameter: citations stay in comments (rule F).
- No cast to a handle type, no `any` and no `@ts-ignore` around a handle. The lint (rule H) bans them on changed files.
- At startup the kernel binds each package's access to its identity, and refuses a handle from a package it has not declared as a dependency.

**Why.**
- An import that bypasses the contract **can't be resolved**: the `exports` field refuses it. "Other packages read the contract, never the source" (§2, proposal) then holds by construction.
- Project references can't form a cycle, so the cycle the map found between `people` and `duties` can't come back.
- They also let the compiler check only the packages a change touches.
- With handles, an op can't be called by name, and an event subscription or a table read can't be made without naming the provider's contract item. The compiler rejects a missing or made-up handle. So every use of another package is visible in the source, and the index of uses (`INDEXING-RESEARCH.md`) is complete by construction, with no check to find what it missed.
- The required parameter is the contract item rather than a canon key. A key would prove only that some key was passed, would force keys onto technical uses that serve no requirement (item 122), and would say why where the handle says what.
- The startup binding closes the one gap the compiler leaves: a handle passed on to a package that never imported the contract.

### C. Storage

**Rule.**
- No package issues SQL directly. It reaches storage only through the handle `kernel/store` gives it.
- The handle names the package's own tables and the tables other packages have declared exposed. Nothing else can be named.

**Why.** The map proposed a build check that fails SQL against undeclared tables. A handle that can't name them makes the check unnecessary (requirement 5). How the handle does this is for the architecture work on `kernel/store`.

### D. Codes, words, refusals and errors

**Rule.**
- Packages return codes. Words are bound only in the edge tier, which alone depends on the words package.
- An expected refusal is a return value carrying a code listed in the contract. It is never an exception.
- An exception means a defect.

**Why.**
- Since only the edge tier can import the words package (rule B), "words are bound at the edge" holds by construction.
- Refusals listed in the contract make every caller deal with every code. The compiler shows where a caller missed one.
- Keeping exceptions for defects means a thrown error always means something is broken.

### E. Running on Workers

**Rule.**
- No mutable module-level state outlives a request.
- Every promise is awaited or handed to `waitUntil`.
- Code reads the clock and draws randomness only through interfaces it is given. It never calls them directly.
- Foundations compile without the Workers types, so they can't reach a runtime binding.

**Why.**
- Workers reuse an isolate across requests, so leftover state leaks between them.
- A promise not awaited is lost when the response ends.
- A clock and randomness that are passed in make tests deterministic. That is the practical way to keep K4787's rule of no load-dependent tests.
- Leaving out the Workers types makes the foundations' purity (§2) hold by construction.

### F. Citing the canon

**Rule.**
- Code cites a canon key where **a change to that entry would require a change to this code**.
- A test cites the requirement it proves.
- Code with no functional requirement behind it cites nothing: plumbing, a technical support item in a contract, a helper (requirement 8).
- How a citation is written and how rich it must be is for the commenting standard, the next step. This standard sets only when one is owed.

**Why.** Requirement 4 is about reach. When an entry changes, `canon cites` must find every place that has to change with it. The rule asks for a citation exactly there, and nowhere else, so the builder decides with one question rather than a rule about ops or contract items.

### G. Tests

**Rule.**

1. **A test is necessary** when it proves one of these:
   - a requirement it cites;
   - a promise the package's contract makes;
   - the fix to a defect that happened.

   **A test is unnecessary** when it proves one of these:
   - something the compiler already proves;
   - a package's private workings rather than its contract;
   - something another test already proves.
2. **A test is not run again once it has passed**, unless something it depends on has changed:
   - its package's code and tests;
   - the code of the packages it depends on, directly or not;
   - the lockfile;
   - the toolchain and runtime versions.

   A record of passes, keyed on a hash of those inputs, decides what runs. Any session or CI run that finds a matching pass doesn't run the test. A release does the same. Upgrading the toolchain or runtime changes the hash for everything, so everything runs once.
3. **Each package is tested alone,** setting up other packages' state only through their contracts. Tests run in the Workers runtime (`workerd`) where the package runs there, and in plain Node for the foundations. One end-to-end package at the top proves only that the parts are wired.
4. **No load-dependent tests** (K4787, unchanged).

**Why.**
- Point 2 is requirement 1 made exact. A pass stays valid while none of its inputs has changed. The dependencies' code is in the hash because a dependency's behaviour can change without its contract changing.
- Point 3 keeps each test's inputs small, so a change reruns little.

**Tooling.** Turborepo over pnpm workspaces, with its cache held in Bob's Cloudflare account (R2): decided (Bob, item 123). Turborepo hashes each task's inputs and skips any task already passed, across sessions and CI. It also orders type checks and tests by the dependency graph, which project references need anyway.

### H. Formatting, naming, dependencies

**Rule.**
- **One tool formats and lints, run on changed files only.** I recommend Biome: one dependency, fast. Lint rules are kept to those that catch defects the compiler misses, such as promises that are never awaited. No rule enforces style beyond what the formatter fixes.
- **Naming:**
  - files kebab-case; types PascalCase; values camelCase;
  - codes as lower-case strings;
  - code identifiers use `group` (item 60).
- **Dependencies.** A new third-party dependency is a decision recorded with its reason in the package's `CLAUDE.md`.

**Why.**
- A formatter ends style judgment at no cost to the builder.
- Each third-party dependency adds to a Worker's deployed size, which has a limit, and is code nobody here reviewed.

## Keeping code conformant: the process

1. **A package enters conformant.** The port builds each package new, to its contract and this standard. There is no legacy code in `civicsmith-next` to convert, so conformance is consistent from the first commit (requirement 4).
2. **A builder leaves conformant what it touches.** A change is done when it builds, its affected tests pass, and it follows the standard. The root `CLAUDE.md` points to the standard in a few lines.
3. **A fold reaches the code.** The folding session runs `canon cites` on every key the fold changes. The answer is the builders' work list (`../canon-index/DESIGN.md`).
   - Entries are never deleted (requirement 6), so a citation always resolves.
   - Rule F puts a citation wherever a change would reach, so the list is complete.
4. **After the port, change arrives as notices** (Bob, item 125): a package is marked as needing an update when the canon, a provider's contract item it uses, or a flaw in its own contract calls for one. The indexes route each notice (`INDEXING-RESEARCH.md` section 5).
5. **The audit stays optional,** at Bob's direction (item 96). It is the one place where whether the code does what the entry says is judged.

## What runs automatically, and what it costs

| Runs | Covers | Cost |
|---|---|---|
| Type check (`tsc -b`, incremental) | changed packages and their dependents | already needed to build; scales with the change |
| Format and lint | changed files | seconds |
| Tests | tests whose inputs changed (rule G2) | scales with the change |
| Key lists (`canon package-keys --check`) | the `CLAUDE.md` of changed packages, against the canon | seconds |
| Built files (`tools/checks`) | every committed built file, against its source | under a second |

The tier-order check, first in this table, is a command run on request, `canon tiers` (Bob, harvest map §6 item 419). Nothing else. No citation checks, no scan of a whole package, no check that a change stays in one package's folder (a contract change rightly reaches its users).

## What this supersedes

By the rule that the most recent entry governs. Each earlier source and its date is named:

- **`../canon-index/GATES.md` (18 December), CI row "Requirements and code drifting apart":** citations exist, are current, are cited only by the package responsible, every key is cited and proven, staleness flagged. All of it gives way to requirements 5 to 7 (19 December). Coverage becomes research (below).
- **`GATES.md`, CI row "A package reaching into another":** imports only through contracts, tier order, no foreign tables, a change only in its own folder. These become construction (rules B, C) plus the tier-order line in the table above. The folder check is dropped.
- **`../canon-index/DESIGN.md` (18 December):**
  - Requirement 6: "an entry is deleted only when it is obsolete and nothing cites it".
  - The Worker's rule that an entry can't be retired while code cites it.

  Both give way to requirement 6 (19 December). I propose removing the Worker rule. Retiring an entry then works like editing one: `canon cites` gives the work list.
- **Harvest map §2 (17 December):** "a build check fails SQL against anything undeclared". This becomes rule C.

## For research, not this standard

- **Coverage of requirements (requirement 7).** The open question is which entries "need building" (their kind? `in_beta`? an `implements` link from a package's entry in the Architecture branch?) and how to tell, cheaply and only when asked, that each has code and a test citing it.
- **The interfaces index** (item 92). Rules A and B guarantee what it can rely on: every cross-package use is an import from a `contract.ts`. "Who provides this" and "who uses this" can then be read from the compiler's view of the contracts alone.

Left to the architecture work: the size budget per package, and the shape of the store's handle and of an op's declaration.

## Decisions, ruled "as recommended" (Bob, 19 December 2026, items 127-134)

1. **TypeScript, strict, as in rule A.** I recommend it. The alternative is JavaScript with type comments checked by the compiler: no build step, but wordier, and contracts in comments are easier to let drift.
2. **No reruns by a hash of a test's inputs, including the code of the packages it depends on (rule G2).** I recommend it. A narrower hash (dependencies' contracts only) reruns less, but trusts that a dependency's behaviour changes only when its contract does.
3. **Biome.** I recommend it. (Turborepo with its cache in R2 is decided: item 123.)
4. **When code owes a citation: "a change to that entry would require a change to this code" (rule F).** I recommend it.
5. **Keep the tier-order check.** I recommend it: it costs milliseconds, and the map measured what crossed layers cost the old tree. Dropping it leaves tier order to review.
6. **Adopt into the standard these proposals from harvest map §2, so far unruled:**
   - a contract is one short file;
   - packages return codes, and words are bound at the edge;
   - each package is tested alone, with one end-to-end package.

   I recommend adopting them, as rules B, D and G3.
7. **Where the standard lives.** I recommend its rules as entries under Engineering › The coding standard, each with its reason, and its settings (`tsconfig`, `biome.json`, `turbo.json`) at the repository root.
8. **The supersessions above,** including removing the Worker's rule on retiring a cited entry. I recommend them.
