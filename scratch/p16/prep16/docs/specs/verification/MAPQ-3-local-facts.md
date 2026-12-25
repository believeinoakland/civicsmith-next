# MAP-CHANGES question 3: local facts in S1 — verification

Checked 17 December 2026. Old tree = `civicsmith-copy` (read only). Line numbers as of this date.

## (a) What local facts are
- Old `build/requirements/local-facts.md:13`: members' confirmation of a profile's **holidays, office hours and time zone**; records confirm/correct/dispute, answers status and governing value, lapses at a horizon, lists facts a live deadline reads. Calendar and time facts, not organisations or money.
- Also holds the team's own time zone (`@team/time_zone`, R21/R22, `:31-32`) and member-drafted jurisdiction rules for `deadlines` and `legal_facts` (R10-R13, R18, `:34-44`). The rules part is a norms-adjacent piece riding along; it reads `jurisdictions` (wave 0) only.

## (b) Spec 17a's reading against the canon
- 17a `:270` says local facts come with time "is this spec's reading, because rule 41 needs it at time's L2". Rule 41 (`:128`) and rules 38-40 (`:125-127`) are the local-facts requirements stated as time rules.
- Canon supports it: Ladders `docs/architecture/BIO_Capability_Ladders_v0_1.md:223` puts "the calendar's confirmation stated or 'undetermined'" in **TIME L2**; `:267` re-confirmation via `local-facts` R3 is in the time section; `:230` lists B2 ("`local-facts` to layer 5") among the decisions the time rungs rest on.
- B2 is K1438, 2026-10-05 (`build/rulings.md:1440`), decided by Claude on Bob's delegation (K1437, `:1439`, Bob's words: "You're much more qualified..."), not Bob's own choice. It moved local-facts from layer 9 to the dimensions layer 5. Nothing later contradicts it. Bob's own decisions governing now: HARVEST-MAP §6 item 15 (`:827`, every dimension before beta, 17 Dec) and item 27 (`:839`, time and money before inquiry, 17 Dec). Neither names local-facts; "local facts belong to time" is a reading, but a well-sourced one.

## (c) Dependencies (old `build/modules.json:64`; source `bio-plane/src/local-facts/index.mjs:35-49`)
- Uses: record-grammar, membership, record-core, connection-grammar, provenance, setup-words (wave 1); jurisdictions, civil-time (0); content (3) — all before S1.
- One exception: `lines` (S2, substrate/organisations, HARVEST-MAP `:644`). It is lazy and optional: `index.mjs:24-26, 635-637` — reached on first need, and when absent `governingPath` falls back ("`lines` is not reachable on this host") to the profile's entry for every office. So S1 placement works with a degraded part_of walk until S2 lands. Same in S2-start placement (lines would arrive with it).
- Tables: one bundle read of `record-core` only (`docs/harvest/measurements/cross-table-sql/RESULT.md:496`). No organisations, entities, law or money reads.
- Readers of local-facts (modules.json): progressions (S1), money (S1, listed in `uses`; no import found in `src/money`), duties (S2), **retrieval (wave 4)**, ratification (6), publish-schedule, review (later), actions/action-holds/action-clocks/filings (action), affordances (7), and plane/assembly modules.
- Decisive: `progressions` (S1) reads the governing zone through `local-facts` (`src/progressions/index.mjs:55, 1706-1715`; requirement `progressions.md:46` R16). Placing local-facts at S2's start leaves an S1 module reading a later wave.
- `retrieval` (wave 4) also imports it (`src/retrieval/index.mjs:26, 483-488`, R69 zone) but optionally (`:203`, null = none, falls back to profiles). That forward read exists under either option; S1 makes the gap shorter.

## (d) The map
- §3 table `HARVEST-MAP.md:541`: S1 = time (with local facts), money, traversal, 7 modules, 11,484 lines (= events 2,828 + progressions 2,248 + local-facts 1,516 + money 1,643 + money-checks 1,026 + budget-doctypes 1,067 + explore 1,156: the figure already includes it). S2 `:545`: organisations, norms, law, etc.
- §4 rows `:493`, `:645`: S1, RESHAPE provisional, was DEFER. Package table `:206` already put local-facts in `substrate/time` at S1.
- Waves 5-7: ratification (6) reads the governing zone via retrieval R69 / publish-schedule (`src/ratification/index.mjs:673-677`), and inquiry deadlines need L2's confirmation. Spine placement is not strictly required (all reads fall back), but time's L2 with confirmation is only whole in the spine if local-facts is in S1.

## Inferred, not sourced
- That waves should only depend on earlier waves: not found stated in the map; assumed from its ordering.
- That RESHAPE is the right mode: the map's own default for substrate (`:493`), provisional; the module is small (400-600 lines estimated, `local-facts.md:5`; 1,516 actual).
- The rules part (R10-R18) arguably fits the norms core (S2) better; not raised by the map.

Verdict: Accept the recommendation. Local facts are calendar/time facts (canon TIME L2); their only non-earlier dependency (`lines`, S2) is optional with a fallback; and S1's own `progressions` reads them, so S2-start would create a forward dependency inside the spine. Worth telling Bob: B2 (K1438) was a delegated ruling, and the drafted-rules part may later belong with the norms core.
