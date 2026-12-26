Mends the flaw notice `nmvd3eyt2`, for the rule `p454x5`: a team whose profiles don't state the federal limit on the use of donors' data was told nothing of it.

## What it does

All in `found/jurisdictions`.

- The package holds the federal limit itself (`src/profiles/every-place.ts`): its citation, words, hosts, headings and basis. The profile of Oakland and Alameda County no longer states it; its words of file names stay.
- `publicRegisters` tells that limit of every view, before the others, also of a view with no such section or a malformed one. A profile that states it by its key, `federal_campaign_finance`, adds to it and never takes its place.
- A view now holds each profile's statement of a limit as it stands, with its own bases, and alike ones once. `publicRegisters` joins the statements of one limit. So the untyped `view.public_registers.limits` may hold two entries with one key; the only outside user, `app/plane`, reads `publicRegisters`.
- For every limit, the first spelling of a set of headings stands.

## How it was checked

- `pnpm check packages/found/jurisdictions` passed on the branch before main was merged in. The merge had no conflict and main had changed nothing in this package, so it wasn't run again.
- Dependents weren't type-checked here: no existing type changed, and one item was added. `ci` runs the rest.
- `test/public-registers.test.ts`: one case added, on a profile's own wording of the federal limit; four changed, since every view is now told that limit.
- `canon package-keys --check --since origin/main`, after the merge: up to date.

## Contract changes, and who must act

- `publicRegisters`, its comment alone: the federal limit is told of every view, and `federalLimitBasis` is its basis. **Must act: `app/plane`, in words alone; its code is right.** The comment on `listed` in `src/compose.ts`, and the name of the case "a register that a member names at the federal commission's site is under the limit the team's profiles state" in `test/workers/program.cases.ts`, say that the limit comes from the profiles. The merge raises a contract notice on `app/plane` for this.
- `RegisterUseLimit`, its comment alone: "its key, by which a profile states it". Nobody must act: no other package uses it.
- `federalLimitBasis: string`, new: the dated readings of the law and of the headings. Nobody must act: it has no user yet.

## Technical decisions, for harvest map §6

**The federal limit on campaign finance data is told to every team, whatever its profiles state** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). In `found/jurisdictions`, for `p454x5`. This takes the place of tradeoff (1) of item 796, by which a team whose profiles don't state the limit was told none; the rest of that item stands. (1) The package holds the limit as data with its citation, since it belongs to one register and to no place. *Reading* of `twx33c` and `kgbb6h`: neither is crossed, for no place is named and no place's vocabulary is in code. (2) `publicRegisters` adds the limit, not `combine`, so that a view given by hand or malformed is told it too. *Tradeoff:* `view.public_registers` alone doesn't show it; its basis is a contract item of its own, `federalLimitBasis`. (3) Each profile's wording is told whole. One that begins with the law's words adds only what follows them, once they have been told; one that has them in its middle or at its end keeps them, since what leads up to them needs them. *Tradeoff:* two profiles that each put a different sentence before the law's words have those words told twice. (4) Which limit it is goes by the key alone. *Tradeoff:* a profile that states the same law under another key has it told as a second limit.

## Notices

- Closes `nmvd3eyt2`, the only open notice that `canon notices --below found/jurisdictions` names.

## What is left open

- The words in `app/plane` named above. They weren't changed here because the landing of the registers family moves that part of `src/compose.ts`; `docs/engineering/slices/port/owed/ps-2.md` keeps them.
- Unchanged by this pull request, and recorded as tradeoff (3) of item 796: a copy of the Commission's file kept at another address, without one of the four headings, isn't known by them.

Known faults in what this pull request changes: none. Questions for Bob: none.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
