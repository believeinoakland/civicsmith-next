# br-walk-told: account
Design and tradeoffs: design.md. Decided so in the build:
- C7. `opensUnread` (intake/sources src/consent.ts) is asked by `recordTold` for a consent and by `settleConsent` for `holds: "consent"`, after the older refusals, so none of those changed. `askConsent` stays open: it opens nothing. `recordAnswer` too: the source's own secret opened it. Item `sources-3` `detail_opened`, a second producer `details_opened`; consents that came with a part (`opened` set) are left out, as those readers were told in the copy they came from.
  Tradeoff: a reader isn't told when another reader says that an agreement in doubt holds; the page says it, and the item of the agreement itself comes back.
  Tradeoff: the item is worked out at each read over the caller's own readable entries; no table, no migration.
- D17. Code `from_owner` is `asked_by`, one sentence for all.
- D20. No new column: `kept` was only ever set for what is gone already, so `kept > 0` means gone. Hold on a project the member is in: answered alike too (one act, one behavior). `standing-upkeep` asks daily.
  Tradeoff: a member in the held project isn't told that their question is kept; the act's words say beforehand that it may be.
- Not built: a case for the two changes of ui/intake's source screen (the missing field's sentence; "the agreement holds" not offered). They are read, and the op refuses all the same.
Tests of the new files: opening (2), kept (1), asker (1) passed by `once`. asker was run twice: the first failed on a check of mine that was too wide (every act's description holds the field `owner`, its package), not on the code.
Older cases changed: sources consent.cases (bo, no reader, recorded a consent) and copies.cases (cy, no reader, said that it holds; now refused, then ann says it); standing asking.cases and ending.cases (the refusals by a hold); ui/home home.test (the code's name).
Made-up programs: none told something the real one doesn't in a way that hid a fault. C7 and D20 were held by the cases (and D20 by the contract) to be right; ui/home's made-up check item always stood in a project its reader sees, so D17's outsider was never drawn.
