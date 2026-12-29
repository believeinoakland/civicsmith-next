What goes wrong: the tables keep the address of each piece in plain (`shown_by` and `cause_shown_by` of a determination, the rows of a norm, `address` of `in_copy`), and the exported copy carries them. An address is a digest of the capture and the place. After the document is expunged the address stays, and travels with a copy.

What it breaks: `qx9bnd`, an expunging leaves no fingerprint of the content that somebody outside the team's copy could test. Whoever has the document and a copy of the team's store can show that the team had held it.

Where: `src/tables.ts` (`DETERMINATION`, `JUDGED`, `IN_COPY`), `src/bundles.ts` (`shown_by` in the bundle's document), and `expungeFromDeterminations`, which takes out words alone.

What to do: keep the address sealed under a secret that stays out of a copy, as `slice/contradiction` does with what a conflict was known by, or let it go when the document is expunged.

How sure: read, not run, 27 December 2026. Whether another package keeps an address so wasn't looked for.
