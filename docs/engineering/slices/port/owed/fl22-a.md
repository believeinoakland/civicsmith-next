# `fl22-a`: a flow's current definition is answered at once

## Met

- `substrate/calendar`: of [`w14-action.md`](https://github.com/believeinoakland/civicsmith-next/blob/claude/w14-action/docs/engineering/slices/port/owed/w14-action.md), "Owed by others", "nothing answers at once which stages a flow has": `progressionOf(calendar, key)` answers the current `Definition`, or refuses `progression_unknown`, and may be asked within an open transaction. A text too long to be asked for is refused the same, there and wherever the package looks a flow up, and `declareProgression` refuses it for a key (`arguments_malformed`); before, both threw.

## Owed by others

- `slice/action`, by whoever lands `claude/w14-action`: the stand-in goes, and `changeIn` can take a change of `seeks`. Lines are of that branch as it stood on 26 December 2026.
  - `src/changing.ts`, line 9: `call` leaves the import from `@civicsmith/kernel-ops`; nothing else there uses it. Line 18: `progressionOf` in place of `readProgression`.
  - Lines 82 to 94: `Flows` and `flowsOf` go, with their comments.
  - `seeksOf`, line 114: the parameter `flows` goes. Lines 120 to 122 become:

    ```ts
    const flow = progressionOf(state.given.calendar, progression);
    if (!flow.ok) return refuse("progression_unknown", atField("seeks"));
    if (!flow.value.stages.some(({ key }) => key === stage)) return refuse("stage_unknown", atField("stage"));
    ```

    The bound of the list is judged before it, on line 116, so no more flows are read than a change may name.
  - `changed`, line 146, and `writeChange`, line 250: the parameter `flows` goes, and what is given for it on lines 215 and 254.
  - `changeActionRun`: line 267 goes, and `flows` on line 268.
  - Lines 401 to 403: `NO_FLOW` goes, with its comment, and what is given for it on line 426.
  - `CLAUDE.md`, line 75: the paragraph "A definition of a flow has to be waited for" goes.
  - Its page `w14-action.md`, line 14: the point on `substrate/calendar` goes, since this meets it.
  - `test/workers/replies.cases.ts`, the case of a reply "laid out by the claims the action names, by a member or in an act above", is the one that calls `changeIn`: it then shows a change of `seeks` too. That takes a records request (its action is a request for comment, which seeks nothing) and a flow, declared as `changing.cases.ts` declares `port-meeting`.
- `slice/action-dates`, by whoever lands `claude/w14-action-dates`: the same. `ActionDatesStart` has the calendar already. That branch carries a copy of `slice/action` too, at other lines: the change above holds for whichever copy lands.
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

- `substrate/calendar` `progressionOf` -> none: new; `slice/action` and `slice/action-dates` call it with their own code, which is not on `main`. They read only the stages' keys. Whoever comes to show the basis asks the record first whether the call may see the document it cites, as the item says.
