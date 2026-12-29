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

D1 to D16 in `bias.md`, each with its tradeoff where there is one. The ones most worth a second look:

- D3, an offered revision beside the adopted one, reconciles `8ja166` with `hqe124` and `mdb39q`.
- D4 covers override by effect and strictest wins mechanically for inference statements only; the rest is listed for a reader.
- D7, the debt pass also reads new work, so a lens that moves during a run is not missed.

## Questions

- **For Bob:** Q1 who may change an adopted set's words; Q2 whether an adoption may be taken back; Q3 when a measure counts as fallen; Q4 who may settle a debt (an existing rule answers it, so it may be closed).
- **Technical:** T1 `sxfc7j`, T2 `p45szj`, T3 `31gaf3` with `63bwdx`, T4 `4th7cr`.

Each is followed in the contract as recommended (Q5, T5 and T6 came with the fixes below). Eighteen refusals and limits the canon does not state are listed in `bias.md` for `SUMMARY.md`.

## Not verified

- That `kernel/record`'s edges and cascade reach a set from a document in the corpus: that waits for the replay in `BELOW.md`.
- That `substrate/time` can answer a late stage's measure from what it holds today; its progressions were read in the contract only.

## Fixes

22 December 2026, from `bias-verify.md` (24 findings): 23 fixed, 1 rejected. There is no code, so no test was written; the package type-checks and `biome check` passes. No other package's contract uses an item of this one.

- **V1 fixed.** A project's set is created restricted to its project; no bundle says who adopted a set (`BIAS_BUNDLE`, D1).
- **V2 fixed.** Measures are computed for every set at `adopted`, whoever adopted it; the feed names a statement only where it is in force at a level the reader sees.
- **V3 fixed.** `keepStatement` checks the position and takes the standing seen (`PositionCode`, `StandingStale`).
- **V4 fixed.** An adoption that pins a proposal stays on it and comes into force only with that revision (D13; T6 for the canon).
- **V5 fixed.** Interactions cover every team statement on the subject but the one named (D14; T5 for the canon).
- **V6 fixed.** `MachineDraft` names a draft or a proposal, on every text of a set that may be drafted; the history keeps the uptake.
- **V7 fixed.** A source pages only finished work, in the order it finished; unfinished work carries no debt and says so.
- **V8 fixed.** `debtOf` and `readBiasDebt` answer a `DebtStanding`; `resolveBiasDebt` refuses `lens_unreadable`. `BiasDebt.now` is the lens as read, so a member refused `debt_restated` can read the new one at once.
- **V9 fixed.** `stampLens` answers `inForce: null` for an unseen project and for none, alike.
- **V10 fixed.** The remaking work is `null` to a caller who may not see it. `under` is removed: it was always the lens in `now`.
- **V11 fixed.** A debt goes only to those active who can see the work (`ActiveReader`, `WorkProduct.member`).
- **V12 fixed.** An offer may be withdrawn; `RevisionState` adds `superseded`; `from` is the offered revision where there is one.
- **V13 fixed.** `checkBiasSet` also answers what the set would disclose (`SetNotice`).
- **V14 fixed in the notes.** The claim that nothing is left out is replaced by the three matters; Q5 is new.
- **V15 fixed.** `reviseBiasSet` takes a reason, required wherever the state changes or the words stand at `adopted`; the history shows it.
- **V16 fixed.** `StatementsUnwritten`; what set a proposal opens is stated, so `checkBiasSet` can be asked of it.
- **V17 fixed.** `workFinished` arms the alarm.
- **V18 fixed.** Positions are opaque; a reader whose sight changed starts from `null`, which answers all that stands (D16).
- **V19 fixed.** `biasDebtSettlements` pages them all; the limit on keeping is in the notes.
- **V20 fixed.** An override applies whichever level put the team-made set in force; a lock binds only by the team's adoption (D15).
- **V21 rejected.** `effect` stays in the fingerprint: without it two lenses with opposite statements in the same words would share one, and work could not cite which it was made under (`t1rtdf`). The departure is real, so the fold of `sxfc7j` is the coordinator's to land before the merge (T1 gives the words).
- **V22 fixed.** The code is `subject_malformed`; an unregistered subject is a notice, `subject_new`.
- **V23 fixed.** `checkBiasSet` lists `NotAMember`, and promises only the findings behind `set_refused`.
- **V24 fixed.** `wvx380` and `yekv4e` cited; `vdjs5z` no longer repeated on `BiasDebt`.
