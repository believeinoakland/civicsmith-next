# `fl22-a`: a flow's current definition is answered at once

## Met

- `substrate/calendar`: of [`w14-action.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/w14-action/docs/engineering/slices/port/owed/w14-action.md), "Owed by others", "nothing answers at once which stages a flow has": `progressionOf(calendar, key)` answers the current `Definition`, or refuses `progression_unknown`, and may be asked within an open transaction. A text too long to be asked for is refused the same, there and wherever the package looks a flow up, and `declareProgression` refuses it for a key (`arguments_malformed`); before, both threw.

## Owed by others

- `slice/action-dates`, by whoever lands `claude/w14-action-dates`: `NO_FLOW`'s like goes there too, as it has in `slice/action`. `ActionDatesStart` has the calendar already. Lines are of that branch as it stood on 26 December 2026.
  - `src/proposals.ts`, line 4: `call` leaves the import. Line 20: `progressionOf` in place of `readProgression`.
  - Lines 34 to 47: `Flows` and `flowsOf` go, with their comments.
  - `judged`, line 62: the parameter `flows` goes. Lines 94 to 96 become:

    ```ts
    const flow = progressionOf(state.given.calendar, progression);
    if (!flow.ok) return refuse("progression_unknown", inField("progression"));
    if (!flow.value.stages.some(({ key }) => key === stage)) return refuse("stage_unknown", inField("stage"));
    ```
  - `proposeRun`, line 150, `openRun`, lines 192 to 196, `acceptRun`, lines 262 and 263, and `setAsideRun`, lines 325 and 326, go; and `flows` on lines 152, 200, 268 and 332.
  - `CLAUDE.md`, line 45: the last sentence, on a flow read before the transaction, goes.
  - Its page `w14-action-dates.md`, line 19: the point on `substrate/calendar` goes.

## Owes

- `substrate/calendar` `readProgression`: a definition whose basis cites a document that the call may not see is shown with that basis, where the package's search leaves it out. It was so before, and this unit was to leave the op as it is: flaw notice `naaxp5a7b`.

## Must act

- `substrate/calendar` `progressionOf` -> none: new; `slice/action` and `slice/action-dates` call it with their own code. They read only the stages' keys. Whoever comes to show the basis asks the record first whether the call may see the document it cites, as the item says.
