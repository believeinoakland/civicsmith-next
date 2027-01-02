A new Civicsmith learns which team it is as its founder claims it (notice `naabq7n28`). Until now nothing outside the tests recorded the team, so a claimed copy read as not set up for good, and could sign no case and no complete copy.

The founder's claim now records the short name chosen at the install (`STORE_NAME`) as the team, in the claim's own transaction. A claim that fails records nothing. A start or an update never records it (`462r48`), and a recorded team never changes (`km2fmf`).

Decisions, each with its tradeoff:
- **In the claim, not at the first start.** A copy waiting for a team's record to be put back has to hold nothing. Against: until it is claimed, a copy can't say which team it is.
- **By a seam.** `kernel/members` offers `registerFoundingAct`, `kernel/instance` offers `recordTeamAtClaim`, and `app/plane` joins them. Neither kernel package imports the other, and there is no moment at which a copy is claimed and its team isn't recorded. Against: two more contract items. Calling the op after the claim needs none, but a stop between the two would leave the team unrecorded.
- **`record_team` stays,** for an administrator of a copy claimed before this. Against: no screen offers it; none is installed anywhere.
- **The name is read at every start** by the grammar of a team's short name, which is the same as that of a store's name, so nothing that started before is refused.

The tests no longer record the team by hand. New cases: `claimed-team` in `kernel/instance` and `app/plane`, `founding-act` in `kernel/members`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
