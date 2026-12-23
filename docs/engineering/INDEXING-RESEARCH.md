# Indexing contracts, uses and citations: research

19 December 2026. Bob asked for research into the issues raised by indexing contracts, uses and citations, and into how that information would support four things: development integrity, efficiency, functional completeness and system evolution. This is the exploration in Bob's sequence that follows the coding standard (harvest map §6 item 92: "an exploration of whether interfaces and uses can be indexed"). It builds on `CODING-STANDARD-PROPOSAL.md` and follows Bob's guidance of 19 December:
- consistency by process, not cross-checks;
- any check's cost justified against the size of the change;
- canon entries never deleted;
- requirement coverage as research;
- not every contract item cites a key.

**Adopted.** Ruled since (harvest map §6 items 123-126): Turborepo; consistency by a rigorously followed process; the port and the work after it as two processes (section 5); typed handles for every cross-package use (section 3.1). The seven recommendations of section 6 were ruled "as recommended" (Bob, 19 December 2026; items 126 and 135-140). Item 419 (Bob, 23 December 2026) changes two of them: coverage is computed only when somebody asks, by `canon coverage`, and the viewer shows neither citations nor coverage.

## 1. The three indexes and the one join

| Index | Answers | Built from |
|---|---|---|
| **Contracts** (provides) | What does each package offer? Ops, functions, types, events, registrations, exposed tables and their columns, refusal codes. | Each package's `contract.ts`, read by the TypeScript compiler |
| **Uses** | Who uses each of those items, and from where? | The references to contract symbols from other packages |
| **Citations** | Which code and tests cite each canon key, and in which declaration? | Citation comments in the source |

Each answers a question on its own. Their value comes from the join: **canon key → citing declarations → the contract items that contain them → the packages that use those items → the tests that prove them**. One call can then answer:

- **"What does changing entry K reach?"** The code to change, the contracts that may change with it, every user of those contracts, and the tests to run. This is `canon cites` today, extended through the uses.
- **"What does changing contract item X reach?"** Its users and their tests.
- **"Is requirement K built and proven?"** Code cites it in the package responsible, and a test cites it.
- **"Who already provides Y?"** So a builder reuses an item rather than building a second one.
- **"Why does this code exist?"** Code → key → `canon why`, upward to the principles.

## 2. What each of Bob's four aims gains

### Development integrity

- **A change reaches everything it should, by process.**
  - A fold's work list (`canon cites`) already lists the code citing a changed entry. The join adds the users of any contract that work changes.
  - The builder gets a complete list before starting, so nothing needs checking after the merge. This is Bob's "processes that keep code and references consistent", made computable.
- **Contract changes are judged against real users.** A proposed change to a contract item shows who uses it. A change with no users is cheap; one with forty users is an architecture question.
- **Coupling is visible, and so are table exposures.** The uses index shows every cross-package edge. An exposed table's readers are listed with it, so an exposure is justified on the harvest map's four grounds with its actual readers in view. The old tree's 351 cross-module table reads (harvest map §1) were found by a one-time measurement. Here they would be visible all the time, at no extra cost.

### Efficiency

- **Builders read less.** A builder working on a package reads two things: the contracts it uses, and its own users' needs. It never reads another package's source. That keeps the context a session needs small, whatever the product's size. This is the reason the old codebase grew beyond what one Claude Code session can hold.
- **Tests that need not run are skipped.** The coding-standard proposal's rule G2 reruns a package's tests when the code of any package below it changes. The uses index allows a finer rule later: rerun only the tests of packages that use a changed item. That needs a judgment about implementation changes behind an unchanged contract, so I would keep the package-level rule until a measured cost justifies more (item 28).
- **Work can be split.** A work list grouped by package can be handed to builders working in parallel, one package each, without overlap.
- **Review is short.** A contract's public surface can be kept as a short generated report, the way Microsoft's API Extractor keeps an `.api.md` per package. A contract change then shows up as a small diff in the pull request, not buried in the code.

### Functional completeness

