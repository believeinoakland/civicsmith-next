# Seven procedure guides, expunging a guide, and opaque ids for norms: integration

22 December 2026. `claude/below7` starts from `claude/below6` (pull request 171, merged) and merges `claude/s-guides-owed`, `claude/s-norms-ids` and `main`, in that order. No merge had a conflict, and neither the root references nor the lockfile changed beyond what `main` brought. Reports: `b7-guides-port.md` here and `../below/b7-norms-port.md`, each with its verification beside it.

## Checked

The whole tree type-checks (76 of 76) and Biome is clean on every file changed. The two branches changed no package in common, and only documents were changed here, so no test was owed and none was run. Each unit's own run holds, and `ci` runs the rest.

## Made here

- **`../contracts/guides.md`, note 24:** who may expunge is no longer called provisional (decision 1).
- **`../BELOW.md`:** what is done, and what is left to do.

## Decisions, recorded as harvest map §6 item 350

Each unit's own decisions stand in its report. These settle what the reports left to others.

1. **Any contributing member may expunge a guide's words they can read,** as for a document (`etn4a5`: the authority release has; the same reading is in `../contracts/FOR-BOB-intake.md`). It is not asked of Bob again. *Tradeoff:* one member can remove another's guide for good; the act names them. *Beside it, item 348 (e):* taking a guide out of the team's leaves the author's copy; expunging its words needs one of the four grounds.
2. **Every package that takes a lawful demand as a ground checks its kind against the active profiles itself,** and refuses another with `demand_kind_unlisted`, as `slice/guides` does. `kernel/store` can't, since it reads no profile. A kind the profiles differ on counts as listed. *Tradeoff:* four more packages need a reader of the profiles, and a team with no profile can use only the other three grounds.
3. **A guide that states a dated event carries a date to confirm it by** (`vh1bas`). *Tradeoff:* one more field in the profile's form, and someone must reread the guide by then.
4. **Oakland keeps the kind "consent decree motion"** though the City reported on 29 September 2026 that the court ended its oversight of the police. No dismissal order was found, and another decree may come; the guide states the report and its date. *Tradeoff:* the list offers a kind that may have no use now.
5. **Norms are listed in the order they were declared, and only the old record's slugged form of their id is still read** (`dcw5xt`, `a7ncz0`). *Tradeoff:* a page can't go on from a norm the caller can no longer see; they start again.

## Left open

1. **`substrate/norms`: an event that was put off** (`0sqc31`, notice `n50npqtb2`). `src/inforce.ts` (`eventDays`) and `src/binding.ts` read the day of an event as it stands. Where the event has `putOff`, that is the old day, so a law in force from a put-off meeting reads as in force from it. It must read as an event with no date. `src/find.ts` reads an event's day too, and needs the same look.
2. **Decision 2** in `slice/looks` (`groundNamed` in `src/expunge.ts`), `intake/capture`, `intake/sources` and `substrate/organisations`. Each contract gains the refusal, and its start a reader of the profiles where it has none. Not made here: it changes four contracts, some being built now.
3. **Decision 3** in `found/jurisdictions` (the canon has it since item 350, `vh1bas`): `confirm_by` on a procedure guide, then a date on the consent decree's.
4. **Ids still counted** (`dcw5xt`): `ENT`, `REL`, `CTR`, `MSR`, `THEME`, `CHK`, `GUD`. For each, whether a caller may be refused sight of one decides if it must be opaque. To settle before anything is installed.
5. **For the units that come:** whoever keeps litigation holds tells the administrators of an unlawful-to-hold expunging under a hold. The edge needs words for `missing`, `none_needed`, `text_expunged`, `words_unknown`, `demand_kind_unlisted`, and for text that is expunged.
6. **Before the first release:** Bob reads the seven guides, and a lawyer checks what only court decisions settle. Both lists are in `b7-guides-port.md`.

One question is only Bob's: `../below/FOR-BOB-below7.md`, raised in the viewer as `qagqje217`.

## Notices

- `slice/guides`: `n5hsy9zme`, `n0hvbrrec`, `n9v3zp7b7` and `nrsn912jr` are met.
- `substrate/norms`: `na500m15v` and `nfyeyytcc` are met by the opaque id; `nhnk9mwyd` and `nppcahm58` need nothing, since norms always names who recorded one and limits a policy through the record. `n50npqtb2` needs work (Left open, 1) and stays open.
