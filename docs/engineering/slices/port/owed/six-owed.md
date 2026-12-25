# six-owed: what the papers of the six packages in no wave ask of finished ones

Five small additions, for `slice/determinations`, `slice/escalation`, `slice/filings` and `slice/assistant`, none of which has its code yet. None stood on `main` before.

## Met

- `substrate/organisations` `officeReadAs`, asked by `six-determinations-contracts.md` and `six-escalation-contracts.md`: made, by the one function behind `readAs`, which now also ends where corrections lead in a circle, though no act can make one.
- `kernel/authority` `registerStakeCopied`, asked by `six-filings-contracts.md`: made, with `StakeCopied` for the form of what is registered, and the code `stake_copied_registered` for a name given twice.
- `fleet/agent` `CALL_MINUTES`, asked by `six-assistant-contracts.md` (`nryf4t7xw`): made. The worker's limit of a call, how long a sign-in is held for one, and when a question or a call under way is taken for lost all come from it. The statement, its call and any waiting for a busy sign-in now share one end, twice that long after the leave, which `askOnce` could pass by ten minutes.
- `intake/review` `suggestHeldCapture`, asked by `six-assistant-contracts.md` (`n95s96ker`): it says that one run given the same again is answered the suggestion held. The code already answered any that stood, whichever run made it; now the run is kept with a suggestion, and another run's is no answer. Since several can then stand for a pair, the order in which they ended is kept too.
- `kernel/credentials` `TermMalformed`, asked by `six-assistant-contracts.md`: its comment gives the bounds, from 1 to 365.

## Owed by others

- `slice/filings`, in its code: what `stakeCopies` returns is given an empty `reason` by `kernel/authority`, since `expungeWords` takes none, and has to take it. In the transaction that makes a copy of a stake it judges that the stake is still declared, as `registerStakeCopied` says.
- `slice/assistant`, in its code: `suggestHeldCapture` can be given as a tool now, with `open` as `null`.
- `slice/import` `registerPublisherWordsCopied` and `workNamed`, the other two rows of `six-filings-contracts.md` under "Beneath, before this code": not of this unit, and still owed.

## Must act

- `substrate/organisations` `officeReadAs` -> none: new; `slice/determinations` and `slice/escalation` will call it, with their code.
- `kernel/authority` `registerStakeCopied`, `StakeCopied`, `StakeCopiedRegistered` -> none: new; `slice/filings` will call the first, with its code.
- `kernel/authority` `expungeWords` -> none: it says that a stake's copies go first. What it takes, its answer and its codes are the same, and until a package registers it does as before.
- `fleet/agent` `CALL_MINUTES` -> none: new; `slice/assistant` will read it, with its code.
- `intake/review` `suggestHeldCapture`, `heldSuggestions`, `answerSuggestion` -> none: no package calls the first, and `slice/assistant` will, with its code. `ui/intake` calls the other two as before: of two runs' suggestions that name the same it is given one, and answering it ends both, with any other that names nothing beyond what was answered.
- `kernel/credentials` `TermMalformed` -> none: the bounds are those the code keeps.
