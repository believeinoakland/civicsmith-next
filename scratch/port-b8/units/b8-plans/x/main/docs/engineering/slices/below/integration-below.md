# Wave 1 below the slices: integration

Branch `claude/below` merges, in order, `claude/below-record`, `-store`, `-run`, `-secrets`, `-work` and `-provenance`: sections U1 to U6 of `../BELOW.md`. Each has its report (`below-<unit>-port.md`) and its blind verification (`below-<unit>-verify.md`) beside this file.

## Conflicts and how they were resolved

- **`kernel/record`, tables.** U1 made the feed's counter part of `feed_keys`, exempt from purge; U2 only gave the older table a class. U1's table stands, classed `never`, as are its new `removed` and `purged`.
- **`kernel/credentials`.** U3 took the secret off the credential and put a bearer on its run; U2 classed the tables; U4 added sealed secrets. All stand. `bearers` and `sealed_secrets` are `never`. A member's own sealed secret now opens under U3's own test of a live credential, and not once the run is closed. U4's cases present a run's bearer.
- **`kernel/work` and the receivers.** U5's parsers with U3's statements for a model. Package `CLAUDE.md` files keep both sides' lines.

## Made here so that the units fit

- **`kernel/work`: `proposedShape` and `openProposalsShape`,** the shapes of the two envelopes its parsers read, stated once (U3's report asked for it). The seven `propose_*` ops use the first, so each says that `request` may be null. The five new looks at open proposals (U5) had no purpose or shape; each now has.
- **Norms** reads the newer capture from the refusal of a withdrawn version, so a held norm still says whether a newer capture holds its passage. One case added.
- **Ties** asks `inUse` before it reads a document's captured text. One case extended.
- **Time:** `rules_due` no longer admits the assistant, which it always refused (`74nses`).
- **Provenance:** `receipts` is classed `never`. It was `exported`, but a row now holds a giver's name and the act that directed a fetch.
- **Organisations:** the contract uses the store's `ExportClass` and says that its two mixed tables travel with no rows until they are split.
- **Analysis'** tests register a use reader. Three cases, in norms and judgments, accepted a proposal by its request; they now name the proposal.

## Checked

The whole tree type-checks. The tests of the 21 packages that two of the branches or this one changed were run once: 19 passed whole. Norms and judgments failed in the three cases named above; those were corrected and those cases alone run again, and pass. Biome is clean on what changed. The rest is left to `ci`.

## Left open

**Before `slice/export`**
- `kernel/provenance`: givers and senders, and the directing act, in tables of their own (`never`), and a hop that names a giver without holding the name, so that the chain can be exported.
- `substrate/organisations`: declared ties and their withdrawals, and addresses and contacts, in tables of their own, so that lines and person facts can be exported (`k0cnxx`).

**Wave 2, small**
- `substrate/contracts` registers `registerFileReferences`; the same change removes the exception for an undeclared type's files (U1, V5).
- `changesForProjection` is retired in favour of the projector (U1, V11).
- `substrate/organisations`: take the assistant's class off `ties_of`, `tie_disclosures_of`, `tie_matches`, `disclosed_ties` and `source_links_of`, which always answer it nothing.
- `substrate/analysis`: a code of its own for `document_not_in_use`.
- Every owner of a team-wide type registers `registerFocusReader`; until then a hold check cannot tell, and purge is refused.
- `substrate/entities`: create an entity within a caller's transaction, so a proposed person commits with its uptake (U5, V4).
- `kernel/credentials`: `changePassword` should ask again, after its derivations, whether the session still stands (U4).

**The composition root**, when it is made: register the use reader, the assistant's gate, keep-away, the question check and the four act readers; give the seal key, one bucket as two stores, the exporter, the projector's one consumer, `runBearers` to `slice/assistant` alone, and `confirmPassword`.

**The slices** (`intake/capture`, `intake/fetch`, `slice/assistant`, `slice/operations`, `slice/publication`): what each unit's report asks of them stands there.

## Question for the coordinator

`f1tz9m` (U4): should a wrong password at a confirmation count towards the pause that wrong sign-ins set? It changes what a member is refused, and the entry names only signing in, recovery codes and reset links. Recommended: yes, for confirming, changing a password and authority's confirmation alike. Until then none is capped, so someone holding an open session can try passwords without limit.

The other questions in the reports are technical, and their recommendations are accepted.
