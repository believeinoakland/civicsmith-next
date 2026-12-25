# w4-capture-users-intake: file safety, sources, acquisition, content and registers take the handles of capture's pieces

`intake/file-safety`, `intake/sources`, `intake/acquisition`, `slice/content` and `slice/registers`, with their tests' worlds.

## Met

From `w4-capture-contracts.md`, "Owed by others":

- `intake/file-safety`: takes `withholding`. Its `keeping` waits for capture's code.
- `intake/sources`: takes `gathering` and `withholding`.
- `intake/acquisition`: takes `reviewing` and `withholding`.
- `slice/content`: takes `reviewing` and `withholding`.
- `slice/registers`: takes `gathering`, `reviewing` and `withholding`. What `giveWayToCopy` may newly refuse waits for capture's code.

Two handles that page names aren't in a start, since nothing would read them: `archiveEntries` (`intake/file-safety`, `slice/content`) and `heldDocument` (`intake/sources`) are ops, called through `kernel/ops`. Each package names in its declaration the one that has the op.

From `w4-capture-starts.md`, "Owes": the steps for these five, of the 13 left. From `w4-capture-users-watch.md`, "Owed by others": `slice/registers`' world gives `slice/operations` and `slice/following` the right handles.

## Owed by others

- `slice/case-drafts`, `slice/contradiction`, `slice/docket`, `slice/find`, `slice/import`, `slice/inquiry`, `slice/steps`: their worlds start file safety, acquisition, content and (but for `slice/find`) sources, and don't take the starter yet. Until each does, in its own unit, it gives `capturing` for the new handles there: `gathering: capturing`, `reviewing: capturing`, `withholding: capturing`. That unit puts the right handles in their place.

## Must act

- `intake/file-safety` `FileSafetyStart`, `startFileSafety` -> none: the composition root and every world that starts it are in step.
- `intake/file-safety` * -> none: the comments name the package that has `whoMayOpen` and `openToTeam` now.
- `intake/sources` `SourcesStart`, `startSources` -> none: the composition root and every world that starts it are in step.
- `intake/sources` * -> none: the comments name the packages that have what they speak of now.
- `intake/acquisition` `AcquisitionStart`, `startAcquisition` -> none: the composition root and every world that starts it are in step.
- `intake/acquisition` * -> none: the comments name the packages that have `linksOf` and `registerDocumentForgetter` now.
- `slice/content` `ContentStart`, `startContent` -> none: the composition root and every world that starts it are in step.
- `slice/content` * -> none: the comments name the package that has `expungeDocument` and `registerDocumentForgetter` now.
- `slice/registers` `RegistersStart`, `startRegisters` -> none: the composition root and its own tests' world start it, and both are in step.
- `slice/registers` * -> none: the comments name the package that expunges documents and limits them now.
