On slice/success-records `determinationsForCases`, kind flaw. Weight 1 in kind, on main today. Read in the code of claude/br-1399-a, not run.

Every paper by which an owner knew an act was removed for good. Where a paper hidden from them attests it still, a determination of that act is kept from them as they prepare a case; where none does, it isn't. So that it is missing, or isn't, tells them of the paper.

Cause: `isKeptOf` (src/stating.ts) asks whether the WHOLE record holds the act's event (`isHeld`), and then whether the call sees it. `isPartKept` and `isHadKept` go by it.

Should: both read alike. `act` of `determinationSight` tells by what the call sees alone what became of the act (`gone`). What the case then shows of the act mustn't come from the hidden paper.
