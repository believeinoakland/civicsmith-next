# `fl25-j`: screens say that something read in a letter was removed

Since pull request 935 an answer tells, by `removed` or a field ending in `Removed`, that something read in a letter's old file went when a passage was removed from it. The screens dropped that. `removedSaid` of `ui/shell` now says it for all of them, in the words `ui/subjects` had, wherever the answer beneath gives it: `ui/subjects` (its eight screens), `ui/document`, `ui/projects` (missing steps, and the instances counted), `ui/find` (a theme), `ui/settings` and `ui/entry` (who holds an office), and `ui/question` (a rule or a calculation cited, a rule or a duty's times to choose from, and themes), which was on no list. With them `matchRemoved` of a duty's time and `editionsRemoved` of a table, which came with pull request 1006.

`ui/home`, `ui/ai` and `ui/case` show no such answer.

## Owed by others

- `ui/projects`: Themes doesn't say it on `main`. `claude/ui-action` mends that in `src/themes.ts`, by a function of its own; whichever merges second takes `wentFrom` of `src/parts.ts` in its place.
- `ui/action`, on `claude/ui-action`: `src/choosing.ts` asks `holder_at` and doesn't say its `removed`; `events_for` and `norms_in` give each event and rule with `removed` too, to be said where one is shown and not only chosen.
- `ui/matter`: nothing of it was on a pushed branch, so nobody looked; it keeps to rule 11 of "The form every screen package keeps".
- `substrate/time`: `timeline` (`Timeline`, `TimelineItem`) and `event_sequence` (`Sequence`) give no note. Timeline and Proceeding say it by each event read whole; the story on Project dashboard (`ui/projects`), and Case's (`ui/case`) read `timeline` alone and can't.
- `substrate/traverse`: `explore` (`Walked`, `Hop`) gives none, so Explore connections (`ui/find`) and a person's picture (`ui/subjects`) draw what is left as the whole.
- `substrate/money`: `authority_chain` (`AuthorityChain`) gives none, so what authorized a figure is told as the whole.
- `substrate/norms`: `norm_relations_of` (`Relation`) gives none of a link between two rules that went.
- `slice/projects`: `Progress`, `NeedProgress` and `InstanceRead` give none of a step that stands by an older reading; only a step missing or replaced says so (`StageReading.removed`).

## Owes

- `substrate/organisations`: `sector_removed` is asked by no screen, since none shows an organization's sector.
- `ui/subjects`: How this date was worked out says nothing of what `revise_obligation` answers as `removed` when an office's answer is quoted: that is of whoever owes the duty, whom quoting doesn't change.
- `ui/subjects`: no screen of it asks a contract's value or a debt's schedule (`substrate/contracts`), or shows why a duty was proposed (`whyRemoved`), so their notes stand nowhere yet (`n0p6y3j5k`, `n57a1qgpc`, and `n1vfgepd3` in part, `obligations_of` being asked by none either).

## Must act

- `ui/shell` `removedSaid`, `RemovedFrom` -> none: new; the packages above use it here.
