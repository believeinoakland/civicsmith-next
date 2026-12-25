# `ns-1`: how a norm stands, and the when an event gives, where no call asks

## Met

- `substrate/norms`, `normOf` (flaw notice `n9b2p9a74`), and with it what [`ds-1.md`](ds-1.md) says is still owed of it: `normHeld` tells, with no call's context, a norm's kind, who declared it, the documents its text is in, the norm that supersedes it and whether its end has come.
- `substrate/time`: `eventDateHeld` tells the when an event gives so too, since a norm's end may be an event.

## Awaited before the landing

- A read of `kernel/record`, with no call's context, of whether the record holds a bundle live. The flaw notice `ng382tvjs`, on `purgedBundle`, asks for it. Until it is there, `normHeld` and `eventDateHeld` count a document that a gated deletion or an expunging took, and a purged one once a copy is put back, so their promises aren't kept and this unit doesn't land. With it, the `NO_SIGHT` branch of `sees` in `src/state.ts` of both packages asks that read in place of `purgedBundle`, and the two contracts say that a document no longer held counts for nothing.

## For the landing of `slice/following`

- `src/policies.ts` takes `normHeld` in place of `normOf` and `versionInForce` under `OF_THE_TEAM`, and that context goes. `documents` stand in the order of the text's passages, so the first from a public address is the one it takes today. Where a policy was repealed before it began, `ended` is already `true` before its start.

## Must act

- `substrate/norms` `normHeld`, `NormHeld` -> none: new; `slice/following`, whose code is on claude/w8-following and not on `main`, takes it up as its family lands.
- `substrate/time` `eventDateHeld` -> none: new, and `substrate/norms` takes it up here.
