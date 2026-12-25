# `ns-1`: how a norm stands, and the when an event gives, where no call asks

## Met

- `substrate/norms`, `normOf` (flaw notice `n9b2p9a74`), and with it what [`ds-1.md`](ds-1.md) says is still owed of it: `normHeld` tells, with no call's context, a norm's kind, who declared it, the documents its text is in, the norm that supersedes it and whether its end has come.
- `substrate/time`: `eventDateHeld` tells the when an event gives so too, since a norm's end may be an event.
- `kernel/record`, `purgedBundle` (flaw notice `ng382tvjs`): `bundleHeld` tells, with no call's context, whether a bundle is held live, and `normHeld` and `eventDateHeld` count a document by it. One deleted, expunged or purged counts for nothing in either, in a copy put back too.
- `substrate/norms`, `versionInForce` and with it `normHeld`: an end at an event known only by its latest day ("by 30 June") excludes the days after it, a repeal's too, which was read as an event with no date. Until that day the answer is undetermined, whatever another stated end or a known-through record says.

## For the landing of `slice/following`

- `src/policies.ts` takes `normHeld` in place of `normOf` and `versionInForce` under `OF_THE_TEAM`, and that context goes. `documents` stand in the order of the text's passages, so the first from a public address is the one it takes today. Where a policy was repealed before it began, `ended` is already `true` before its start.

## Must act

- `kernel/record` `bundleHeld` -> none: new, and `substrate/norms` and `substrate/time` take it up here.
- `substrate/norms` `normHeld`, `NormHeld` -> none: new; `slice/following`, whose code is on claude/w8-following and not on `main`, takes it up as its family lands.
- `substrate/time` `eventDateHeld` -> none: new, and `substrate/norms` takes it up here.
