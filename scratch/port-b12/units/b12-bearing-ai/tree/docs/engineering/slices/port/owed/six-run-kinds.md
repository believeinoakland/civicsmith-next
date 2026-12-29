# `six-run-kinds`: `slice/run-kinds`, what the assistant may be asked, and what each kind of run may use

The third of the five pull requests of [`six-assistant-contracts.md`](six-assistant-contracts.md), "In what order". The package is new, with its code; its paper has left `splits/contracts/`. It rests on `slice/answer-check` (`ReadInRun`), and lands after it (pull request 831, merged).

## Met

- `slice/run-kinds`, of `six-assistant-contracts.md`: F2 (`runKind`); of C2 the forms `ToolGiven`, `ProposedAs`, `WordsOf` and `SaidBefore`; of C11 (c), that a kind of run may have fewer uses than its part. What fills the forms is `app/plane`'s, with `slice/assistant`.
- `edge/words`, of the same page: each use a run may have, which a member is told before it starts, and each thing a member asks for, under `run-kinds`.

## Owed by others

- `slice/assistant`, with its own paper: `PART_USES`, `ASKED_PARTS`, `AskedFor`, `ToolUse` and their fellows leave its contract, which on `main` still declares them. Nobody uses either.
- `app/plane`, with `slice/assistant`: `suggestHeldCapture` of `intake/review` may be given as a tool, with `open` as `null`: since 698 it answers the suggestion held where one run gives it again (`n95s96ker`, mended), which `six-assistant-contracts.md` still says it doesn't.
- `app/plane`, with `slice/assistant`, the tools: `proposeForAction` of `slice/action-dates` has the use `propose_for_action`; `proposeForFilings` of `slice/filings`, and `proposeTheory` once `slice/counsel-packets` is cut from it, `propose_for_filing`; `proposeComparison` of `slice/determinations`, `propose_comparison`; `proposeForRegisters` of `slice/registers`, `propose_standing`. `proposeJudgment` and `recommendRespects` of `slice/contradiction-acts` have `propose_judgment`, which no part has.
- `app/plane`, with `slice/assistant`, the kinds of work: `JUDGMENT_WORK` and `RECOMMENDATION_WORK` of `slice/contradiction-acts` are given with `only` set, to no more than what shows the two sides (`qtt0qv`).

## Decided

- `slice/run-kinds`, `PART_USES`: the paper gives the form and not what each part has. A part has a use where its own test in `found/ai-gate` tries the like, or the canon has the assistant propose such things; and the web, captures and reads agree with what `PART_BOUNDS` of `fleet/agent` allows each part. A request handed over always has its receiving op besides.

  | Part | Uses |
  |---|---|
  | `ask` | read, web, capture; proposes a step, something standing, a guide, a calculation |
  | `draft`, `explain_rule` | read |
  | `transcribe`, `interview` | none |
  | `check` | read; proposes a question, a step, a comparison with what norms require, an option, what is stated of an action, what concerns a text to be sent or a packet for counsel, a redaction |
  | `case_account` | read; proposes the account |
  | `investigate` | read, web, capture; proposes a passage, a connection, a question, a version, a hypothesis, a step, something standing, a calculation |
  | `extract` | read; proposes a passage, a connection, a reading, a calculation, a redaction |
  | `explore` | read, web; proposes a connection, a question, a hypothesis, a step |

  - `ask` makes what a member asks for in their own words (`zjwnw1`), and raises nothing unasked, since its test measures no false alarms. *Tradeoff:* asked to find what is worth citing, it says so in its answer, and the member starts a reading of the document.
  - `explore` proposes no passage and no reading, since extracting is only when a member asks (`gws219`), and asks for no capture (`0gw5ah`). *Tradeoff:* what it finds is a document, a question or a step, and which passage matters is found by a member or a run they start.
  - `check` proposes no words for a case, not even that a sentence isn't borne out, since `propose_account` is one use and is measured with `case_account`. *Tradeoff:* a check that meets such a sentence raises a question; the flags come by the work `slice/case-drafts` asks for.
  - No part has `propose_judgment`. A run of a part reads all that it is over, and a judgment may see the two sides alone (`qtt0qv`), so pairs are judged, and respects recommended, only in a run that takes the work asked for (`a07ben`), by its receiving op. *Tradeoff:* a check that meets two things that seem to conflict raises a question, and the pair's label comes by that work.
  - `propose_for_action`, `propose_for_filing` and `propose_comparison` stand with `check`, the part of checks and plans: each is asked by a member, and looks at what the team has (`edrpre`, `n6hchy`). Each is one use for one op, though what `proposeForAction` holds is of several sorts, since an op has one use.
- `slice/run-kinds`, contract, changed after the blind check: `ToolUse` has the three uses just named, which the paper lacked, so that every op the canon has the assistant propose by has a true use; `propose_standing` says that a search of a register and a match come by the same op; `propose_judgment` says that no part has it. `ToolGiven` is a union that ties an op's nature, its use, `reads` and `proposes`, so that an op that proposes can't be given as one that reads, or without saying what it proposes.
- `slice/run-kinds`, contract, otherwise: word for word but for binding and one comment: `propose_version` is "another version of what a question rests on", as `suggestVersion` of `slice/citing` has it, and not another wording.

## Must act

- `slice/run-kinds` * -> none: new. `slice/run-web` and `slice/assistant` will use it, with their code.
