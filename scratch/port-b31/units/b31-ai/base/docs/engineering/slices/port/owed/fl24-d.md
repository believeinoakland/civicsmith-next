# `fl24-d`: four faults that `ui/projects` found in what it stands on, and one that `ui/question` found

## Met

- `substrate/ties` `readTheme`: `n59dfs6yy`. It answers what was taken out of a theme and the hunches rejected, with who, when and why (`takenOut`). Themes lists them under "Taken out", which `ui-projects.md` has among what is owed.
- `kernel/authority` `participants`: `nwst7cwaf`. It answers, to a project's owners alone, the change of owners that waits on each member, with who has acted and who is awaited (`ownership`). Project shows it on the member's row to every owner, offers the act only to those it waits for, and lets one of two owners vote on their own removal, which no screen offered.
- `slice/project-stances` `drawOn`: `n6818t4c7`. Its comment says that asking a question in a project doesn't draw on it, and that a screen offers this act once it is asked, as Project does.
- `slice/project-journal` `projectsTimeline`: `n1rd8y401`. Its contract names the kinds of its items (`ProjectsLaneKind`), and `edge/words` binds the words it had for them to that type.
- `slice/project-stances` `readStance`: `n2jeczfyq`. It answers, as `axes`, what sets each letter of the project's own reading and what each leg carries there, as `strengthOf` of `slice/question-reading` does of the team's, by `axesRead` of that package.

## Must act

- `substrate/ties` `readTheme`, `withdrawFromTheme` -> none: `readTheme` answers one thing more, which `ui/projects` shows in this pull request; `ui/find`, `ui/document` and `app/plane` read what they read before.
- `kernel/authority` `Participant`, `participants` -> none: `ui/projects` alone shows a change that waits, and does so in this pull request.
- `slice/project-stances` `drawOn` -> none: only its comment changed, to what the screens do already.
- `slice/project-stances` `readStance` -> `ui/question`: where the project reads another grade than the team, give what sets it from `axes` of the `readStance` it asks already, in place of saying that it isn't told: `axes[axis].setBy` and `axes[axis].legs` have the shape of the team's (`StrengthShown.axes`), so `weakestOn`, `unratedOn` and `axisShown` take `{ ...read, axes }`. It is `null` where the version can't be read, and a leg kept from the member is left out, which `reading.withheld` says.
- `slice/question-reading` `axesRead` -> none: it is new, and `slice/project-stances` calls it in this pull request.
- `slice/project-journal` `projectsTimeline` -> none: the kinds are those it always gave.
