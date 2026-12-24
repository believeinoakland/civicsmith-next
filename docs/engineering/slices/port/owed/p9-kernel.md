# p9-kernel

Faults 7, 11, 15 (authority, instance, provenance), 22, 24 and the kernel's part of 8 (harvest map §6 item 483).

## Owed by others

- `slice/docket` and `slice/case-signing`, in their code: call `dropCarried` of `slice/publication` for each file they carried, where an entry or an edition is refused, withdrawn or stopped for good, after abandoning its open uploads. `main` has the act.
- `slice/action`, which keeps the litigation holds: read `authorityWordsExpungedUnderHold`, as the other packages' feeds, and tell the hold's placer and the administrators. Nobody reads it yet.
- `ui/shell` and the project screens, when built: offer `expungeWords` beside each reason or comment that has `words`, and say "Removed for good" where it reads `expunged`.
- `slice/projects`: its consumer `project-cascades`, promised in its contract and not built yet, is all that flags what a hidden project keeps when what it cites is retired by somebody who may not see it. `main` has the feed and its replay (`cascadesSetOff`, `replayCascade`).

## For the canon

- `gse9ge`, a sentence at its end (harvest map §6 item 276 (3); `m3nb22`, `ba1qzw`): "A citation in work the caller may not see does not refuse it, since the refusal would disclose that work: the caller is told nothing of it, and what cites the item is flagged to be looked at again."

## Must act

- `kernel/authority` * -> none: the reasons and comments of a project's history, marks, requests and leaving can read `null`, each beside a new field `words`, and nobody reads them yet; `expungeWords`, `registerDemandKinds` and the feed are new; the rest is only which weight an act publishes, `declareExpertise` as terminal, and that a name in `words` is of one request to leave alone.
- `kernel/instance` * -> none: four settings are published as reversible, as they were enforced.
- `kernel/provenance` * -> none: `determineAuthority` is published as reversible, as it was enforced.
- `kernel/store` * -> none: `slice/export` reads `moves` here; `deleteUnnamedFile` is new, and the comments that name it promise the same as before.
- `kernel/record` * -> none: `changeState`, `promote` and `deleteBundle` keep their types; a retirement is now refused for a citer in a project the caller sees too, by the code its callers already handle, and nobody reads the `unreached` of a deletion. `registerEveryProjectReader` is new, and `app/plane` calls it here, and `tools/world` fills it; an older test world needs it only where a caller who sees every project retires, deletes or audits with a package of the projects' scope bound.
