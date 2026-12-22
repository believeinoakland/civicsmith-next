# Integration: `slice/looks`, `slice/bias` and `slice/export`, the implementations

22 December 2026, branch `claude/slices-l0`. `claude/s-looks` (`7efdf7f`), `claude/s-bias` (`7aeae28`) and `claude/s-export` (`658bbc0`) merged in that order without a conflict. `tsconfig.json` already refers to all three, and `pnpm install` left `pnpm-lock.yaml` as merged. `main` has since moved to `711a7ef` (pull requests 156 to 159: harvest map items 322 to 330, provider facts, `fleet/file-scanner`) and is not merged in; a trial merge shows no conflict.

## How it was checked

- The whole tree type-checks (66 tasks). Biome is clean on the three packages and `kernel/provenance`.
- No tests were run. No package was changed by two of the branches, and nothing was changed here; each branch reports its own passing. `ci` runs the rest, those of the packages that use `kernel/provenance` among them.

## Changed here

Nothing in code. No report lists a change another package must make now. `kernel/provenance` gained `registeredHome` on the looks branch: an addition, so no user has anything to do.

## Technical questions decided (text for a harvest map §6 item)

1. **Who replays the corpus' cascades in the meaning scope** (`tnxf4b`): `slice/inquiry`, by one consumer for the whole scope, as survey D has it (`survey/d-inquiry-understanding.md`, "Registers"). *Tradeoff:* until it is written, a document withdrawn from use flags no bias set, nor anything else in that scope, that cites it. It must stand before a team uses bias sets.
2. **A page of the frontier never stops short because it passed over hidden rows** (`jkjtqp`): saying so would tell that something was hidden. *Tradeoff:* a page after a long hidden run may be slow; it is not measured.
3. **Where a look was made in a document stays when its words are expunged** (`arfayn`, `5hfczm`): the row must say what was looked at. *Tradeoff:* a sheet's name taken from a purged document is still read by the scheduler and the operator, never by a member.
4. **A person's title holding a digit is withheld from a rendering in an open standard** (`wj58gn`, `vkn739`), and every other title is given. *Tradeoff:* an address written without a digit would pass, and a harmless "Ward 3 councilmember" is left out, against losing every title, which `7bexns` needs to say how people are related.
5. **The renderings keep the versions of the standards they have.** The event log, the fiscal data package, the open contracting release and Popolo are to be checked against their published specifications before the first release, the fiscal one first. *Tradeoff:* until then a strict reader may refuse a file. The full export does not depend on them.

## Left for other packages

| Package | Change |
|---|---|
| `slice/inquiry` | Replays cascades for the meaning scope (1 above); registers its work with `slice/bias` |
| `slice/assistant`, `slice/understanding` | Register their work, and the order, with `slice/bias` |
| Whoever keeps the team's account of itself | Its reader, for `slice/bias` |
| `kernel/provenance`, with several homes for the same bytes (item 322 (a)) | `registeredHome` answers one home; it and its use in `slice/looks` change with that work |
| `substrate/organisations` | A read of lines by a set of entities, so that rendering people does not read every line for each part. Speed only |
| A `tool/` program (item 315) | Takes an export, in the order of `Holder` in `packages/slice/export/test/workers/support.ts` |
| Composition root | `LOOKS_READINGS`, `BIAS_READINGS`, `EXPORT_READINGS` and a test that `readingsUnready` is empty; `nameExporter` and both file stores; the readers and randomness `slice/bias` takes; the three slots of `slice/looks` |
| Whoever may reach the sites | The check in 5 above: they are outside this session's network |

Limits the canon does not state, to be placed with the others: a rendering leaves out what its standard has no form for, listing each by id, and never gives the words for what was bought (`export-port.md`, decisions 6 and 7). Only the holder of the root of trust meets them.

## For Bob

No new question, so there is no `FOR-BOB-slices-l0.md`. Three already with him touch this code, and each is kept in one place: whether leads travel in an export (level 0's question 7), who reads a capture that brought nothing in (question 3), and a file no scanner can clear (`57ccjg`).

## For the next stage

`slice/guides`, `intake/fetch` and `slice/ai-accounts` start from this branch, which does not hold items 322 to 330. Their builders read those from `origin/main`: `docs/harvest/HARVEST-MAP.md`, and `docs/engineering/slices/contracts/` (`integration-contracts-intake.md`, `ai-accounts.md`, `provider-facts.md`).
