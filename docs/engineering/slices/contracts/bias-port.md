# `slice/bias`: report of the contract round

22 December 2026, branch `claude/contract-bias`. Contract only: no code, no test.

## What was done

- `packages/slice/bias` scaffolded as the substrate's packages were at the same stage: `contract.ts` (`export declare`), `CLAUDE.md` with the nine keys `canon package-keys` gives, `package.json`, `tsconfig.json`, `test/tsconfig.json`; added to the root `tsconfig.json` and the lockfile. It is the first package under `packages/slice`.
- The contract covers bias sets, adoption, the lens, bias debt, evidence accruing to statements, and reading an outside policy. Notes: `bias.md`.
- `tsc -b` and `biome check` pass on the package. Every citation's title was compared with its entry: 106 keys, none stale, none retired.

## Tests

None run, none written. For the builder, the triage of the old suite (`bio-plane/test/m/bias`, read by title and against the requirements, not whole):

- **Keep, through the contract:** `checks` (R2 to R7, the phrase tables with their over-strictness cases), `promotion` (R8 to R10), `adopt-manifest` (R11 to R18, R24, R25, R27, R28), `debt` (R33 to R41), `inhale`, `description-draft`, `statement-in-force`.
- **Drop:** `migrate`, `counts`, `fixtures`, `dec149` and the served sentences, `declared-ops`, R22, R23, R30, R42, R46, R47: internals, words or old process.
- **Changed on purpose:** R13 (an unseen project answers with the team's lens, not "no manifest"); R35 (who may resolve); the debt feeds R43 and R44 become `biasDebts` and `debtsRaised`.

## Contract changes

None: the contract is new and no package uses it. What it needs from others is a table in `bias.md`. One is needed before the code: `substrate/entities` must answer an entity's declared reach synchronously.

## Notices taken

None are open on `07eemd`. `substrate/entities` and the kernel packages have their own open; they are not this package's.

## Decisions

D1 to D12 in `bias.md`, each with its tradeoff where there is one. The ones most worth a second look:

- D3, an offered revision beside the adopted one, reconciles `8ja166` with `hqe124` and `mdb39q`.
- D4 covers override by effect and strictest wins mechanically for inference statements only; the rest is listed for a reader.
- D7, the debt pass also reads new work, so a lens that moves during a run is not missed.

## Questions

- **For Bob:** Q1 who may change an adopted set's words; Q2 whether an adoption may be taken back; Q3 when a measure counts as fallen; Q4 who may settle a debt (an existing rule answers it, so it may be closed).
- **Technical:** T1 `sxfc7j`, T2 `p45szj`, T3 `31gaf3` with `63bwdx`, T4 `4th7cr`.

Each is followed in the contract as recommended. Thirteen refusals and limits the canon does not state are listed in `bias.md` for `SUMMARY.md`.

## Not verified

- That `kernel/record`'s edges and cascade reach a set from a document in the corpus: that waits for the replay in `BELOW.md`.
- That `substrate/time` can answer a late stage's measure from what it holds today; its progressions were read in the contract only.
