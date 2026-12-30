# Verification: docs/specs/15-distribution.md

**Verdict:** sound. Every numbered rule, term and section has a row, `check.mjs` prints "map and canon agree", and the two challenges (qf8hy8hr1 on 0htgeb, q9r8wwrka on 8mfjb4) exist. Three same-as rows have keys that do not carry the whole unit.

## Findings

### 1. Rule 35: "publishes" is not carried by the same-as keys
- **Map row:** 68, `rule 35`, same-as `4p2ssf,1jm62j`.
- **Source:** "The assistant's worker never attests, concludes, accepts or publishes."
- **Entries:** 4p2ssf "The assistant never concludes, determines or attests…". 1jm62j "The assistant never accepts. Every write it makes is a proposal…".
- **What is wrong:** neither key, nor any entry in The assistant › What the assistant may never do (z0zmbm), says the assistant never publishes. The row's note says "publishing is a member's signing act", but no listed key says so. One of the four prohibitions is lost. Either add a key that carries it (pgs9qk, "An owner signs in their own browser… as a deliberate act", or vf1wqe, "a member declares, adopts, determines, files and sends", if either is judged to cover it) or enter the clause.

### 2. Who does what › The instance: the instance's reports on its builds and bindings have no key
- **Map row:** 163, `Who does what`, `The instance`, same-as `6hh8mt,feywyd,s8m8cx,th776m`.
- **Source:** "Reports which build each part serves and whether its bindings are healthy; checks daily for a release; shows its storage gauge; states what an absent member costs".
- **Entries:** 6hh8mt "…So every verification establishes which build answered, for each member as well as the main program." The other three carry the daily check (feywyd), the gauge (s8m8cx) and the absent member (th776m).
- **What is wrong:** 6hh8mt is about verification establishing which build answered. It does not say that the instance itself reports which build each part serves. No key says the instance reports whether its bindings are healthy, and `canon find bindings healthy` finds nothing. That act of the instance is lost.

### 3. Terms › Founder: the spec's sense of the word is not carried
- **Map row:** 23, `Terms`, `Founder`, same-as `ft7wgk,mhj22n`.
- **Source:** "Founder: The person who runs the installer for a team. The distribution document says 'founder' for the person who gets the account ready and installs, and 'operator' for whoever runs an update."
- **Entries:** ft7wgk "The founder is the person who claimed the copy… Founder and operator are roles, which one person may hold." mhj22n "Open: whether the founder and the operator must be one person."
- **What is wrong:** the keys carry the conclusion that these are roles, and the open point. No key carries the definition this spec uses in every rule: the person who gets the account ready and runs the installer. Distribution's own entries also use "founder" for the person told about an update (hz5wpf, 462r48). The link to "claimed the copy" is only implied, through b94hg8: "At the end the founder is given a one-time password… with which they claim the instance". Enter a convention in Distribution for the installing sense, or widen the note and add b94hg8 as a key.

## Inferred rather than confirmed

- **Stewards placement:** rules 83 to 90a and the Stewards term are in Common ground › The parties › The stewards (dr1pm6), not in Distribution. I took this as correct because dr1pm6 was made in the locked-in tree ("The stewards and their service, and what holds for them wherever they appear"). I did not check the harvest map for that placement.
- **Row 170 (open: run-time limits from the signed release, process):** the reason given is "no rule requires it". The spec's "In the old code" lists the same item under "Ruled or designed, not built". The spec itself tags the open bullet "(A status.)", and its Rules state no such requirement, so I did not count this row as a defect. If a ruling on carrying limits in the release exists elsewhere, the row loses a design.
- **Instance term (288y4g):** the entry adds that Meaning uses "instance" in another sense, which the spec does not say. I checked 52k8h8: that sense exists and the added sentence describes it accurately, so I did not count it.
- **Why fields:** every non-empty why on an entry this worker made is stated in the source, as a "Why it matters" bullet, a rule's own "so", "because" or ":", or the quoted ruling. The why fields on vvzh0h, t0cxsk, 47tn5d, 4p2ssf and 1jm62j predate this worker (they come from waves 1 and 0) and were not judged against spec 15.
- **Recency notes:** I checked them against the source rows shown by `canon sources` for t1np75, ryhj7v and 8mfjb4 only. I did not open the cited rulings files.
