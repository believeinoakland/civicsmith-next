# The weights of the substrate's acts, and a followed event's zone and place

## For the canon

- `ui/shell`, `edge/words`: `w872jp` says that "A button without a mark does something the member can undo". That is false of an act with no rung (`fxwaxk`): an observation, for one, can't be undone. Its last sentence would read: "A button without a mark does something the member can undo, or an act that carries no rung."

## Must act

- `substrate/analysis` * -> none: the comments say each act's rung or ground; `acceptCalculation`, `adoptBinding` and `acceptAnalysisProposal` take a reason, and no other package calls them.
- `substrate/contracts` * -> none: the comments say each act's rung or ground; `recordContract` takes a reason, and no other package's code calls it.
- `substrate/entities` * -> none: the comments say each act's rung or ground; no argument changes.
- `substrate/judgments` * -> none: as above; `registerProceeding` takes a reason, and no other package calls it.
- `substrate/money` * -> none: as above; `createSet` and `acceptMoneyProposal` take a reason and `MoneySet` gives it, and no other package uses them.
- `substrate/norms` * -> none: the comments say each act's rung or ground; no argument changes.
- `substrate/obligations` * -> none: as above.
- `substrate/organisations` * -> none: as above; `defineCheck` takes a reason, and no other package calls it.
- `substrate/ties` * -> none: the comments say each act's rung or ground; no argument changes.
- `substrate/time` * -> none: as above; `aliasAct` and `placeInStage` take a reason, and no other package's code calls them. `importSourceRows` no longer tells an event as moved where only the team's zone changed, and follows the place a row states, with the same arguments and answer.
