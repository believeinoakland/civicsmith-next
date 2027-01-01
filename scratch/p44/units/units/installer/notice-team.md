A new Civicsmith never learns which team it is: nothing outside the tests calls `record_team`. Read in the code of `main` at 8d38fa494 on 30 December 2026; nothing was run.

What goes wrong: `recordTeam` of `kernel/instance` is the only writer of the recorded team. No screen has it (`packages/ui`: no `record_team`), and the installation's own acts in `packages/app/plane/src/compose.ts:3266-3273` are the one-time password and the profiles alone. The tests call the op by hand (`test/workers/program.cases.ts:84`, `packages/e2e/journeys/test/walks.ts:20`), so none of them shows it.

Example: a founder installs `harbor-watch`, claims it and names the team. The front page still says that this Civicsmith isn't set up (`packages/ui/entry/src/front.ts:285`), and a case or a complete copy can't be signed: `team_unrecorded` (`slice/public-read`, `slice/export`, `slice/network`).

What it breaks: `km2fmf`, `xvg0vd`, `48g26k`, `y3cawk`.

What to do: the claim of a new copy records `STORE_NAME`, the short name chosen at the install, as the team, once and in the same act. Not at the first start: a copy that a team's record is to be put back into has to hold nothing. An update never does it (`462r48`). The tests then no longer call the op by hand.
