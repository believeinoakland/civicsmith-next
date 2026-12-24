# What p11-orders leaves for others

2. **Owed by others:**
   - `slice/docket`: its read of what may be published now (`mayPublish` in `docket-split.md`) needs a third reason beside a bar and an order: `unlawfulOver` of `slice/publication`, or it says that a document may go out and `clearEntry` then refuses it (`material_unlawful`). `main` has none of the read.
   - `slice/docket-signing`: the act by which an owner lets a document deleted as unlawful in again. It records the reason, with who and when, where members read it, and only then calls `letInAgain`. Until it is built such a refusal can't be lifted, though its words tell the member that an owner can.
   - `slice/docket-signing`: tell an owner, before they sign an order, of the entries and the other forms it reaches (`EntryForeseen`), and that a redacted copy the team keeps as a document of its own is not reached and has to be named by itself: `intake/capture` knows of which document it is, and `slice/publication` can't.
   - `slice/docket-signing`: pass `brings: null` for a receipt, though the filing has a document, since its text states none.
   - `slice/docket-signing`: a court order's entry that goes without its copy states `archived: null`, or `readDocketEntry` now refuses it. `slice/docket` on `main` does so already, with this change.
   - `slice/case-preparation`: ask `orderOver` and `unlawfulOver` of each document as a case is prepared, and say so then. Until then an owner learns it from `clearEdition`, after signing; nothing wrong is published.
3. **Owes:**
   - `slice/publication`: the same bytes held as another document are found by digest alone. Where only a sealed form of the ordered document was ever published, its plain digest is not known here, nor the secret it is sealed with, so another document with those bytes is not refused.
4. **For the canon:**
   - `mtb4xp`, once Bob has answered `qw3xp18ne`: a document that made an edition or a copy unlawful to hold is refused when it is brought again, in either form, until an owner lets it in again with a reason that members can read.
   - `jc4gqp`: it says that nothing private is ever stored in the published record, and names three facts no signature covers. There are now six: also which document an entry brings, which files made a deletion's cause unlawful to hold, and that an owner let one in again. The three are kept there and shown to no reader.

## Must act

- `slice/publication` `clearEntry`, `foreseeEntry`, `EntryFacts`, `EntryCapture`, `EntryBody` -> none: `slice/docket` and every package's tests are brought into step here.
- `slice/publication` `EntryForeseen`, `OtherForm` -> none: `slice/docket` passes on what it passed before, and is replaced whole by the next units, which are written against this.
- `slice/publication` `OrderedPart`, `MaterialUnderOrder`, `MaterialUnlawful`, `CauseUnknown`, `EditionRefusal`, `EntryRefusal`, `RefusalDetail` -> none: the two new codes have their words here, and whoever passes a refusal on takes them by its type.
- `slice/publication` * -> none: the rest is new, or says more of what it promised already.
