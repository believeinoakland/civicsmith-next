Where nothing recorded puts a policy, a commitment or a standard in force for a body, whether it binds that body now reads "undetermined", as it already did for a law. It is a benchmark only where a member declared it one, and what is shown then says so. This is unit 3a of [`civicsmith-states-breach.md`](docs/engineering/slices/port/owed/civicsmith-states-breach.md), built to `jkdhqp`, `pb1xbd` and `fn3v54` as folded with item 1004.

## Contract changes of `substrate/norm-binding`, and their users

| Item | Change | Users |
|---|---|---|
| `BindingBasis` | `kindDefault` is always `"undetermined"`: nothing recorded puts the norm in force | `app/plane`, `slice/case-checks`, `slice/success-records`, `substrate/analysis` |
| `BindingUndetermined` | comment: `not_recorded` is of every kind of norm, also where it had ended by the day or an adoption starts later | `edge/words`, `slice/case-checks`, `slice/success-records`, `substrate/analysis` |
| `Binding` | comment: a benchmark rests on a member's declaration alone, which doesn't settle whether the norm binds | `edge/words`, `slice/case-checks`, `slice/determinations` |
| `BenchmarkDeclaration` | comment: the same | none by name |

`binds` answers accordingly. In `substrate/policies` and `substrate/standards` the comments of `startPolicies` and `startStandards` follow. `substrate/judgments` needed no change.

## What changed for users

- `slice/case-checks`: a rule in force for the body on another day still says so, for laws too. "Nothing is recorded" is said once. Of an office with several ids, a declared benchmark goes before an id of which nothing is recorded.
- `edge/words`, `ui/subjects`: six texts said that a rule doesn't bind where only a member's declaration stands behind that. They now name the declaration. The page of a rule says beside each declared benchmark that this doesn't settle whether the rule binds.
- Tests of `substrate/analysis`, `slice/determinations`, `slice/case-checks` and `app/plane` that rested on the old default are changed. Where they are about a benchmark, a member now declares it.
- An answer that a finding is against an office may now name, as what the office had to do, a policy or a standard of which nothing is recorded, as it could a law. One declared a benchmark for the office is still refused.

## Also here

`slice/filings`: its test world gives `slice/action-dates` the `time` that pull request 1013 made required. Its type check fails on `main` without it. The same two lines are being written on `claude/sm-26-b`.

## Left for others

In [`br-3a.md`](docs/engineering/slices/port/owed/br-3a.md), under "Must act":

- `substrate/norms`: `KindRegistration.unbound` is read by nobody now, and comes out when that package is next opened.
- `slice/determinations`: a declared benchmark is undetermined for an outcome. Until unit 3b, `determine` still refuses such a norm with `norm_not_binding`.

That a department is bound by its city's own policy (`n72a0thfv`) stays with unit 7 of `held-to.md`. Until then it reads undetermined, and no longer "not binding on".

## Checked

`pnpm check` of the packages changed, and of `substrate/judgments`, `substrate/obligations`, `substrate/law`, `slice/success-records`, `slice/escalation` and `ui/question`, which use the changed answers. All pass.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
