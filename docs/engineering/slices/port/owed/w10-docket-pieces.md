# `w10-docket-pieces`: the ground of `slice/docket`, `slice/docket-inbox` and `slice/docket-signing`

The three papers are the three contracts now, and nothing of the old docket is left. What each piece must do is on [`w10-docket-contracts.md`](w10-docket-contracts.md); here is only what was worded anew as the papers became contracts, and for whom. Every item of another package that the three import or name was looked up, and is there under that name.

## Owes

For whoever writes the three pieces:

- `slice/docket`, `slice/docket-inbox`, `slice/docket-signing`: a member's reason that nothing could cut later is refused as `text_malformed` where it begins with a web address, by `beginsWithAddress` of `kernel/provenance` (`pv4be6`; items [769](../../../../harvest/rulings/769.md) (e), [790](../../../../harvest/rulings/790.md)). It is the reason of `expungeFromDocket`, of `expungeFromDocketInbox` and of `expungeReasons`; and, in `slice/docket-signing`, the published reason of a receipt, of standing granted or withdrawn, of a taking back, of a withdrawal and of a deletion, refused by `prepareEntry` and so before anything is signed. Every other reason of the three can be expunged, and is taken as it is; so is what a disclosure or a filing says. `TextMalformed` of `slice/docket` says it for all three.
- `slice/docket`: `carry` of `slice/renditions` answers of two files that no case carries them, neither whole nor as a copy: the file kept of a register (`register_extract`) and an archive that may not travel (`cannot`, `archive`). The paper had no bar for them. Each is `copy_impossible`.
- `slice/docket-signing`: a document that no edition concerned states, and that is there only in an archive carried with something else, is deleted by the archive's digest, as `document_deletion` of `slice/public-docket` has it. `DeletedWhat` left that out, though the To-do on published material is raised for such an archive too.
- `slice/docket-signing`: `signingExpungedUnderHold` names no placing any more. It named one for the reason of a home address left visible, which is gone (item [756](../../../../harvest/rulings/756.md)), and nothing could give it.
- `slice/docket-signing`: `a74mwp` is cited at the contract's head in the one form that citations have.
- Each piece: `src/later.ts` stands for what isn't written, and goes with the last of it. The declaration, the constants, the id kinds and the readings are bound, the readings with no table yet. `dependsOn` in `src/declare.ts` is by the handles the start is given: whoever calls another package's op adds it. A piece with tests gets `test/tsconfig.json`, `turbo.json`, and `test` in its place in the root's `tsconfig.json`.

## Owed by others

For `claude/w10-docket-family`:

- `edge/words`: the sentence of `text_malformed` in the three says that a reason may not begin with a web address.
- `slice/contradiction`, on `main` since this branch began: a side says one thing more (`standing`). `slice/docket-signing` takes nothing of it, and only its type check meets it.
- `slice/docket-signing` has no key list until its entry is folded; then `canon package-keys packages/slice/docket-signing`.

## For the canon

- `docs/canon-index/population/rulings/fold-529-w10-docket-2-pieces-WAITS.json`, lines 31 and 56, and the entry `txae3x`, folded from `fold-529-w10-docket-1-inbox.json`: their `document` is a paper that is now the package's own contract, `packages/slice/<piece>/contract.ts`.
- `a74mwp` is cited by `slice/docket-signing` and says "Not yet done" of the published record: it is reworded with `fold-734-court-orders-code-WAITS.json`.

## Must act

- `slice/docket` * -> none: `app/plane`, `edge/words` and `ui/published` are its only users with code beside the other two pieces, and `claude/w10-docket-family` brings them into step in the same pull request, by "Owed by others" of [`w10-docket-contracts.md`](w10-docket-contracts.md).
- `slice/docket-inbox` * -> none: the same three, in the same pull request.
- `slice/docket-signing` * -> none: a new contract; `app/plane` and `edge/words` take it in the same pull request.
