# claude/sm-b15-aside-beneath: where it meets the two branches it lands with
- claude/sm-b15-duty-days: packages/substrate/obligations/contract.ts alone (here one line, the comment of `openObligationsProposals`; there the acts on a duty's days). In obligations this branch else touches src/proposals.ts only. It merges without conflict (git merge-tree, 30 December).
- claude/sm-b15-small: packages/substrate/money/contract.ts alone (here one line, the comment of `openMoneyProposals`). Merges without conflict. This branch leaves the contract 5 bytes shorter.
- found/civil-time, calendar, obligation-forms: not touched.
- Bytes: money 99,966; time 99,974; slice/contradiction 99,984.
- For part 3c: `openThemeProposals` of substrate/ties (`open_theme_proposals`), with `themeName` beside the proposal.
