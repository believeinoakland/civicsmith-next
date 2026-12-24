# What the mend of `slice/looks` leaves for others

What a look took from a document or a register's import goes with it, and is withheld while the document is out of use.

## Met
- `slice/looks`: when a register's import is expunged, cut back the address asked of the register (s-registers): `forgetLookWords` takes it out whole; `slice/registers` has still to call it.
- `slice/looks`: the words of each name looked up go with an expunging or a purge of the document (p10-acquire).

## Owes
- `slice/looks`: a reference or a taken address recorded before this change names no source, so it stays where it was; a migration may not change an append-only table's rows. No installation holds such a row. One that did would expunge a reference by its look (`expungeWords`).

## Must act

- `slice/looks` `forgetLookWords` -> `slice/registers`: call it in the transaction of `expungeRegisterWords` for an import, with the import's id, the ground, the member and the hold's answer, and undo the act where it refuses.
- `slice/looks` `SubjectSeen`, `ResultSeen`, `Look` -> `slice/steps`: an address may read `null`, and with `withheld` while the document it was taken from is out of use, as may a reference; never say of one withheld that it was expunged.
- `slice/looks` * -> none: `app/plane` is brought into step here, and the other items promise the same to those who use them.
