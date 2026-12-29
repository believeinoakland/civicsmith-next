# Verification: spec 01, Membership and authority

**Verdict:** sound. Every numbered rule (1 to 160 with their lettered rules), every term and every open point has a row, and every entry has a `source` row. 8 findings, none severe: 1 stale entry, 1 narrowed entry, 3 entries giving reasons the source does not state, and 3 map or record gaps.

## Findings

**1. Map row "rule 26", key `v5ew0a`: why contradicts standing; map note stale.**
Source (rule 26 and Corrections): the false-alarm record "widened the 'only those' of the home document … flagged to Bob".
Entry: standing `settled` (Bob answered the challenge on 18 Dec, harvest map §6 item 101, which is in its sources), but the why still reads "A later delegated entry widened the closed list; it holds until Bob confirms it."
Wrong: the why describes a provisional state that no longer holds. The map note ("entered provisional with challenge Q00xn67p8") is also out of date.

**2. Map row "rule 111a", key `hcfewr`: the protection of a source is changed.**
Source: "Whichever is chosen, nothing about a source opens that rule 133 withholds." Rule 133 lets a detail be shown "only under a standing consent, or because it is already public elsewhere with a citation."
Entry: "nothing about a source opens that the source's consents withhold."
Wrong: the entry swaps rule 133's test for "consents" alone. It drops the already-public-with-citation route and does not link to `yt47r5` (rule 133), so it no longer says the same thing as its source.

**3. Map row "rule 42", key `ghzhnq`: the why gives a reason the source does not.**
Source: "Rule 42 stands, though the reason the text gave for it, irrevocability, has lapsed." The source gives no other reason.
Entry why: "An administrator's capabilities are not a lever in a dispute between administrators."
Wrong: this is an over-claim. The source says on purpose that the rule has no stated reason now, and the entry makes one up.

**4. Map row "rule 79", key `pe4434`: the why carries the capture argument over to owners.**
Source: the capture argument ("Capture of a team, and its limits") is stated only for administrators. Rule 79 gives no reason.
Entry why: "As for administrators, agreement of all closes recruitment by a captured owner."
Wrong: this is an over-claim. The source never applies the threat model to project owners.

**5. Map row "rule 142", key `hyrbpe`: the why is not in the source.**
Source: "142. A project's own document is never published by ratification." Its only support is the closing ruling of 18 Sep, which refuses publication and gives no reason.
Entry why: "A project's working document is its thinking, not a work product."
Wrong: this is an over-claim. It sets out a classification (thinking, not work product) that the source does not state.

**6. Map row "rule 110", key `wtjztg`: a settled contradiction has no superseded source row.**
Map note: "Contradiction settled by recency: r110 as a session wrote it (24 Sep 2026) gained the hidden-project exceptions from Bob (5 Oct 2026)."
Record: the only source row is `docs/specs/01-membership-and-authority.md rule 110`.
Wrong: the brief (Contradictions, step 2) asks for the earlier side as a source row ending "(superseded)". Every other row settled by recency has one; this one does not.

**7. Map row "Settled and open / How the canon fits Bob's decisions of 17 December": a unit is said to be deferred, but it is already in the canon.**
Source (fit table): "Bob, 17 December 2026: a confidential source's grade in a published case cannot equal a named source's."
Map note: "The fit row on a confidential source's grade belongs to the specs for strength and publication (waves 2-3)."
Wrong: the reason does not hold. The rule is already entered as `0ntazy` ("A confidential source's grade in a published case cannot equal a named source's", Common ground › The record › Grades, strength and their ceilings). The row should list `0ntazy`, and that key carries no source row from spec 01.

**8. Map row "Terms / Cover", key `c8qt8r`: the key carries only part of the term.**
Source: "The label an administrator gives a participant to tell them apart on the roster. Not a claim about who they are in the world. The same label is one of the attributions a member may choose for published work: it is published only at the member's choice."
Entry `c8qt8r`: "A cover is a distinguishing label, never a legal name, and not a claim about who the participant is in the world."
Wrong: two parts of the term are elsewhere and the row does not name the keys that hold them. The administrator assigning it is in `x29w33`; publication only at the member's choice is in `e02e5x`. The row should list both keys. Nothing is lost from the canon.

## Inferred, not confirmed

- `v5ew0a` was `provisional` in my first `canon show --json` of this run and `settled` minutes later (change cessh9819). I take this to be Bob's answer to the challenge (harvest map §6 item 101) landing during the check, not a worker's error. Only the why and the map note are stale.
- Many other whys are short glosses the source does not state word for word: rules 1, 21, 25, 28, 61, 88, 99, 113 and 149, among others. I judged them to be fair readings and not new reasons, so they are not reported.
- Rule 149 (a measurement by a person or a machine) sits under The parties › The assistant. It may belong with grades in The record. The placement rules do not settle this clearly, so it is not reported.
- "Terms / Position" has two rows (`entered` and `same-as`), both with `xchknf`. This is redundant, not a defect.
- I did not run `check.mjs`. I compared rule coverage myself, with no gaps.
