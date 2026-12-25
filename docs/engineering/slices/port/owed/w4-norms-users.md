# `w4-norms-users`: the users of `substrate/norms` take the handle of `substrate/norm-binding`

## Met

Of "Owed by others" in [`w4-norms-contracts.md`](w4-norms-contracts.md), and of the first point under "Owes" in [`w4-norms-starts.md`](w4-norms-starts.md):

- `substrate/obligations`: `ObligationsStart.bindings`, by which `binds` is asked; `substrate/norm-binding` in `dependsOn`, for that and for `readProposal`; the comment of `commitmentsReader`. The notice `nbw6646jg`.
- `substrate/standards`: `startStandards(ops, norms, bindings)`, by which `binds` and `adoptionsOf` are asked; the same in `dependsOn`; `BindingFactId` in the answers of `editionAt`.
- `substrate/analysis`: `AnalysisStart.bindings`, by which `binds` is asked; the same in `dependsOn`.
- `slice/determinations`: `DeterminationsStart.bindings`, in the contract alone.
- `app/plane`: `bindings` to the three starts.
- `tools/world`: `bindingsOf` to obligations and analysis.
- The worlds of `substrate/obligations`, `standards`, `analysis`, `judgments` and `law`, and of `slice/case-drafts`, `contradiction`, `docket`, `following`, `import`, `inquiry`, `registers` and `steps`, start norms by `tools/world-norms`. Outside `substrate/norms`, `app/plane` and `tools/world-norms` nothing calls `startNorms` or names `NORMS_WORK_KIND`.

## Owes

**The landing of the two pieces**, outside them, `app/plane`, `edge/words`, `tools/world` and `tools/world-norms`:

- `slice/following`: `isOverridden` in `src/policies.ts` asks `portionsOf(state.given.norms, ctx, norm.id)` in place of the op `readNorm`. It couldn't come with this unit, as `w4-norms-starts.md` has it: `portionsOf` stands only on paper until the landing. Its dependency on `substrate/norm-binding` then goes, but for its tests' world.
- `substrate/standards`: 396's one line in `test/workers/incorporate.cases.ts` (`restsOn` in the expected answer).
- `ui/subjects`: `withdraw_norm_binding` for the withdrawal of an adoption, an imposition or a benchmark declaration.

## Must act

- `substrate/obligations` * -> none: `app/plane`, `tools/world` and every test's world that starts obligations give `bindings` here; the comment of `commitmentsReader` names the package that declares the slot.
- `substrate/standards` * -> none: `app/plane` and the worlds of `slice/following` and `slice/registers` give `bindings` here; `BindingFactId` is the type that `FactId` was.
- `substrate/analysis` * -> none: `app/plane`, `tools/world` and every test's world that starts analysis give `bindings` here.
- `slice/determinations` * -> none: nobody starts it yet.
