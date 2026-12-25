# The coding and commenting standards: a review against Bob's three tests

19 December 2026. Bob asked for confirmation that the coding standard broadly, and the commenting standard specifically:
1. are optimally efficient;
2. keep references consistent across the database, the code and every other location;
3. fully support the operational needs of ongoing development.

This review reads both standards as adopted (harvest map §6 items 121-140 and 161-169) against those three tests.

**The answer: not yet fully.** Most of each test is met, and met by construction or by process rather than by checks. The review found nine gaps:
- two make the same fact live in two places;
- two leave a reference that can go stale with no process to catch it;
- two cost more than they need to;
- three are operational needs the standards don't cover yet.

Each gap has a proposed amendment, for Bob to rule on. **Ruled** (Bob, 20 December 2026): all nine as recommended, harvest map §6 items 181-189, with three questions of his answered in the session and a condition on A8. The amended rules are folded into the canon under Engineering as change `chsqme0r6` (new: `h6t7f0` migrations, `p762cz` logs); A5's `canon from` is built.

## 1. Where every fact lives

Consistency holds when each fact has **one home**, and every copy of it is either derived from that home or kept current by a named process.

| Fact | Its one home | Copies elsewhere | What keeps each copy current |
|---|---|---|---|
| A requirement, design or rule | The canon database: an entry | None in code; comments never restate it (item 163) | Not needed |
| An entry's title | The canon entry | In each citation (item 162); in each package `CLAUDE.md` (item 167) | The tool rewrites citations (item 162). **Gap A3:** the `CLAUDE.md` list has no process |
| Which package is responsible for an entry | The canon: an `implements` link | The package `CLAUDE.md` list (item 167) | **Gap A3** |
| Where code meets an entry | The citation in the code | The citation index in the database (items 138, 139) | Derived by the extraction, published after each merge |
| What a package offers | `contract.ts` | The contracts index | Derived by the compiler |
| Who uses a contract item | The typed handle in the user's code (item 126) | The uses index | Derived by the compiler |
| A contract item's refusal codes | The contract's type | **The doc comment's list as well (item 164)** | **Gap A2:** none, so two lists can disagree |
| Where an entry came from in the old canon | The canon's `source` rows | None | Not needed. **Gap A5:** but the port can't search them |
| Work owed on a package | A notice in the database (item 140) | None; `TODO`s are banned (item 165) | Not needed |
| A ruling | Harvest map §6 | The canon entry it is folded into | The fold that applies it (the existing process) |
| The standards' rules | The canon entries under Engineering | The standard documents | Each document says the canon governs, so a stale document misleads nobody |
| Tool settings | `tsconfig`, `biome.json`, `turbo.json` at the root | None | Not needed |

## 2. The three tests

### Efficiency

**Met.** Every rule that could cost at merge time is built into the code's structure instead: imports through contracts, typed handles, store grants, words only at the edge. What runs automatically scales with the change: the incremental type check, the lint on changed files, tests rerun only when their inputs change, and a tier check that reads only `package.json` files. Coverage runs only on demand. No check scans a whole package.

**Gaps:**
- **A1 (retitles):** retitling one entry rewrites the citations in every package that cites it. Each rewrite is a source change, so Turborepo reruns every one of those packages' tests and their dependents' tests. That is a real cost for a change that is only cosmetic.
- **A8 (comment-only edits):** any comment-only change reruns tests in the same way.

### Consistent references across all locations

**Met for most facts** (table above): each has one home, and its copies are derived.

**Gaps:**
- **A2:** refusal codes are stated twice in each contract.
- **A3:** a package's `CLAUDE.md` copies its keys and their titles with nothing keeping the copy current.
- **A4:** a branch still in progress can cite an entry that changes while the branch is open. The fold that changed it raised its notices from the citation index on `main`, which doesn't yet have that branch's citations, so the branch gets no notice.

### Operational needs of ongoing development

**Met** for the flows the standards cover: the port, bottom tier up; notices raised by canon changes, provider changes and flaws; coverage; contract change reaching exactly its users.

