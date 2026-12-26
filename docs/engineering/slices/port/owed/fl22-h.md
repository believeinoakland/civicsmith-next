# `fl22-h`: a court's order reaches nothing published in `kernel/store`, `kernel/record` and `kernel/record-forms`

## Met

- `kernel/store`, `kernel/record`, `kernel/record-forms`, of `OWED.md`: "Court orders: each still cites the retired `mtb4xp`" (`n2qfkhbnv`, `ne7nsrbde`, `ntzaj0qr3`, `ndmq0sjcq`, `nm7pws44q`, `ne47fm3ct`, `nfgc61zfm`).
- `kernel/store`, `kernel/record`, of [`court-orders.md`](court-orders.md): "`deletePublishedFile` takes an order as its ground". A member may still remove something from the team's own record on a court's order.

## Must act

- `kernel/store` `expunge`, `FilesStand`, `deletePublishedFile`, `deleteUnnamedFile` -> none: no package expunges in the published scope, and the one that calls `deletePublishedFile`, `slice/publication`, gives it `unlawful_to_hold` alone.
- `kernel/store` `GroundIncomplete` -> none: its comment alone says, too, what `deletePublishedFile` refuses with it; `expunge` answers it as before.
- `kernel/record-forms` `EditionsStand` -> none: no package keeps a bundle of the record in the published scope, so none meets the code; `edge/words` lists it as one nobody meets, which still holds.
