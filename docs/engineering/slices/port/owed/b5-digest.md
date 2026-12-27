# `b5-digest`: the digest of a removed document goes from the receipts of what was made from it

A receipt stated the plain digest of another document: a redacted copy's original, an unpacked file's archive, a page, a register's file. That digest now stands with the document it is of and goes with it (`qx9bnd`), and the receipt says that what it was made from was removed, to whoever may know it (`tnxf4b`, `3d7khy`).

## Met

- `nzxggwxxq` (`kernel/provenance`); `nhdgkdkcr` asks nothing of it.

## Owed by others

- `slice/registers` keeps the digest of an expunged file it was brought from: `nkw8ahdeq`.

## Must act

- `kernel/provenance` `Receipt`, `Hop` -> none: `Receipt.madeFrom` is new, and `Hop.asserts.sha256` may be `null`. No page shows a receipt yet, and what reads one (`slice/case-checks`, `substrate/norms`, `intake/file-safety`) asks no digest of a hop. A page that comes to show one says by `madeFrom` what was removed.
- `kernel/provenance` * -> none: `SourceStated` is new; the rest are comments.
- `intake/withholding` * -> none: a comment.
