# `six-owed-import`: what `slice/filings` needs of `slice/import`

`slice/import` gains `registerPublisherWordsCopied`, with its types `PublisherWordsCopied` and `CopiesLeft`, and `workNamed`. Its contract is 62,848 bytes, which was 58,382.

## Met

- `slice/import`, of `six-filings-contracts.md`, "Owed by others", and as named in `six-names-2.md`: `registerPublisherWordsCopied` and `workNamed`. The code of `slice/filings` waits for neither any longer.

## Decided

- `slice/import`: a slot filled twice under one package's name is refused by the code there is, `import_slot_filled`.
- `slice/import`: whether a litigation hold keeps what is held here is asked before any copy is emptied, so that no file goes for an act that is then refused. *Tradeoff:* the hold is asked twice. Of what is gone here already it is not asked, since nothing here is left to keep, so an act that stopped midway is finished whatever hold was placed since; each package still asks of its own copies.
- `slice/import`: an edition is removed only if its id is among those that every package was asked of. Where it went and came in again meanwhile, all begins anew. *Tradeoff:* the packages are asked again.
- `slice/import`: once an edition or a publisher's words are gone, the act is answered as done, and `copiesLeft` tells, by package, what a hold keeps, or that the package failed. So a refusal always means that this act removed nothing here, and `stillFiled` holds only documents. Every package is asked, though one before it refuses or throws. *Tradeoff:* a defect of a package is told as copies that may be left, and is not thrown.
- `slice/import`: the history keeps which documents were filed from an edition that went, for this package alone, so that the act given again tells those still filed, also where its first answer never came. It answers `edition_expunged` once no copy and no document is left. *Tradeoff:* another member's act on an edition gone already is answered as done while something is left, and leaves no line of its own in the history.
- `slice/import`: an edition brought in again after it went has another id, so each package is asked by the id of every edition of that number. *Tradeoff:* an asking more, for what is mostly gone already.
- `slice/import`: of an edition gone already, a ground or a reason that is malformed is refused before `edition_expunged` is answered, since the act still empties copies.

## Must act

- `slice/import` `registerPublisherWordsCopied`, `PublisherWordsCopied`, `CopiesLeft`, `workNamed` -> none: they are new, for `slice/filings`, which has no code yet and takes them with its own. Its `CLAUDE.md` says that it has them.
- `slice/import` `expungeImported` -> none: its answer has a field more, `copiesLeft`, empty while no package is registered. It also answers otherwise, with no package registered, for an edition gone already: as done, with the documents, while any filed from it is still held; and a malformed ground or reason is refused first. Its users are the tests of `slice/import-arrivals`, which rest on none of this, and those of `slice/import-lens`, where the one that reads the whole answer has the new field, in this same merge.
- `slice/import` `ImportSlotFilled` -> none: it says more, by the code it had. `acceptedWork` promises what it did.
