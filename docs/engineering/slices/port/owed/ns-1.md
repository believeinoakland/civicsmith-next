# `ns-1`: how a norm stands, and the when an event gives, where no call asks

## Met

- `substrate/norms`, `normOf` (flaw notice `n9b2p9a74`), and with it what [`ds-1.md`](ds-1.md) says is still owed of it: `normHeld` tells, with no call's context, a norm's kind, who declared it, the documents its text is in, the norm that supersedes it and whether its end has come.
- `substrate/time`: `eventDateHeld` tells the when an event gives so too, since a norm's end may be an event.

## For the landing of `slice/following`

- `src/policies.ts` takes `normHeld` in place of `normOf` and `versionInForce` under `OF_THE_TEAM`, and that context goes. `documents` stand in id order, no longer in the order of the text's passages, and leave out a purged one; one that a gated deletion took is among them still. Where a policy was repealed before it began, `ended` is already `true` before its start.

## Must act

- `substrate/norms` `normHeld`, `NormHeld` -> none: new; `slice/following`, whose code is on claude/w8-following and not on `main`, takes it up as its family lands.
- `substrate/time` `eventDateHeld` -> none: new, and `substrate/norms` takes it up here.
