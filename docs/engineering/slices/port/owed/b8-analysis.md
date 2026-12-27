# `b8-analysis`: what is proposed in analysis leaves `substrate/analysis`

`substrate/analysis-proposals` stands above `substrate/analysis`, which stood at 99,992 bytes: what is proposed in the dimension, and how a member takes it up or sets it aside. With it two flaws are mended, `n58czv8kk` and `nwd92j0qk`; but for these a member is told, offered and refused what they were before.

## Met

- `openAnalysisProposals` (`n58czv8kk`): a call of the assistant's is told the open proposals that it sent itself.
- `proposeToAnalysis` (`nwd92j0qk`): the project of the run is kept with what the assistant proposes, and only a call that sees the project is told of it or decides it.

## Owed

- `app/plane`, with the assistant: `proposeToAnalysis` as a tool, and its three kinds of work (`ANALYSIS_WORK_KINDS`).

## Must act

- `substrate/analysis` `AnalysisProposal`, `ANALYSIS_WORK_KINDS`, `SuggestionsReader`, `registerSuggestionsReader`, `SuggestionsOff`, `proposeToAnalysis`, `openAnalysisProposals`, `ProposalUnknown`, `acceptAnalysisProposal`, `setAsideAnalysisProposal` -> none: they stand in `substrate/analysis-proposals`, where `edge/words`, `app/plane` and `slice/restore` take them from here; no other package uses one.
- `substrate/analysis` `AnalysisStart` -> none: it takes no hold on work any more, which `app/plane` and `tools/world-analysis` give it no more here.
- `substrate/analysis` * -> none: what is new is for `substrate/analysis-proposals` alone, and the rest promises the same.
