# The empty tree: proposal for Bob

18 December 2026. Step 4 of Bob's sequence (harvest map §6 item 92): the organization's skeleton and its rules as the canon's first entries, with `guarded = bob` on the foundation. Ruled "as recommended" by Bob (harvest map §6 item 98) and entered the same day; see "Done" at the end.

The four open points of `DESIGN.md` are settled already (item 97) and change nothing here.

## What is proposed

The tree as drawn is in `SKELETON.md`. `skeleton.py` is its one source, and the folds are generated from it. There are 115 entries in all.

- **The eight top branches, and the second level that `ORGANIZATION.md` locked in** (item 93). A third level is added only where that document names one: the parties (6) and the record (11) under common ground, the three kinds of principle, the five kinds of norm, the experience's principles and frames, and screens by their six frames. Everything else grows during population.
- **Every group carries a preamble** (what it is for) and a reason. Each construct's preamble uses the line the product brief gives it, and "Understanding" uses Bob's definition (map, seventh revision).
- **Foundation › How this canon is organized** holds three groups:
  - The nine organizing rules, in `ORGANIZATION.md`'s wording, each with a one-line title and a reason.
  - Five conventions: what an entry carries (with the list of kinds and standings), the seven link kinds, keys, changes and their record, and guarded branches.
  - The property vocabulary.

### Changes from the locked-in wording, for Bob to see

1. Rule 1 drops "(Bob, 18 December)", because rule 6 keeps attributions out of the canon. The attribution goes to the record, with this proposal's source.
2. Rule 4 takes in Bob's ruling that screens live in their frames and journeys link to them.
3. Rule 7's examples say "a city's officials" rather than "Oakland's officials", by rule 7 itself.
4. The rule titles are mine.

## Decisions for Bob, each with a recommendation

1. **Overlays at the level of groups for now.** I recommend this. `applies_to` links run:
   - from Common ground › The parties and › The record to The work, The dimensions, Experience and Architecture;
   - from The dimensions › Shared rules to each of the eight dimensions;
   - from Foundation › Principles and › Design requirements to all seven other branches.

   `canon show` then lists the overlays with every entry from day one, at most five titles. During population, each group-level link is replaced by links from the specific entries once they exist, wherever the broad link proves noisy. The alternative is no overlay links until population, which leaves builders' reads without overlays until then. Bob's rule is that builders must read the overlays, so I advise against it.
2. **Guard the foundation only.** I recommend this. The common ground will take many folds during population, and guarding it would route each of them to Bob. It can be guarded later with one fold, which Bob approves.
3. **Six properties:** `guarded`, `tier`, `audience`, `in_beta`, `acceptance` and `measure`. `DESIGN.md`'s example `risk_tier` is left out, because nothing defines what it means. It can be added when a use appears.
4. **Two folds, with Bob's approval on the second.**
   - Fold 1 holds the seven other branches and the common-ground and dimension overlays. It is applied under delegation.
   - Fold 2 holds the foundation, its rules, conventions and properties, its overlays, and the guard. Setting a guard is itself guarded, so fold 2 waits in the viewer for Bob. When he approves it, the foundation's first entries carry his authority, not a session's.

   The alternative is to make Bob approve both, which costs him one more click and makes no difference to the result.

## Checked

Both folds were run against a local canon:

- Fold 1 applied.
- Fold 2 at first hit the duplicate check: a convention titled "The record" clashed with Common ground › The record. It was renamed "Changes and their record", and fold 2 then went to pending.
- Approval applied fold 2 with Bob's authority.
- `canon show` on Money listed its five overlays, and `ls` showed the nine rules in order.

## After Bob's ruling

1. Fold 1 is applied to the hosted canon, and fold 2 is generated from its keys and submitted.
2. Bob approves fold 2 in the viewer.
3. The tree is checked in the viewer.
4. The population plan is drafted for Bob's review.

## Done (18 December 2026)

- Fold 1 applied as change `ch8remet6` (81 entries, under delegation). Fold 2 submitted as `ccx5351s1`, approved by Bob in the viewer, applied with his authority (34 entries).
- Checked by script over the hosted canon: 115 entries (95 groups, 9 rules, 5 conventions, 6 properties); 30 `applies_to` links; depth at most three below the top branches; every Foundation entry guarded, none elsewhere; authority Bob on all 34 Foundation entries, delegated on the other 81. Checked in the viewer: the tree, the rules in order, the inherited guard, nothing waiting.
- Bob's approval surfaced a viewer fault: no sign of work for several seconds, so a second click raced the first and showed a duplicates error, although the change had applied once. Fixed in pull request believeinoakland/civicsmith-next#2 (Approve shows "Applying…" and is disabled while it runs; a repeated approval reports the first), merged after CI and deployed.
