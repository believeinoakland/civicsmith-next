# `fs-safe-views`: `intake/safe-views` has its code, and `intake/file-safety` draws no view

The first of the two jobs of [`fs-contracts.md`](fs-contracts.md), on the drawing [`file-safety.md`](../../splits/file-safety.md) (`qy191a3bt`, item 762). The contract of `intake/safe-views` has 23,136 bytes, that of `intake/file-safety` 91,074. **That is over 90,000:** nothing more goes into it until `claude/fs-file-tools` has landed. The paper of `intake/safe-views` has left `splits/contracts/`.

## Met

- `intake/file-safety`, `claude/fs-safe-views` of `fs-contracts.md`: every point of it, but for those below.
- `n15ayfpy1` (`pv4be6`): the reasons of `releaseHold` and `takeBackRelease` stay with the hold as they are given, and nothing cuts them. One that begins with a web address is refused (`words_malformed`), by `beginsWithAddress` of `kernel/provenance`, and `edge/words` says so.
- `nn2np0016` (`153d8a`): asks nothing; no file safety consumer measures anything.
- `nnsm5g149` (`jz11mv` reworded): asks nothing more; it is the divided entry this job builds.

**Done otherwise than `fs-contracts.md` says, and why:**

1. *`edge/words` has one vocabulary, `safe-views`,* where file safety had two (`file-safety` and `file-safety.no-view`): `encrypted` and `too_large` mean one thing alone in the new package. No screen says anything else than before.
2. *A view whose file turns out to be of another kind as it is made is taken for one of other bytes,* since the same bytes are always of one kind. Before, it was drawn as a picture, and an altered file over 50 MB would have been called too large for good.
3. *A derived file put while the same one was being removed is found missing in either order.* Before, a view was made again only where it was kept before the removal had answered; where the removal answered first, the view was kept with no bytes under it. A row of `derived_file` says so with `loose_from` 0. File safety's copies had the same fault, and have the same mend; no table changes its shape.
4. *After the kind of a file was read, it is asked for again before its view is begun,* so that no view is begun for a document expunged or limited meanwhile.

## Owed by others

- `intake/inbox`, the three comments of its contract that `fs-contracts.md` lists (lines 206, 248, 709 and 710 there): "`intake/file-safety`" becomes "`intake/safe-views`", the next time that contract is opened. The type of its forgetter and its reader fit as they are.
- `intake/withholding`, a comment of its contract, likewise: `registerDocumentForgetter` names "`intake/file-safety` its notes, views and copies"; the views are `intake/safe-views`'.
- The tests' worlds that start file safety: nothing. Each type-checks as it stands.

## Owes

- `intake/file-safety`, by `claude/fs-file-tools`: `n3dq9nmbv` stays open for it. Where its paper has words that `main` has otherwise, `main` holds: `WordsMalformed`, and the plumbing named above.

## Must act

- `intake/file-safety` * -> none: the views moved to `intake/safe-views`, and `app/plane`, `edge/words` and `ui/intake` take them from there in this pull request. `ui/settings` uses none of them. The start takes what it took. A reason that begins with a web address is refused by a code that both acts had.
- `app/plane` * -> none: a comment names the package that answers `safe_view`.
