# w4-people-users

`substrate/people` is a name: it passes on 39 items of `substrate/organisations`, and its handle as `People`. Its users take their items from it. No code has moved.

## Met

- `slice/export`, `ui/subjects`, `ui/find`, `ui/intake`, `tools/world`, from `w4-organisations-contracts.md`, "Owed by others": the imports, `ExportStart.people` and `peopleOf`; `app/plane` fills `registerBindingReader` and `registerSourceReader` by `substrate/people`. The tests of `substrate/analysis`, `substrate/obligations` and `slice/export` take their items from there. What changes with the code stays owed on that page: the names of the acts, `expunge_people_item` among them, and the words.

## Owes

- `substrate/people`: its code and its own contract. Until then `ORGANISATIONS_PACKAGE`, `ORGANISATIONS_READINGS`, `startOrganisations`, `RegistrationRefused`, `ORGANISATIONS_FIND_FIELDS`, `lineKinds`, `expunge`, `EXPORT_CLASSES`, `linesResting` and `linesOutside` are taken from `substrate/organisations`. These places give organisations' handle as that of people, and are given people's own with the code: `app/plane` (`people` of `startExport`, `registerBindingReader`, `registerSourceReader`), `peopleOf` of `tools/world`, and the tests' worlds of `slice/export` (`full.ts`), `substrate/analysis` and `substrate/obligations` (`support.ts`).
- `substrate/obligations`: takes `Binding` and `BindingReader` from `substrate/organisations`, where they are declared and stay, and not from `substrate/people`, which passes them on and will stand beside obligations. So `move-imports.mjs`, run without `--write`, goes on naming obligations with 3 items: they are not to be moved.

## Must act

- `slice/export` * -> none: `ExportStart` takes `people` too, and all who start export give it in this pull request.
