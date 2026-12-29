# What is asked of the assistant in analysis, and a due date asked by it

A member asks for the assistant's work in analysis (`askForAnalysis` of `substrate/analysis-proposals`), with buttons on Calculation; and the assistant asks the program for a due date (`workOutDeadline` of `substrate/calendar`). The design: [`asked-of-the-assistant.md`](../../contracts/asked-of-the-assistant.md). Closes `nbxh6a7e9` and `n7bb45kqx`.

## Must act

- `substrate/analysis-proposals` `ANALYSIS_WORK_KINDS`, `ProposalPart` -> none: the comment alone, and a part `question`, which `edge/words` words here.

## Owed by others

- `kernel/work` (notice raised on `registerRoute`): nothing registers the member's route, so every request by which a package asks for work is refused with `route_absent`, these among them.
- `substrate/analysis-proposals` (notice raised on `acceptAnalysisProposal`): no screen shows what is proposed in analysis or lets a member decide it. `ui/subjects` is to have it on Calculation, beside the buttons.
