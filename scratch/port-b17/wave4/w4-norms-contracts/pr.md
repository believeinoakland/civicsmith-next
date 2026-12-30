The contracts of the two pieces that `substrate/norms` is divided into, on paper, before any code moves (`docs/engineering/slices/splits/ORDER.md`, wave 4; harvest map §6 items 525, 528, 529, 530 and 532). Documents alone: nothing under `packages/` changes.

## What it does

- **Two pieces, as drawn**, made from the contract as pull request 396 has it, with what `main` changed since:
  - `substrate/norms`: the norm itself, its words, forces, relations and overrides, and what was in force on a day;
  - `substrate/norm-binding`: adoptions, impositions and benchmark declarations, whether a norm binds a body, everyone it binds, and what is proposed of norms.
- **New in the contracts:** the names of up to 500 norms by id (`namesOfNorms`); a feed of acts for each package (`normsChangedAfter`, `bindingsChangedAfter`); types for what the acts take from outside (`DeclarationGiven`, `AdoptionGiven`, `ImpositionGiven`); a norm's portions, forces and days known in force, each asked alone; a slot by which binding stands beside norms (`registerBesideNorms`), and the doors by which it writes through them (`takeUpInNorms`, `actCiting`); and an act of its own to withdraw an adoption, an imposition or a benchmark declaration (`withdrawBinding`).
- **What is owed**, by whom, and how the code is to be moved: `docs/engineering/slices/port/owed/w4-norms-contracts.md`.

Sizes in bytes, measured as the papers stand, and as a contract bound to its code:

| Paper | Formatted | Bound |
|---|---|---|
| `substrate-norms.ts` | 87,366 | 89,940 |
| `substrate-norm-binding.ts` | 34,282 | 35,631 |

## How it was checked

By script, each of the source's 162 items stands in exactly one paper (`RegistrationRefused` in both, one for each start): 116 word for word, 46 edited. A blind check found eight things, all mended. After `main` was merged in, with no conflict, both papers were type-checked against main's contracts: no error. The code was read by eye, and not run. No package's tests ran, since no package changed.

## Contract changes, and who must act

No contract on `main` changes. **Must act: none.** `canon merged --dry-run` raises no contract notice. What each user changes once the pieces land is in the page, under "Owed by others".

## Technical decisions, as the text of a harvest map §6 item

> **`substrate/norms` is divided in two, and whom a norm binds is `substrate/norm-binding`** (25 December 2026, decided by the session that wrote the contracts, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) Binding fills one slot of norms, and only the hold it gets back takes a proposal up; else any holder of `Norms` could write a relation that only a layer may. *Tradeoff:* one more thing to carry. (2) An act that cites is written by the core in the turn that judged its passages (`actCiting`), so no document changes in between. (3) Each package has its own feed, of ids alone, a restricted norm's too. *Tradeoff:* it is internal, and each reader asks the reads what may be seen. That a stated end came is nobody's act, so no feed tells it. (4) `binds` works out each norm once, however many ways lead from it, and a circle binds nobody by itself. *Reading* of `m2h4y2` with `gqk82v`. `restsOn` is `null` where the norm's basis is shown elsewhere in the answer. (5) A relation whose event the call may not see isn't applied. *Reading* of `p80hn5`, stricter than today. (6) Both pieces land in one pull request, and every test's world that starts norms changes with them, eased by two jobs before. *Tradeoff:* a larger landing. (7) `substrate/standards` moves to level 5, since it asks binding.

## Questions for Bob

None.

## Left open

- `substrate/norms` bound to its code is 60 bytes under the 90,000 past which a contract is cut again. Whatever is added next must first take something out. The job that moves it measures anew, and it takes two checkers.
- Before the code lands, the users and the tests' worlds take the second handle, in the two jobs the page describes, or `main` doesn't compile.
- `ORDER.md`, `splits/README.md` and `splits/norms.md` don't have this yet. What changes in each is in the page, for the coordinator, and so are the canon's entries, for the architecture role before a piece lands.

## Known faults

None in the papers. Three of `main` are mended in the papers' words, and each stays until the code of the pieces lands:

- `nq7rqpe67`: the answer whether a norm binds doesn't say on what an incorporating norm rests, though its comment promises it.
- `nh928y9xq`: whether a norm binds comes out wrong for some chains of incorporation, and undetermined where the norm wasn't in force at all. The mend that the notice suggests is overtaken: the paper and the page govern.
- `nz7s7ft7h`: taking up a proposed relation is refused without naming the document or the figure.

## Notices

None is closed by this pull request. The three open on `substrate/norms` are those named above.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ekKRevu9zWPZcPXaUn
