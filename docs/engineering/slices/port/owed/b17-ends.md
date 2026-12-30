# `b17-ends`: when an adoption ends, and by which section a law imposes

The flaw notices `npv72r13j` and `ntzp06hcb`.

## For the canon

- New, under `5zrp9d`, "An adoption ends with the act that made it": an adoption made by a held norm ends on the day on which that norm, or the section of it that adopts, was repealed, or after its last day where one is stated. What was done before that day is held to the adopted norm as before. A repeal that puts another edition or standard in its place ends the one adoption, and the other begins on its own day. Where a sign of an end doesn't settle it, whether the adoption still holds is undetermined from that sign on: the act was amended, moved, displaced, or a later version of it may have begun, even where a last day is stated for the old one; its end has no certain day; the same body adopted another edition later; or a later event reversed or amended the vote by which it was made. That no end is stated is no sign.
- To `m1nrdd`: it binds by the section that imposes, on the days on which that section was in force, and not after its repeal though the law stands. Where the section isn't recorded, it is found by the passage cited. Where that section was displaced by another law or amended, or a later version of the law may have begun, or it can't be told whether it stood, that is undetermined, since the new text may impose it still. Where no recorded section holds the passage cited, any change of a part of the law since leaves it undetermined. An incorporation holds by its section in the same way.
- To `ajxk3v`: also where it can't be told whether an adoption had ended.
- To `qseccr`: an adoption that had ended decides nothing, and where it can't be told whether the one that started last had ended, the edition is undetermined.

## Must act

- `substrate/norm-binding` `BindingTurnsOn` -> `slice/norm-answers`: name among the papers of a rule (`ruleDocuments`) those of each of `provisions`, at its path, and for `null` those of every part of that norm; `laws` holds the adopting acts too now, whose own papers so come in by themselves.
- `substrate/norm-binding` `BindingTurnsOn` -> `slice/determinations`: pin `provisions` beside `laws`, compare them by norm and path, and take what bounds each; until then a repeal of the section alone stirs a held determination only where it is one of the whole law.
- `substrate/norm-binding` `BindingChanged` -> `slice/determinations`: hear each of an adoption's `norms`, and not the first alone (`src/moves.ts`): those named last are other editions, whose own adoption may have ended by this one.
- `substrate/norm-binding` `bindingTurnsOn` -> `slice/success-records`: let `bindingRests` take each of `provisions` at its path in place of the whole law.
- `substrate/norm-binding` `bindingTurnsOn` -> `slice/case-checks`: a check held from before lacks the adopting acts among its norms, so it is void once or read anew.
- `substrate/norm-binding` * -> none: whoever asks `binds`, `daysToAsk` or `whomItBinds` anew has the new answer by itself.
- `substrate/norms` `versionInForce` -> none: it answers `ended` beside what it did, and refuses a portion only to who names one.
- `substrate/norms` `VersionInForce` -> none: the same.
- `substrate/norms` `inForceTurns` -> none: it gives more days, which whoever asks on each of them needs no change for.
- `substrate/standards` * -> none: the new reason has its words, and a page shows it as it does the others.
