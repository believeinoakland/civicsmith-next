# Map questions 2, 6 and 7: obligations and contracts, checked against the canon and the rulings

Checked 17 December 2026, read-only, for `docs/harvest/MAP-CHANGES.md` "Questions for Bob" 2, 6, 7. Recency rule applied: the later dated entry governs; the map's own tables and `SPLIT-DESIGN.md` are proposals and supersede nothing. "Old" paths are in `civicsmith-copy`. Lines marked *inferred* are this reader's, not any entry's.

## Q2. Where obligations live (recommendation: `substrate/obligations`, own package, S2)

Evidence:
- Canon keeps the obligation one object, the joining thread: Ladders §3 (old `docs/architecture/BIO_Capability_Ladders_v0_1.md:166`, amended to 21 Oct 2026); old `build/requirements/duties.md:11` Purpose ("The one obligation object"), in force, last changed T48.
- Its own module by ruling: K1439, 5 Oct 2026, delegated by Bob (old `build/rulings.md:1441`), "`duties` (L5) ... each is a distinct concern"; K1440 (`rulings.md:1442`) "One held obligation object". It was never part of `standards` (law). No later entry moves it under law. The map's earlier `substrate/law` placement was a proposal (17d L232).
- Its sources are not all law: `duties.md:19` closed union `standard | court | practice | dependency`; 17d rule 23 (L91-99), rule 22a (L87: contracts), rule 25 (policies).
- Dependency direction: `duties` uses `standards`, `entities`, `events`, `lines`, `money` (old `build/modules.json:72`); `standards` does not use `duties` (L68). 23 modules use `duties` (people, explore, retrieval, calculations, inquiry, strength, answers, actions, scheduler, ...). Only 2 modules read its table directly (retrieval, notice-producers; `docs/harvest/measurements/cross-table-sql/RESULT.md:127`); it reads no foreign table (L227). So it stands alone cleanly, and putting it inside the norms core would make the norms core a dependency hub for 23 consumers.

Alternative Bob has not been shown:
- **With organisations.** The canon's ladder is "ORGANISATIONS AND OBLIGATIONS" (Ladders §5, L301-305; 17b L293 "one ladder"). The map offers only law or the norms core. It is weaker than the recommendation (the module was separate even then, K1439; it reads norms, events and money too), but it is the canon's own grouping and should be named.

Issue the recommendation should carry (*inferred*):
- **A package cycle.** `people.personAt` calls `duties.dutiesOf` (old `build/requirements/people.md:37`, R14, K1453), and `duties` reads `lines` (`duties.md:100`). The map puts `people` and `lines` both in `substrate/organisations` (HARVEST-MAP L644, L654), so `substrate/organisations` and `substrate/obligations` would import each other. The old tree has no cycle only because they are three modules. Resolve in the contracts: e.g. "duties binding a person" composed by `substrate/traverse` or registered with it, not called by organisations.
- **Source union lacks contracts.** The old union has no `contract` kind (a contract was to be a `standards` kind, K2064 D9, 7 Oct, never built); 17d rule 23 still lists four sources though rule 22a and item 77 have obligations cite a contract. The obligations contract needs a fifth source kind, the contract's clause.

**Verdict Q2: stands.** Name the organisations alternative and fix the organisations/obligations cycle in the contract.

## Q6. A contract that commits a body to a standard

Evidence:
- Old position, superseded: Ladders N11 "Contracts, budgets and commitments as standards" (L749, 5-6 Oct); K2064 D9 (`rulings.md:2066`, 7 Oct) `standards` gains kind `contract`. Governed by item 59 (17 Dec): a contract is not a norm (17g rule 15, L78; 17e rule 4a, L80).
- Analogy holds: item 77 (17 Dec, HARVEST-MAP L893) makes a contract's deadline a commitment "binding on them [the parties]", never a legal deadline unless a law or order makes it one. Item 76 (L892) keeps "standard" for codes set by others; a contract-committed code stays a standard.
- Canon is silent: no canon text on a contract adopting or incorporating a standard (searched Ladders §6-§6C, `standards.md`, `rulings.md`). 17g L244 records it as a gap; the map's own table (L249) is a proposal.

What the recommendation leaves unsaid (*inferred*):
- **Rule 98a is a live route the other way.** 17e rule 98a (L230): an adopting act is "a held norm ... or a dated event the record holds". A contract's signing is a held dated event (17g Terms, "Signing"). Read literally, a member could record the signing as the body's adoption, and the standard would then *bind* under rule 58 (L166-170), letting rule 64 (L176) call the body "nonconforming". The recommendation should say expressly that a contract's signing is not an adopting act under rule 98a, or Bob should choose that route instead.
- **What the norm's read shows.** Under the recommendation the standard stays a benchmark for the body (rule 59) while an obligation under the contract binds. Rule 66 (L178) lists whom a norm binds; it should also list "committed to under contract X" so the two reads do not look contradictory.
- It adds to, never displaces, other routes: if the body also adopted the code by ordinance, rule 58 applies independently.
- Usually the committing party is the contractor (a hauler bound to an emissions code), an obligor admitted only as acting for a public body (17d rule 22a; `duties.md:18`, K1440).

Alternative for Bob: treat the commitment as an adoption (rule 98a), so the standard binds the committing party and "nonconforming" may be said, still never "unlawful" (only a law makes that). Consistent with rule 64 but blurs item 59's separation; the recommendation is the closer fit to items 59 and 77.

**Verdict Q6: stands**, with two additions: exclude a contract signing as an adopting act under 17e rule 98a, and list contractual commitments in the norm's "whom it binds" read.

## Q7. The contracts package's own record (terms, value, period, amendments, renewal, termination)

Evidence:
- The canon never designed it (17g L249-255; Ladders has no contracts section). Its last design (K2064 D9, 7 Oct) would have held contract text in the norms shape as a `standards` kind; item 59 removes the kind but not the reason the shape fits: instrument, version, portion, per-provision force (17e rules 26-27, 50-54, L117-159), versioned text for amendments.
- Obligations adopt from a contract "naming the clause" (17d rule 28, L108; 17g rule 52, L144); so clause addressing is needed when obligations are adopted from contracts. 17g rule 17 (L81) lets a clause be cited today as a passage of captured content, so obligations need not wait.
- The norms core "owns the shared shape and its storage" (17e L444).

Refinements (*inferred*):
- "Same shape without being norms" should mean the portion/version/force shape is lifted out of the norms core's storage (a pure shape in foundations, or a kernel record kind), not borrowed from it; otherwise the norms core's `bindsAt` can reach contract clauses, the confusion item 59 prevents. This is the same argument as Q2.
- Settle at least the clause identity with the obligations contract, since both are S2 and the map has them built side by side (HARVEST-MAP L220).

**Verdict Q7: stands.** Add that the shared shape lives below both packages and that clause identity is fixed before obligations adopt from contracts.
