focusOf in every project's scope (nqfe2g4ne)

- Order: where the hold is, each team-wide scope, then every project's scope (registerEveryProjectReader), first that holds it.
- Who looks there: a team-wide package's hold alone. A hold opened on a project keeps to that project, as onProject
  promises; one not opened reaches nothing. slice/project-stances asks through such a hold and reads bundle_unknown as
  "nobody may be told": were it to answer another project, thingsSeen would tell "gone" of a hidden project's bundle and
  openToAll would call it open to all.
- Callers through a team-wide hold: slice/network (asks only of records of team-wide feeds; a purged one is still
  bundle_unknown, so no list names another project); intake/capture (asks of a document, team-wide); slice/watches
  (chooses what the hold is asked of, tells no member); slice/litigation-holds (the check itself).
- Cost: one statement by primary keys for each project, stopping at the first; all projects only for an id held nowhere
  or purged. Nothing is asked of projects for what is team-wide.
- In more than one scope: ids are unique in an instance (bj5zn3), so one place holds it; the first is answered.
- Purged: bundle_unknown. Removed by a gated deletion, or expunged in part or whole: its project, whatever its type.
- Projects unreadable (none registered while a project-scoped package is bound, or it throws): focus_unknown. No
  project-scoped package bound: there is no such scope, bundle_unknown.
