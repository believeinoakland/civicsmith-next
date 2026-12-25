# Verification: spec 11, the assistant and the AI roles (with PRINCIPLES.md §§3.1-3.8, §6)

**Verdict: mostly faithful (rules 1-53c, Terms, How it works, the open points and the recency notes check out, and `check.mjs` prints "map and canon agree"), with 6 defects: one rule's meaning lost, one over-claim that contradicts a source, two same-as rows that do not carry their unit, one group under its bound, and composed reasons.** Checked 2026-12-18 against all 128 keys in the map.

## Finding 1: an attested act's delivery rule is lost (rules 21, 22)

- Map rows: rule 21 (same-as `qaqjbf,ca16ch`), rule 22 (same-as `ca16ch`), PRINCIPLES "§3.3 attests and ratifies" (same-as `qaqjbf,ca16ch`), and "Settled" ("who may deliver an attested act").
- Source: "An attested act, such as ratifying a finding or a case, is delivered only by a person's own signed-in session. Never by a machine credential and never by a bearer token, even one carrying a member's valid signature." Rule 22: "The record states both the signer and the session that delivered the act."
- Entries: `qaqjbf` "An AI credential, and a bearer token carried in a member's name, are refused every custodial act." `ca16ch` "The credential that delivers an act decides when the record changes, and the record names the actor." The map's note also points to `ben2x2`, "A case is committed only under the signature of an owner of the publishing project".
- What is wrong: in spec 01 a custodial act is a team-governance act, which is not the same as an attested act. No entry says that an attested act (ratifying a finding or a case) needs a person's own signed-in session. None says that a member's valid signature does not let a token deliver it. None says the record states the signer and the delivering session together. `find "attested act"` and `find "valid signature"` return nothing. The same-as does not hold: enter rules 21 and 22 (in Who delivers an act, or here if that group is full).

## Finding 2: `9hp1m2` claims every entry is fetched; PRINCIPLES §6a says material also arrives by received routes
- Map rows: rule 15 (entered `9hp1m2`), PRINCIPLES "§3.3 captures" (entered `9hp1m2,sepgak`), and "§6a the rest" (reference, "Mapped in wave0.tsv").
- Source: rule 15 says only "It never touches the provenance chain and never performs a capture." PRINCIPLES §3.3 adds the fetch sentence only for what the assistant reads on the open web. §6a corrects it: "Material also enters by received routes: an upload is 'graded received, never fetched'."
- Entry `9hp1m2` adds: "Whatever enters the record is fetched by the system's own capture at a member's or the record's request."
- What is wrong: the added sentence is stated without its context. It is wider than rule 15 and contradicts §6a's correction, and the map does not note the contradiction. The §6a capture point has no entry anywhere: `find upload`, `find received` and `find "graded received"` all return nothing. Its disposition does not hold either. wave0.tsv row 88 defers "the rest" of §6a to specs 03, 07, 08 and 11, and this map defers it back to wave0.tsv.

## Finding 3: the scores correction (§6a) is not carried by `zq7qze`
- Map row: PRINCIPLES "§6a machine grades; a run's start; scores" (same-as `f5jk3n,fxg4qc,zq7qze`).
- Source: "A machine's judgment score is a signal. But 'a combined measure with a stated formula is a computed fact', and rankings built from facts are analysis and allowed."
- Entry `zq7qze`: "...never used to hide or rank what members see." No entry carries the qualifier (`find formula` and `find "computed fact"` return nothing). Without it, `zq7qze` reads as a ban on every ranking.
- What is wrong: meaning lost, and the same-as keys do not carry the unit.

## Finding 4: the drafting row on bias framing drops two clauses
- Map row: How it works, "Drafting: framing under a declared bias statement..." (same-as `vkwbhb,j08amc,ft70ch`).
- Source: "...nothing in it rests on the bias, every finding stands with the bias removed, and every hunch is cleared before publication. An unsupported claim cannot be relabelled as bias. Lying is not bias."
- Entries: `vkwbhb`, `j08amc` and `ft70ch` carry the framing, the disclosure, "nothing rests", hunches cleared and no relabelling. "Every finding stands with the bias removed" is in `kcxtkq` ("must still meet the bar under the 'bias removed' lens"), which the row does not list. "Lying is not bias" is in no entry (`find` returns nothing).
- What is wrong: the same-as keys do not carry the whole unit. Add `kcxtkq`, and enter or home "Lying is not bias".

## Finding 5: `h0kx24` "Providers and the catalogue of AIs" has 2 children
- Map rows: rules 52-53c, 42c, 42d and The provider catalogue.
- What is wrong: the group holds only the subgroups `r74qrx` (7) and `bqzj4k` (11). The bounds rule says a group holds 3 to 12 children. (Its sibling `yext9z` has 3, which is within bounds.)

## Finding 6: reasons the source does not state
- `vdg7nx` (open: `new-version`) why: "The kinds of proposal the machine may make should be a closed list." The spec states no closed list of suggestion kinds; the only "closed catalogue" in the source is the lane's unadopted AI list. This over-claims a requirement.
- `qwxs1r` why: "A list that waits for a release would offer retired or unsafe AIs." Bob's words give no reason.
- Many other reasons are composed too (for example `eesct0`, `c14wnp`, `mnm1vy`, `21djkr`), but they are mild paraphrases. The two above assert something the source does not.

## Inferred rather than confirmed

- Rule 42d is entered settled, from Bob's 21 October words as reconciled by a delegated session on 27 October, against his 14 October ruling. I accepted the recency screen because the later side is Bob's own words and the spec lists 42d as settled. The brief's "delegated entry overrides Bob" trigger could be read the other way.
- PRINCIPLES §6 "decided" (same-as, 12 keys) names "one session (DEC-62)". I could not tell what DEC-62 rules, and none of the listed keys plainly carries it.
- "Closed: what passes through kernel/work" is later-wave. Its product-level clause, that every model turn including a conversation passes payer, disclosure, estimate, gate and metering, may deserve an entry. `fhxaxx` and `qg3bg3` speak of "a member's act" and "an AI act".
- 45a (`n9zdvd`) and the issuer (`37103q`) rest on the branch's `DECISIONS.md` AD57/AD58 only, as the spec itself says. I took them as Bob's answers, as the spec does.
- I checked sources with `canon sources` on 19 keys, not all 128. The challenge `q9sb8vjdc` on `fpr392` exists and follows the layout.
