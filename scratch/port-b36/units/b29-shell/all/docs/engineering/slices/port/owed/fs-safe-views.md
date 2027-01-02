# `fs-safe-views`: `intake/safe-views` has its code, and `intake/file-safety` draws no view

The first of the two jobs of [`fs-contracts.md`](fs-contracts.md), on the drawing [`file-safety.md`](../../splits/file-safety.md) (`qy191a3bt`, item 762). The contract of `intake/safe-views` has 23,498 bytes, that of `intake/file-safety` 91,074. **That is over 90,000:** nothing more goes into it until `claude/fs-file-tools` has landed. The paper of `intake/safe-views` has left `splits/contracts/`.

## Met

- `intake/file-safety`, `claude/fs-safe-views` of `fs-contracts.md`: every point of it, but for those below.
- `n15ayfpy1` (`pv4be6`): the reasons of `releaseHold` and `takeBackRelease` stay with the hold as they are given, and nothing cuts them. One that begins with a web address is refused (`words_malformed`), by `beginsWithAddress` of `kernel/provenance`, and `edge/words` says so.
- `nn2np0016` (`153d8a`): asks nothing; no file safety consumer measures anything.
- `nnsm5g149` (`jz11mv` reworded): asks nothing more; it is the divided entry this job builds.

**Done otherwise than `fs-contracts.md` says, and why:**

1. *`edge/words` has one vocabulary, `safe-views`,* where file safety had two (`file-safety` and `file-safety.no-view`): `encrypted` and `too_large` mean one thing alone in the new package. No screen says anything else than before.
2. *A view whose file turns out to be of another kind as it is made is taken for one of other bytes,* since the same bytes are always of one kind. Before, it was drawn as a picture, and an altered file over 50 MB would have been called too large for good.
3. *A derived file has the name of its view from before it is put, and only after the file was asked for again.* Before, a view of a document expunged while it was drawn was put into storage after the removal, and stood there for an hour; bytes put as the same ones were being removed could be kept as a view that had none, or stay for good with no row that knew of them. Now a removal takes the name from every view that came to have it meanwhile, which is then made again, and a file that may still arrive (`put_until`) is removed once more. An upload that comes to no file is abandoned. File safety's copies had the same faults, but for uploads, and have the same mend: its `derived_file` has the column `put_until` by a second migration.
4. *After the kind of a file was read, it is asked for again before its view is begun,* so that no view is begun for a document expunged or limited meanwhile.
5. *A look tells other bytes in three cases more:* a text longer than a view holds, which was shown unchecked; a file held as a kind that has no view, which was answered as such though a view of it stood; and a file held shorter than it was, which was said to be unavailable. The contract's paragraph on a look says how far that goes: a file of a kind with no view and larger than the most that cells are shown of is not read whole at each look, and the scan of each week finds it.
6. *The bytes of a view stop, in an error, once the call may no longer see the file.* `openOriginal` and `safeCopyBytes` of file safety do so too.

## Owed by others

- `intake/inbox`, the three comments of its contract that `fs-contracts.md` lists (lines 206, 248, 709 and 710 there): "`intake/file-safety`" becomes "`intake/safe-views`", the next time that contract is opened. The type of its forgetter and its reader fit as they are.
- `intake/withholding`, a comment of its contract, likewise: `registerDocumentForgetter` names "`intake/file-safety` its notes, views and copies"; the views are `intake/safe-views`'.
- `slice/content`, the head of its contract (lines 8 and 9): the files of a document as they came "and the safe view of them" are said to be `intake/file-safety`'s; the view is `intake/safe-views`'.
- `intake/captured-files`, `rawFiles` in its contract: "every other package reads captured bytes through that one, which answers only for a file it has released". It gives them unreleased to `intake/safe-views` (`viewedFiles`), and to no other.
- The tests' worlds that start file safety: nothing. Each type-checks as it stands.

## Owes

- `intake/file-safety`, by `claude/fs-file-tools`: `n3dq9nmbv` stays open for it. Where its paper has words that `main` has otherwise, `main` holds: `WordsMalformed`, and the plumbing named above.

## Must act

- `intake/file-safety` * -> none: the views moved to `intake/safe-views`, and `app/plane`, `edge/words` and `ui/intake` take them from there in this pull request. `ui/settings` uses none of them. The start takes what it took. A reason that begins with a web address is refused by a code that both acts had.
- `app/plane` * -> none: a comment names the package that answers `safe_view`.