This is the research area Bob named (requirement 7 of the proposal). Three gaps can be told apart:

| Gap | Meaning | Who acts |
|---|---|---|
| **Architecture gap** | A requirement that needs building, with no package responsible for it (no `implements` link from a package's entry in the Architecture branch) | Architecture |
| **Build gap** | A package is responsible for the requirement, and no code in it cites the key | The package's builder |
| **Proof gap** | Code cites it, and no test does | The package's builder |

Two further readings come free:

- **Building beyond the canon.** Code citing an entry outside the beta (`in_beta`), or citing a key no package is responsible for.
- **Words without codes, and codes without words.** The edge tier's words are bound to codes. Joining the codes packages declare in their contracts with the words registry shows any code a member could meet with no words for it, and any word left over.

**Which entries "need building"** is the open question. Candidates:
- by kind (requirement, rule, screen);
- by the `in_beta` property;
- simply every entry that some package `implements`.

The last is the simplest. It makes the architecture branch's `implements` links the definition, and it turns the architecture gap into a question about the canon's own coverage: which requirements does no package's entry claim? I recommend it, with `in_beta` to filter for the beta. It is decided in the canon by architecture, not inferred from code.

**When coverage is computed.** Only when somebody asks (item 419). Never at every merge. A coverage report reads only the indexes, so it costs seconds whatever the size of the product.

### System evolution

- **Canon changes reach code.** Entries are never deleted, so a key always resolves. When an entry's content evolves, the work list carries the change to the code. Retiring an entry works the same way.
- **Contracts can be pruned.** A contract item that nobody uses and that serves no key is a candidate for removal. Contracts stay narrow over time, which is the architecture's stated aim (harvest map §2).
- **Packages split where they naturally divide.** When a package reaches its size budget (§2, proposal), the uses index shows which of its items are used together and by whom. The seam to split along shows up in the data, not only in someone's judgment.
- **Dimensions are added by registration.** Registrations are indexed like any other use. "What does a new dimension register, and who consumes it?" is a query, which shows the dimension contract being met without any change to the kernel or traversal.
- **The record of the design stays accurate.** The canon says what should be. The indexes say what is. Comparing the two on demand (the audit, at Bob's direction, item 96) is the one place to see whether they have drifted, at a cost Bob chooses when he calls it.

## 3. The issues

### 3.1 Uses that the compiler can't see

The uses index is complete only if **every cross-package reference names a contract symbol**. Four kinds of reference don't, unless the standard makes them:

| Kind | How it hides | What makes it visible |
|---|---|---|
| **Ops called by name** | `kernel/ops` dispatches by name. The interface, the assistant and other packages could call an op as a string. | Calls go through typed op handles generated from each contract (`ops.inquiry.open(...)`), so a call is a reference the compiler resolves |
| **Events** | A subscriber names an event; the publisher never imports the subscriber | A subscription names the event's symbol from the publisher's contract |
| **Registrations** | Central lists are assembled from registrations (§2); the kernel never imports the registrant | A registration is a typed call against the registry's contract symbol |
| **Exposed tables** | Reads go through the store's handle | The handle's grant lists the foreign tables a package reads, as contract symbols |

With these four, the uses index is complete by construction, like the import rule.

**How it is enforced** (Bob asked; ruled as recommended, item 126). A sentence in the standard would be a rule with nothing behind it. Instead, the kernel's own calls accept nothing else:

1. **Typed handles as required parameters.** Calling an op, subscribing to an event, registering and reading an exposed table each take the provider's handle, never a name. A handle exists only where the owning package declares the item in its contract, and a package gets one only by importing that contract.
2. **The compiler.** A missing or made-up handle doesn't build. The payload's or columns' types come with the handle, so the use is typed as well as visible.
3. **One lint rule, on changed files.** It bans the ways around TypeScript: a cast to a handle type, `any` and `@ts-ignore`.
4. **A binding at startup.** The kernel binds each package's access to its identity, and refuses a handle from a package it has not declared as a dependency. That closes the one gap the compiler leaves: a handle passed on to a package that never imported the contract.

Bob asked whether a canon citation key could be the required parameter. The parameter is the contract item instead. A required key would prove only that some key was passed, not that it was the right one, and not that the use is visible, which the handle already makes it. It would force keys onto technical uses that serve no requirement. The handle records what is used, and a citation records why, so citations stay in comments (section 3.2).

One kind stays outside code and needs no index: **what the assistant may reach**. That is set by caller class in `kernel/ops`, not by code paths, so the index records it from the op declarations.

### 3.2 Granularity of citations

- **Today**, the canon tool records a citation as a key, a file and a line. It scans the whole repository and replaces the whole index at once (`sync-cites`). Lines move with every edit, so a stored line number goes stale quickly, and a full scan costs in proportion to the repository.
- **Attaching each citation to the declaration it sits in** (a function, an op, a test) makes it survive refactoring. It also lets the join run from key to contract item: a citation inside a function the contract exports belongs to that contract item.
- **This also answers Bob's point that not every contract item cites a key.**
  - The contract need not carry keys at all. The link from requirement to contract item is derived from citations in the implementation.
  - A purely technical item has no citing code behind it, so it serves no key, correctly.
  - A contract may still cite a key where the contract itself is the requirement: a refusal code the canon names, for example.
- How a citation is written, and how rich it is, belongs to the commenting standard. The index needs only that it attach to a declaration and be parseable.

### 3.3 Where the indexes live, and what they cost

- **Computed from the repository, locally, on demand.** Each is derived from source the session already has, so there is no network round trip (as `DESIGN.md` requires for `cites`). Each package's slice of each index is cached by a hash of its contents, the same hash rule G2 uses for tests. A query rebuilds only the packages that changed since the last query. The cost scales with the change, which meets Bob's condition.
- **Published to the canon database: only what the viewer needs.** *(Item 419: what the notices need; the viewer shows neither.)* That is a citation count and coverage per entry, so Bob can see in the viewer which entries are built and proven. It is sent once, after a merge to `main`, for the packages that changed. The present `sync-cites` replaces everything from a full scan; it would become incremental by package.
- **No gate reads them.** They inform builders, architecture and Bob. Nothing fails a merge because of them.

### 3.4 How to build them: existing tools

| Need | Existing option | Fit |
|---|---|---|
| Contracts | the TypeScript compiler API, over each `contract.ts`; Microsoft API Extractor for a reviewed report of the public surface | Good. Contracts are small, and the compiler reads them in milliseconds |
| Uses | Sourcegraph's SCIP format with `scip-typescript`, which indexes definitions and references across a repository; or the compiler's own reference search | SCIP is built for this, but heavier than we need. Since only contract symbols cross packages (3.1), scanning a package's imports from other contracts is enough, and a few hundred lines of our own |
| Citations | the present scan in `canon`, moved to declarations | Ours, small |
| Unused contract items | Knip, which finds unused exports | Optional; the uses index answers it directly |
| Requirement tracing | OpenFastTrace, Doorstop, Sphinx-needs; the trace matrices that safety standards such as DO-178C and ISO 26262 require | Prior art for the idea. Their known weakness is that trace links kept by hand decay. That is why the indexes here are derived from source and never maintained by hand |

I recommend our own small extraction for all three. It sits in the `canon` command beside `cites`, built on the TypeScript compiler. It follows Bob's "no process layer" and needs no new service. SCIP stays the fallback if a measured need for full code intelligence appears.

### 3.5 What the indexes can't tell

- **Whether code does what the entry says.** A citation says the code claims to implement the entry, not that it does. Tests prove behaviour; the optional audit judges conformance of meaning. The indexes only point both at the right places.
- **Whether an entry's change requires a code change.** The work list is everything that may need to change. The builder judges each item. I considered pinning each citation to the version of the entry it was written against, so a stale citation could be detected. That is the kind of cross-check Bob ruled unnecessary (19 December). If the process is followed (fold → work list → builder), the pin adds nothing, so I don't recommend it.

### 3.6 The old tree: a one-time measurement, perhaps

Indexing the old code's provides and uses once (178 modules, the harvest map's §1 tables) would give the port a measured starting point for contracts: which old functions are actually used across modules, and by how many. By item 28, that is justified only if it is a unique and valued input to a material decision. The decisions it would inform are which tables to expose and where to draw each contract. Most of the table side was already measured (§1). I would hold it until a contract's design meets a question the existing measurement can't answer.

## 4. Proposed commands

All are read-only and computed locally, beside the existing `canon cites`:

- `canon provides <package>`: its contract items, one line each, with any keys they serve.
- `canon uses <package | item>`: who uses it, from which package and declaration.
- `canon reach <key | item>`: the join. Code to change, contracts affected, their users, and the tests to run. This is the builder's work list after a fold.
- `canon coverage [scope]`: architecture, build and proof gaps for a package, a wave or the beta.
- `canon notices <package>`: the package's open update notices (section 5).

## 5. Updating packages after the port

Bob (item 125): the port is done from the bottom tier up, and is a different process from the development that follows it. After the port, a package is marked as needing an update when something it depends on changes. The indexes route each notice to exactly the packages it concerns:

| Trigger | Who is notified | Found by |
|---|---|---|
| A new requirement | The package architecture assigns it to (it may need new contract items) | The `implements` link from the package's entry, since no code cites a new key yet |
| A changed requirement | Every package whose code or tests cite it | Citations |
| A removed requirement (its entry's content changed to say so; entries are never deleted, item 122) | Every package whose code or tests cite it; the change may reach the contract or only the implementation | Citations |
| A provider's contract item changes | Every package that uses that item | Uses |
| A package's own contract item is found flawed: a failing test, an unexpected walk result or a user's trouble report | The owning package first; then, if the fix changes the contract, every package that uses the item | The item, then uses |

**What a notice is.** A small record per package in the canon database, beside questions:
- the trigger and its source (the fold, the contract change, the failing test, the walk, the trouble report);
- the keys or contract items it touches;
- its state: open, taken, done.

A fold that changes an entry raises notices for the packages its citations and `implements` links reach. A merged contract change raises them for the users of the items it changed. A flaw is raised by whoever finds it. The viewer shows open notices by package, the way it shows questions, and `canon notices <package>` gives a builder its list.

**Why this keeps everything consistent without checks** (Bob, items 122, 124). Each notice is computed from the indexes at the moment of the change, so it reaches every place the change bears on. A builder taking a notice updates code, contract, citations and tests together, and its change raises any further notices for that package's users. Consistency is kept by following the process, one notice at a time, rather than found afterwards by scanning, which is what makes updates cheap.

**Open, to settle when the skills are written.** Who takes a notice (a standing builder per package, or one started per notice), how notices on one package are batched into one change, and whether a notice for a lower tier holds back those it causes above it until it is done.

## 6. Recommendations, ruled "as recommended" (Bob, 19 December 2026; items 126, 135-140)

1. **Every cross-package reference names a contract symbol.** Ruled (item 126), enforced by typed handles as in section 3.1.
2. **Citations attach to declarations, not lines.** I recommend it, as a constraint on the commenting standard.
3. **"Needs building" means "some package `implements` it", filtered by `in_beta` for the beta.** I recommend it. The alternative is to define it by kind, which brings in entries no package was ever meant to build.
4. **Coverage is computed on demand, at wave boundaries and before the beta, never per merge.** I recommend it. *(Item 419: on request alone.)*
5. **The indexes are built by a small extraction of our own in `canon`, not by SCIP or another service.** I recommend it.
6. **The viewer shows each entry's citations and coverage,** published after merges to `main`, incrementally by package. I recommend it. The alternative is to keep everything local and leave the viewer without it. *(Item 419: the viewer shows neither. The citations are published still, for the notices.)*
7. **Update notices as in section 5,** kept in the canon database and shown in the viewer. I recommend it.