**Gaps:**
- **A5:** the port can't look up an old id. Rule 8 (item 168) relies on finding a canon key from an old id, through `canon find` and the source rows. The source rows do hold the old ids (checked: `7zybq2` lists `DEC-105` and `strength.md R40`), but `canon find` searches entries only, not source rows.
- **A6:** a code with no words can still reach a member.
- **A7:** stored data has no rule. Teams run installed copies, so after a release a change to a package's tables changes data already stored, and the standards don't say how.
- **A9:** logs have no rule. Nothing says what a log line may carry, though a log can leak a secret or a member's content.

The path by which a user's trouble report becomes a notice (item 125) is a process for the skills to settle, not a rule of the standard, so it isn't amended here.

## 3. Proposed amendments, each with a recommendation

**A1. Rewrite retitled citations lazily, with the next change to the package.** Amends item 162.
- **What changes:** a retitle doesn't touch code at once. The next builder change to a package rewrites its stale titles in the same commit, and `canon cites` lists them on demand.
- **Why:** the key is the reference, and the title is a reader's aid, so a stale title misleads no tool. Retitling then costs no test runs of its own.
- **I recommend it.** The alternative keeps the immediate rewrite and pays the reruns.

**A2. Refusal codes are listed once, in the contract's type.** Amends item 164.
- **What changes:** the contract's type is the list. Each code's meaning is a doc comment on that code's own declaration. The item's doc comment says what it promises and doesn't enumerate the codes.
- **Why:** the compiler already holds the list. A second list in prose is a copy with nothing keeping it current.
- **I recommend it.**

**A3. The key list in a package's `CLAUDE.md` is generated, not written.** Amends item 167.
- **What changes:** `canon` writes the list, between markers, from the package's `implements` links and the entries' titles. It regenerates the list when those links change, and with A1's lazy retitle otherwise.
- **Why:** the canon's `implements` links are the home of this fact, so a list written by hand is a copy that drifts.
- **I recommend it.**

**A4. Merging a branch raises any notices it missed.**
- **What changes:** when CI publishes a merged change's citations (item 139), it raises a notice for each newly cited entry that changed after the branch left `main`.
- **Why:** this is routing, not a gate, so it never blocks a merge. It costs one query on the keys the merge added.
- **I recommend it.**

**A5. `canon from <old id>` searches the source rows.**
- **What changes:** given an old id and, for `R` numbers, its module (`strength.md R40`), it returns the canon entries recorded as coming from it.
- **Why:** this is what rule 8 of the commenting standard needs during the port. Old `R` numbers repeat across modules, which is why the module is part of the lookup.
- **I recommend it,** as a small addition to the tool before the port starts.

**A6. Every code has words, by construction.** Adds to rule D (item 132).
- **What changes:** the edge tier binds words through a map typed over every code a contract declares. A code without words then fails to compile.
- **Why:** it closes the research's "codes without words" reading at no running cost.
- **I recommend it.**

**A7. Every change to a package's tables ships with its migration.** A new rule for the coding standard.
- **What changes:**
  - The migration lives in the owning package and runs through `kernel/store`. It moves forward only.
  - It is tested against the previous shape of the data.
  - An exposed table's declared columns change only as a contract change, so their readers get notices.
- **Why:** installed teams hold data in the old shape. Without the rule, a change merges cleanly and fails at an upgrade.
- **I recommend it.**

**A8. Accept that comment-only edits rerun tests.**
- **What it means:** Turborepo hashes a package's files as they are. Hashing comment-free source instead would need a custom step, and whether Turborepo's chaining of tasks allows it is to be tested when the setup is built.
- **Why:** with A1, the large case (retitles) goes away, and what remains is small.
- **I recommend accepting the cost** until a measurement shows it matters (item 28).

**A9. Logs carry codes and ids, never secrets or member content.** A new rule for the coding standard.
- **What changes:** a log line holds codes, keys, ids and measured numbers. It never holds a secret, a member's words or captured content.
- **Why:** logs leave the record's protections. The rule keeps them useful to an operator and harmless to a team.
- **I recommend it.**

## 4. For Bob

Rule on A1 to A9. Once they are ruled, I record them in §6 under the next item numbers, fold the changes into the canon entries they amend, and add A5's command to the tool.
