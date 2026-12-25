# MAP-CHANGES question 1: is the beta a public release?

Checked 17 December 2026 against `docs/harvest/MAP-CHANGES.md:177` (old = `/home/user/civicsmith-copy`, read-only).

## (a) K2799
- `old build/rulings.md:2800`, K2799, **2026-10-11**, Bob: "Build the reporting facility. I'll get you the email address to use before a public release goes out." It replaces K2782 (2) (`:2783`, same day), which had deferred the service until "the first shared service (shared profiles, the template library, a public listing)". BOB's details: "a public release is not cut without the address (installer R48, `stewards`' intake)".
- The condition is the **address**, not the service being deployed.

## The address is already named (the map and spec 15 miss this)
- `old build/rulings.md:5292`, K5298, **2026-10-26**, Bob: "The steward email address is working." Address `stewards@civicsmith.org`, "K2799's precondition for a public release".
- `old build/plan/walk-T51-alpha/alpha-cut.md:37-38`: "K2799's precondition is met, so the alpha is cut with it".
- The alpha 0.87.0 shipped on 2026-10-27 (K5350, `rulings.md:5344`): the installer and civicsmith.org were deployed, and "Create your team" opens the installer. The stewards' service was not deployed. T46-61 was never started (K3020, `:3021`), and the site kept `noindex` with `STEWARDS_ADDRESS` unset (K5350).
- So `docs/specs/15-distribution.md:332`, "The stewards' contact address is not set in the sources read", is stale. K5298 (26 Oct) governs over the gap.

## (b) Who the beta goes to
- No entry says. I searched the old `build/rulings.md`, `build/rulings-product/`, `docs/architecture/` and `build/plan/next.md`, and the new repository, for "public release", "beta team/member", "first beta" and "pre-release". Beta entries define its *content*: K4368 (`:4364`), K4628 (`:4623`), K5257 (`:5252`), K5355 (`:5349`, "T52 opened as the beta"), and `next.md:33`. They never say who receives it.
- `docs/specs/15-distribution.md:333` records the same gap. `HARVEST-MAP.md:365` ("from the first beta member", a threat model) implies outside members but does not settle it.

## (c) `stewards` requirements
- Purpose (`old build/requirements/stewards.md:11`): anyone may report abuse of Civicsmith itself, and the stewards may dismiss the report or withdraw a shared service. The service "does not open to the public until Bob has named the stewards' contact address and the retention periods are set". Both are now met: K5298, and K2819 (`rulings.md:2820`, 2026-10-11).
- Uses (`stewards.md:48-54`): only `instance-setup`, `setup-words` and `test-support`. "No module uses it." In the map these are wave 1 (`HARVEST-MAP.md:566,767`). Nothing it needs comes after the beta. The code exists (`old stewards/`, 879 lines).

## (d) Specs 15 and 13
- 15 r83-90 (`15-distribution.md:222-233`): the service runs apart from every team's copy. Its reach is Civicsmith's own shared services: profile contributions, the template library and the "Teams at work" listing on civicsmith.org (r86; item 51, 17 Dec).
- The site that holds that listing is in dist, before the beta (`HARVEST-MAP.md:791`; old `site.md` R13, R15). Distribution is in the beta (§6 item 35, 17 Dec). So **the beta contains a shared service within the stewards' reach**. By K2782's own logic, the stewards' service belongs with it.
- 13 r157-158, 161a (`13-publication-and-import.md:319-324`): the directory at believeincities.org is "outside Civicsmith", and its entries are flagged, never withdrawn. The stewards' reach "include[s] the civicsmith.org list and not the directory".

## Directory in the beta?
- Case import and distribution (items 34, 35) do not bring the directory into the beta. Civicsmith only offers a prefilled submission (r157). The directory is the network site's own policy (`13:387`), and the stewards do not police it. That part of the question is moot.

## (e) Against the recommendation
- Its reasoning is wrong. "No public release without the address" no longer depends on the beta's audience, because the address exists (K5298). Whether the beta is public does not decide the stewards' service. What decides it is whether the beta carries a shared service (the listing), and it does.
- The recommendation's cost claim holds: 879 lines, wave-1 dependencies, a deployable of its own. "Grounds and procedure settled (items 51, 72)" holds as well.

## Inferred (not stated by any entry)
- That the alpha's release counted as a "public release" under K2799. It was handled as gated (alpha-cut.md:38), but `noindex` was kept.
- That the stewards' service should come wherever the first shared service comes. K2782 said this, and K2799 replaced it with "built now". That replacement only brings it earlier.
- That the beta goes to outside teams.

Verdict: should change to: move `stewards` into the distribution wave without making it depend on the public-release question. Its K2799 precondition, the address, was met on 26 Oct (K5298). The civicsmith.org listing it polices is in dist, before the beta. Its dependencies are all wave 1. Ask Bob only to confirm the move, and correct `15-distribution.md:332` (address named) and `HARVEST-MAP.md:496,792,910`.
