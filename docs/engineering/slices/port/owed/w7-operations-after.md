# `w7-operations-after`: a sweep read by its id, a project's own slate, and the screen that shows them

The last step of the family of `slice/operations`. The paper of `slice/sweeps` has left `splits/contracts/`.

## Met

- `slice/sweeps`: the fifth step of "In what order" of [`w7-operations-contracts.md`](w7-operations-contracts.md): `readSweep`, for a member's session and the assistant, a hidden sweep and an absent one answering alike; and `dueSlate` takes a project, `null` for any.
- `ui/intake`: gives `due_slate` the project whose slate is shown, or `null` on the team's pages, and picks nothing out by itself. One watched address, request or sweep is read by its id (`read_watch`, `read_named_request`, `read_sweep`), whether it was opened from a list or by its address; before, it was looked for in the pages of its list. That fetching is paused stands at the top of each, a sweep that never ran among them, as its looks or runs tell it; where those can't be read, their own part says so.
- `edge/words`: `act_unknown` names watched addresses and sweeps too, and two sentences on turning pages to find one are gone.
- `ui/intake`, item 716: no act that removes a whole watch, request or sweep is offered, so neither the documents it brought in nor the log of looks is spoken of there.

## Must act

- `slice/sweeps` `dueSlate` -> none: it takes a project more, and `ui/intake`, its one user, gives it here.
- `slice/sweeps` * -> none: `readSweep` is new, and `ui/intake` uses it here. The other items promise what they did.
