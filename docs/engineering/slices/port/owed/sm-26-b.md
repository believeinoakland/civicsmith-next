# `sm-26-b`: how current a records law is, and what a place calls a kind of action

## Met

- `slice/action-keeping`: "`LawForOffice`, which `action_kinds` answers, gives a records law's name and citation and not what they rest on" (`ui-home.md`; flaw notice `nb711pwe9`).

## Owes

- `found/jurisdictions`: the Oakland Sunshine Ordinance was read in the copy the City published in 2020, and its basis says so; the code as it stands today couldn't be read here (`api.municode.com` isn't reachable).
- `found/jurisdictions`: who may ask under the Public Records Act (`requesters`) isn't reread. Gov. Code § 7920.520 has a new text from 1 January 2027, by which a machine is no "person", though a person may use one.

## Must act

- `slice/action-keeping` `KindShown`, `ActionBrief`, `ActionHeld`, `ActionOutline`, `kindNow` -> `ui/action`: show `label` in place of a kind's key.
- `slice/action-keeping` `LawForOffice`, `kindForOffice` -> `ui/action`: show how current a law offered is, by `bases`.
- `slice/action-keeping` * -> none: comments.
- `slice/action` `KindOffered`, `actionKinds` -> `ui/action`: the same two.
