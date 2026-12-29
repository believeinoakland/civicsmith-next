What goes wrong: `suggestHeldCapture` answers the suggestion that a member took up earlier in the same shape as one it has just made (`HeldSuggestion`), so whoever sent it can't tell the two apart. A run of the assistant then tells its member that it suggested what they had taken up before, counts it to its bound of proposals, and has it stand as what the run's step brought.

What it breaks: `ProposedAs` of `slice/run-kinds`, `null` "where there is none, as of what a member had done already".

What would mend it: `HeldSuggestion`, as `suggestHeldCapture` answers it, says whether a member took it up already. `app/plane` (`src/tools.ts`, the line of `suggestHeldCapture`) then answers `null` for such a one, as it does for a passage that a member had marked.

How sure: read in the contract and the code on 27 December 2026; not run.
