# p9-slices

Faults 2, 8, 12, 15 (bias, case-drafts, operations), 19 and the published files' part of 22 (harvest map §6 item 483), landed with `p9-kernel`.

## Met

- `slice/network`, "Count work kept as rows": steps and drafts are counted; actions and preparing a case are left (below).
- `slice/case-drafts`, "`draftsResting` reads the draft as it stands".

## Owed by others

- `slice/action` and `slice/case-preparation`, in their code: offer what members worked on, as `stepsChangedAfter` and `draftsWorkedAfter` do, and give it to `slice/network` (`NetworkStart.worked`), which takes a reader for each. The rows they answer from travel in an export (for administrators alone where they name a hidden project), or a week not sealed yet as a copy is made loses that work once it is put back. `main` has the two readers and the form (`RowsWorked`).
- `substrate/entities`, in its contract and code: keep the document or project an entity was registered from (`createEntity` takes none, though `substrate/organisations` registers people proposed from a passage), and answer whether a call may see it. Until then every member may see every entity (`entityOf`), so the reader `app/plane` gives `slice/looks` (`registerEntityReader`) and `Eyes.entity` of `slice/steps` show a look that names a person registered from a document its viewer may not see, against `jkjtqp`.
- `slice/docket` and `slice/case-signing`, in their code: `dropCarried`, as `p9-kernel.md` says.

## Must act

- `slice/export` * -> none: `slice/restore` and `tool/team-copy` are brought into step here; `moved` and `unsettled` are new.
- `slice/looks` * -> none: `registerEntityReader` is new, and `app/plane` fills it here; until it is filled a look that names an entity is withheld, as before, so an older test world needs it only where a look names one.
- `slice/steps` * -> none: `app/plane` gives `entities` here; what `stepsChangedAfter` tells travels in an export, for administrators alone, and nobody reads it yet but `slice/network`.
- `slice/network` * -> none: `app/plane` gives `worked` here.
- `slice/case-drafts` * -> none: `draftsWorkedAfter` is new, and its rows travel; `draftsResting` counts proposals too; `grantReview` is published as reversible, as it was enforced, and still opens the full dialog.
- `slice/publication` * -> none: `dropCarried` is new, and the comments that name it promise the same to who carries today; `slice/docket` calls it once written anew.
- `slice/bias` * -> none: two acts are published as reversible, as they were enforced; `acceptStatements` stays reasoned and now takes the reason, which the set's history shows, and no screen calls it yet.
- `slice/operations` * -> none: two acts are published as reversible, as they were enforced.
- `tool/team-copy` * -> none: the program takes again a table whose rows moved while it was read; a word key for it is new, worded here.
