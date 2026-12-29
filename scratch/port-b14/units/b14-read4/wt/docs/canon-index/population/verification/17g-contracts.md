# Verification: 17g-contracts

**Verdict:** the map is sound and the check prints "map and canon agree"; 6 defects. All are small: one disposition is wrong, two same-as rows are missing keys, and three same-as rows point to entries whose wording is weaker or wider than this source.

Map: `docs/canon-index/population/map/17g-contracts.tsv` (114 rows). I compared every row with `canon show` of its keys. Rules 1-13 use the keys the 17-shared map gives them, as required.

## Findings

**1. The disposition reason does not hold.** Row "Settled and open / added by the re-architecture: one package, one contract, one traversal; timing; the record global", disposition later-wave, no keys.
- Source: "The record is as global as it can be, and a project is a focus on it (Bob, 17 December). Confidentiality is separate from focus."
- This is not architecture or build order. The common ground already holds it: cn14h7 says "The record is global and a project is a focus on it: the evidence stays shared, and what a project fences is its thinking", with 47j3vc and wtjztg.
- The 17a, 17b and 17f maps mark the same point same-as cn14h7, 47j3vc and wtjztg.
- Fix: split the row. Only the package, contract and traversal points and the timing are later-wave; the record-global point is same-as cn14h7, 47j3vc and wtjztg.

**2. A same-as row is missing a key.** Row "Settled and open / added by the re-architecture: grades; Design Requirement 12", keys wg4kft, 0ntazy, kd939c.
- Source: "Grades: Bob's items 20, 32 and 36 (rules 3, 4)."
- The row's own note says "rules 3, 4", but it leaves out 55n1ah, the entry for rule 4 ("Grade D rests on a person's word alone…").
- Fix: add 55n1ah.

**3. A same-as key does not carry the whole term.** Row "Terms / Attribution", same-as ra05bn.
- Source: "A member's act counting payments toward one contract where no identifier joins them, each with a reason."
- ra05bn: "Payments a member counts toward a contract where no identifier joins them."
- It drops "one" contract and "each with a reason". te25x3 (rule 41) and 0htwma (rule 40) carry those clauses, but the row does not name them.
- Fix: keys ra05bn, te25x3, 0htwma.

**4. A same-as entry drops "only".** Row "rule 26", same-as cnh003, zp2dm6.
- Source: "A match counts only when the referent agrees in two independent systems."
- cnh003's body: "A match counts when the referent agrees in two independent systems." Its title says "only"; its body does not.
- Without "only", the necessary condition reads as merely sufficient. The wording comes from 06-meaning rule 52, which lacks "only". The two sources differ, and the map calls them "same statement" without a note.
- Fix: put "only" in cnh003's body, or note the difference in the row.

**5. A same-as entry weakens "says so".** Row "rule 30", same-as 1t7tht, ywy608.
- Source: "…It inherits the weakest connection grade along its chain, and a case built on it says so."
- ywy608: "…and a case built on it should say so."
- The source states a requirement; the entry softens it. The wording follows 06-meaning rule 39 ("should say so"). The two sources differ, and the map does not note it.
- Fix: decide which wording stands, then edit ywy608 or note the difference.

**6. A same-as entry is wider than the source, and the conflict is not noted.** Rows "rule 15" and "rule 14", same-as n9nhe6.
- Source (rule 15): "A body's commitment or promise stays a policy."
- n9nhe6 (wording from 17e rule 4a): "A commitment or promise stays a policy."
- Without "a body's", the sentence also covers the commitments this spec makes contract matters:
  - rule 55a: a standard "binds the parties as a commitment under the contract" (kxdy96);
  - rule 56a: "A contract's deadline is a commitment" (008vds).
- Read whole, n9nhe6 can be taken to say that a contract's commitments are policies, which those entries deny. The map calls it "same statement" and notes no contradiction.
- Fix: restore "a body's" in n9nhe6 (with a note, since it is the norms worker's entry), or record the difference in the map's note.

## What I checked and found sound

- Each entered row's entry. They keep every clause of their units:
  - rules 15a, 16, 17, 17a, 18, 19, 25, 27, 28, 35-38, 40-42, 56a, 58, 61, 63;
  - Terms;
  - How it works;
  - Who does what;
  - the open entries.
- Placement: every entered unit is under The dimensions › Contracts. Units that belong to another dimension are same-as that dimension's entry.
- No ruling id, date or attribution appears in any entry text I read.
- Standings:
  - the open points are `open`;
  - the rest are `settled`;
  - wj61f9 (rule 45) is provisional under money's own challenge, as the map notes.
- The two contradictions settled by recency (contracts leave the law; "a member's Grade C hunch") are written up in the map's notes.

## Inferred, not confirmed

- **Source rows:** `canon show` does not display them. I relied on the check passing for the (superseded) source rows on n9nhe6 and for the other source rows.
- **Rule 24:** I took d5zbg0's closed list (signatory, decider) to cover "who awarded".
- **Rule 23:** I took 8wq35e's "money given" together with 1wwb06's table row to cover "money paid under a contract".
- **The "measurements" open point:** dropping the one measured city's figures, which are one team's world (333z12), follows the map's note. I did not check 333z12.
