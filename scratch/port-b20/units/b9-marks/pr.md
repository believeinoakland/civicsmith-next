In five more packages, a member's reason for an act takes no mark of a machine's draft any more: `slice/aspirations` (`nbybnb9w6`), `slice/understanding` (`nb87acfzv`), `slice/litigation-holds` (`np3apf9n9`), `slice/filing-templates` (`nr4ttbx68`) and `slice/counsel-packets` (`nh214thsc`). It stands on #1103, which did the same for `slice/bias` and is on `main`.

The flaw was real in all five: each contract took such a reason as a `Wording`, and the code kept whatever mark came with it, against `4kb8pd` and `dfk3b4`.

## What changed

A reason's mark is now `null` by its type, and any other is refused as `arguments_malformed`, before anything is looked up:

- **`slice/aspirations`:** the reasons of `reviseAspiration`, `departFromAspiration`, `reviseGoal` and `closeGoal`, and the why of `judgeContact` and `linkObjective`.
- **`slice/understanding`:** the reasons of `reviseHypothesis`, `withdrawHypothesis`, `takeUpHypothesisForTeam` and `decideNoticed`, and the why of `sayBearing`. Its new type `Reason` is the one `slice/aspirations` uses too.
- **`slice/litigation-holds`:** the why of `placeHold`, `releaseLitigationHold` and `sayNoHoldNeeded`.
- **`slice/filing-templates`:** the reason of `retireTemplate`.
- **`slice/counsel-packets`:** why a version of a packet is made (`PacketAsked.reason`).

## Decided

1. *These texts describe and give no reason, so they keep their mark:* what an aspiration, a goal, its bounds or a hypothesis says; what a retired aspiration taught, and a dead end's note, which `3dvba9` asks for as an account of what was learned or tried; a question's words; the note on pressure; a template's words, notes and reviews; a packet's challenged statements, theories, remedies and briefing.
2. *The why of a judgment (`judgeContact`, `sayBearing`) and of a link (`linkObjective`) is a reason,* though it may be left out: each says why the member did that act.
3. *The type itself says it, and the refusal is `arguments_malformed`, with no new code.* A caller that gives a draft's mark doesn't compile, and no screen lets a member give one.
4. *A mark kept from before is still read.* No read changed. Unlike a bias set's justification, each of these reasons is given anew with its act, so none is carried from one version to the next and no exception is needed.

## Who gives such reasons

`ui/question`, `ui/projects` and `ui/home`, always with `null`. No screen reaches the acts of the other three packages yet. The acts beside which a wizard may offer a draft (`app/plane`, `src/drafted.ts`) include none of these, so `slice/wizard-scripts` needs nothing.

## Checked

`pnpm check` passed on the five packages. In a first run of all five at once, three failed: storage timeouts while the machine was short of memory, and a wrong id in one new test, since mended; those three were then run one at a time. The three screens' packages, `slice/filings` and `slice/action-dates` were type-checked. One test is new in each package. `canon merged --dry-run` would raise no contract notice. `main` was merged in after those runs; `pnpm check packages/edge/words` passed after it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
