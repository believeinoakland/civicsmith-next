The page Money trail doesn't let a member set a proposed figure aside without a reason. Read in the code on 31 December 2026; nothing was run.

What goes wrong: `inTheTrail` in packages/ui/subjects/src/money-figures.ts (at 3905f7837d) leaves the reason of `set_aside_money_proposal` to the shell, which refuses an empty one ("screen.shell.reason-needed", packages/ui/shell/src/acts.ts). `b386fv` promises "with a reason if they wish", and `setAsideMoneyProposal` of substrate/money takes `null` for no reason given.

To mend: a field for why that may be left empty, as on the page Power.
