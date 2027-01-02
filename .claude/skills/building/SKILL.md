---
name: building
description: Building or changing one Civicsmith package: writing code to its contract, taking its update notices, citing the canon. Use whenever a session edits a package's code, contract or tests.
---
# Building a package

## Start
- Read the values, principles, design requirements and rules of the record that bind every package: `canon show 7njecs,jxeg92,kzpkr3,gje7x7,vzfjfn,4ygd6e,v2dfzs,4v51mg,hh252g,v8g3y7 --under`. The rest of the Common ground binds each package that touches its subject: `canon show 338g2k,hy0e10` names its groups; read those (`--under`) that yours touches.
- Read the package's `CLAUDE.md`, its contract (`contract.ts`, the interface), and in full every canon entry it implements (`canon show <key>,<key>...`, all in one call). Those entries are the requirements.
- The standards are canon entries: `canon ls` Engineering (the coding standard, the commenting and citation standard, tests). Follow them; they are not repeated here.
- How a package is built: `docs/engineering/substrate/workflows/BUILDERS.md`. Open none of a provider's files, its contract included; what every package does alike is in `tools/template`. Look up the items you use of providers yourself. These read your own checkout and need no network:
  - `canon outline --for <your package> <words>` finds items by words in the contracts of the packages yours declares. `canon outline <package>` lists one contract's items, for a package you use much of.
  - `canon item <package> <item>...` gives them in full: their comments, the types they refer to, and the rules they depend on. Ask for several at once, of several packages: what they share comes once. What it names and doesn't show, ask for in turn if you need it.
  - `canon uses <package> <item>` says who else uses an item, and where, as `main` stands.
  - Read a whole contract only for the package you are building. They average 16,000 tokens, and a slice rests on twenty or more.
- Then read the open notices. Bring in more when an identified need calls for it, and never a section with no identified need. Use a worker for a wide search or a read-only check.

## While building
- A requirement that is unclear, missing or contradicted is a question on its entry. Never settle it in code. If work can go on around it, go on.
- Who answers it (harvest map §6 item 208): a technical question (where code lives, interfaces, data shapes, units, caching, internal mechanics, a reading that changes nothing a member sees) is decided by the coordinating session under Bob's delegation. Only a question that changes what members or teams see, can do or are refused, or touches the product's values or trust posture, the Foundation, or a ruling of Bob's, goes to Bob. Only his intent behind a term he coined, a conflict between two of his principles, a new product direction, or information only he holds goes to him. How one for him is raised: the root `CLAUDE.md`, "Questions for Bob".
- Use another package only through an item of its contract.
- In a contract you write, an item's comment stands on its own or names the rule it depends on, because its users read the item and not the file. A rule that many items share stands once in the file's head as a paragraph that begins `// Rule: <name>. `, and each comment that depends on it says `(rule: <name>)`; `canon item` then gives the rule with the item. A rule goes on until the next one begins, so what the head says of the whole contract stands before the first. A section's prose that covers later sections says so by "this section and the next two". Mend the older comments of a contract only when you change that package.
- When unsure how to do something, look at how the old code (`neobobkrause/civicsmith-copy`, read-only) and its tests did it: they hold lessons in design and UX. The canon decides what. A product choice the old code makes and the canon does not is a question on the entry, and anything borrowed is checked against the entries it touches.
- A package's words come with its code. A new act, item, refusal or code that a person can meet, and a package's first code, fail `ci` until `packages/edge/words` has words for it: write them there in the same pull request (its `CLAUDE.md`, "When a package changes"), and run its type-check and tests, which name what is missing.
- Cite the key where a change to that entry would require a change to this code, in the one form, with its title.

## Before you begin
Two rules of Bob's (harvest map §6 item 1442), which hold for every job and go before its brief:
1. **Lower contracts are settled first.** Run `canon notices --below <package>,<package>` for the packages you are to change, before you write anything. Read each notice it names on a lower package. Where mending it will change an item that your packages use, the job doesn't begin: that change goes first, or whoever hands out the work writes down why it waits, in the unit's page. Within a job too, the contracts are changed first, from the lowest package up, and what stands above them is written after.
2. **A changed contract runs only the tests that it concerns,** never every test of a package that uses it. A package that only uses the changed item, and needs no change itself, is proven by its type check and by the tests of the package beneath.

## Notices
- `canon notices <package>` lists what the package must update, each with its before and after and the sites that cite it. Read those sites; take all the notices in one change.
- Whoever lands a change that asks for a change of the canon looks at each place that cites the entry (`canon cites <key>`), mends in the same landing each sentence there that is no longer true, and names in the description, under "For the folds", entry by entry, the packages that still owe something and what, or "nobody". The fold raises notices to those alone.
- Whoever changes a contract says in the same pull request which packages must still act on it, and how: under "Must act" in the unit's page (`docs/engineering/slices/port/owed/README.md` gives the form). `canon merged --dry-run` prints the changed items with who uses each. The merge raises notices to the packages named and to no other. Read what each user does with the item where only its comment changed: no type check finds a promise that changed there. Do not edit their packages.
- Whoever finds a package that such a statement missed raises its notice then: `canon notice <package> <item> <file> --kind contract --packages <the package missed>`, the file saying what changed and what it must do.
- No unit's code merges while a notice that asks something of the code is open on a package it changes, or on an item it uses of another package, whenever it was raised (harvest map §6 item 440). `canon notices --below <package>,<package>` names those that stand in the way, and exits 1 if there is one. Run it again before turning on auto-merge.

## Tests
Every test, check, measurement and deployment must be worth its cost, by something necessary that nothing else gives; a measurement is proposed to Bob first (harvest map §6 item 447). So write a test only when it proves something nothing else proves (canon `2nzkzj`), and add no check, gate, walk or report that nobody asked for. A test takes what it needs of another package from that one's contract, and never reads its code (item 439).

Run a test only when code it covers has changed since it last ran and its result is not already known (Bob, 22 December 2026: "DO NOT run tests unnecessarily. Ever."). Once the change is finished, run the changed package by `pnpm check <folder>`, which goes through the cache every machine and `ci` share (`tools/build-cache/README.md`). The package's own `test` script is `node ../../../tools/build-cache/src/suite.ts`, and its `turbo.json` declares what its tests read or start outside the package: the command's totals say when either is missing. A package's tests rest on its own files and on the items it uses of the contracts beneath it, comments too, and not on the rest of those contracts or the code behind them (item 447). `ci` runs what else is affected before the merge, so don't run it here, and never rerun work already merged. The walk of the whole program is no part of a change: it is made once everything is built and every notice settled, or when Bob asks.

## Done
A change is done when it builds, its affected tests pass, and what it touched follows the standard. Open a pull request with auto-merge on, as the root CLAUDE.md allows, unless your task says that somebody else lands it, and stop: never sleep or poll for `ci`, a merge, a notice or another unit for more than a few minutes. Its description is the record of the work, beside the page of what is owed (`docs/engineering/slices/port/owed/`) and a ruling where something was decided: no other report is written (item 440).
