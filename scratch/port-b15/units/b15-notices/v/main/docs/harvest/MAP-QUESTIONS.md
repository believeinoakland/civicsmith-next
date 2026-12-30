# The map revision's questions for Bob, checked

17 December 2026. The eight questions of `MAP-CHANGES.md` ("Questions for Bob"), each checked against the map, the specs and the canon by a read-only worker before being put to Bob. The findings, with file and line evidence and what each worker inferred, are in `../specs/verification/MAPQ-*.md`. Where a check changed a recommendation, the change is said. Each recommendation is the session's, not Bob's.

Question 9 of `MAP-CHANGES.md` ("item teams" in spec 11 and `OPEN-QUESTIONS.md`) needs no ruling: both already read "item groups" (spec 11 L149, L343; `OPEN-QUESTIONS.md` L115).

## 1. The stewards' service and the beta (changed)

**Found** (`MAPQ-1-public-release.md`): K2799 (Bob, 11 October 2026) says "Build the reporting facility. I'll get you the email address to use before a public release goes out." Bob named the address on 26 October (K5298, `stewards@civicsmith.org`), and the alpha 0.87.0 was released on 27 October (K5350) without the service deployed. So the address condition is met, and whether the beta is public no longer decides anything. No entry says who the beta goes to. What does decide it: the civicsmith.org "Teams at work" listing, which the stewards police (§6 items 51, 72), is part of the site, and the site is in the distribution wave (spec 15 rule 86). `stewards` depends only on wave 1 modules. Spec 15 L332 ("address not set") is stale against K5298.

**Recommendation:** move `stewards` (879 lines) into the distribution wave because the listing it polices ships in the beta, whatever the beta's audience; correct spec 15's stale line.

## 2. Where obligations live (stands, with two additions)

**Found** (`MAPQ-2-6-7-obligations-contracts.md`): the Capability Ladders §3 make obligations the thread joining the dimensions; K1439 (5 October 2026) made `duties` a module of its own and nothing later moves it under law. `duties` reads `standards`; `standards` never reads it; 23 modules use it. Two problems to fix in the contract: `people` imports `duties` (`people/index.mjs:28`) while `duties` reads `lines`, so `substrate/organisations` and `substrate/obligations` would import each other; and spec 17d rule 23 lists four source kinds for an obligation with no contract clause among them, though item 77 has a contract's deadline bind its parties. An alternative Bob has not seen: the canon's own "Organisations and obligations" ladder (Ladders §5) pairs them.

**Recommendation:** `substrate/obligations`, a dimension package of its own, in S2. Break the cycle by having organisations ask obligations through a registered read (obligations depends on organisations, not the reverse), and add a contract's clause as a fifth source kind.

## 3. Local facts in the spine (stands, stronger)

**Found** (`MAPQ-3-local-facts.md`): local facts are members confirming a profile's holidays, office hours and time zone, and the team's own zone (old `build/requirements/local-facts.md` L13): calendar time, which the Ladders place in Time L2. The deciding point: `progressions`, already in S1, reads the governing zone through local facts (its R16), so putting local facts at the start of S2 would have an S1 module read a later wave. Its one later import (`lines`, S2) is optional, with a fallback. The earlier move to layer 5 (K1438, 5 October) was a delegated session's, not Bob's.

**Recommendation:** accept: `local-facts` in S1, RESHAPE, provisional. The member-drafted rules part (its R10-R18) may later sit better beside the norms core.

## 4. The twelve modules still after the beta (changed: seven move before it, four waves corrected)

**Found** (`MAPQ-4a-…`, `MAPQ-4b-…`), by checking who imports what in the old code:

| Module | Was recommended | Now | Why |
|---|---|---|---|
| `case-tensions` (980) | before, likely spine | **wave 6** | `publication` creates it and calls it inside its acts. Its R4 tensions read imports `contradiction` (U), so R4 waits for U |
| `review` (1,727) | C | **C** | §6 item 69 presumes review copies |
| `case-inputs` (1,602) | decide with action | **split: wave 6 and action** | `case-authoring` (wave 6) imports it to publish; it holds spec 13's "what changed" and acknowledgement rules. Open requests and carried outcomes wait for action. Its import of `publish-schedule` is cut |
| `project-stage` (381) | C | **wave 6** | `link-sweep` (M) reads it, and M comes before C |
| `doc-clean` (1,157) | C | **wave 6** | `case-carriage` (wave 6) imports it |
| `image-cover` (1,348) | after | **wave 6** | Spec 13 rule 67 (Bob, 8 October, DEC-180): published photos are covered copies without camera details; `case-carriage` and `doc-clean` import it |
| `retrieval-browse` (1,449) | with find or M | **wave 4** | The old `retrieval` imports it; each kind lands with its dimension |
| `provenance-routes` (1,233) | provisionally after | **after** | `retrieval` uses it only for a route marker; the chain rules the beta needs are `provenance`'s, wave 1 |
| `publish-schedule` (682) | after | **after** | Publishing at a set time is optional (spec 13 rule 61) |
| `network-notices` (1,408) | after | **after, if Bob accepts the cost** | It seals each week's acts for every open project with independent timestamps; weeks worked before it arrives can never be sealed. The alternative is to carry its weekly seal (R14) alone into wave C |
| `translations` (1,027) | after | **after** | Provided the word list keeps stable keys from wave 1 |
| `stewards` (879) | question 1 | **dist** | Question 1 |

One error in the tenth revision itself, found on the way: `sources` was moved to wave C, but `case-carriage` (wave 6) imports it (old `build/modules.json`). It belongs in wave 6. That is a correction to the map's proposal, not a question, and will be made with the rulings.

**Recommendation:** as in the "Now" column. The one cost for Bob is `network-notices`: accept that work during the beta goes unsealed, or carry the weekly seal alone into wave C. I recommend carrying the seal: it is the one part that cannot be added later, and the proof of activity it gives (spec 13 rule 153) is worth more the earlier it starts.

## 5. Asking, drafting and transcribing through `kernel/work` (changed)

**Found** (`MAPQ-5-kernel-work.md`): the canon does have a conversation that writes nothing (the assistant pilot, read-only), but it ran as the same construct as the AI's other work: same credential class, fences, running-session screen and observation log. Keep-away (spec 11 rules 20, 43) and the payer, disclosure, estimate, gate and metering rules (40-48) bind every AI use, conversation included, and the AI design lane treats `ask` exactly as drafting and transcribing. So the earlier recommendation's reason (apply those rules "in one place" by routing record-bound work through `kernel/work`) fails: they would sit in two places. In the map they are not `kernel/work`'s job anyway.

**Recommendation:** three properties, each enforced once. Every model turn, conversation included, passes the assistant package's one seam (payer, ordered list, disclosure, estimate, gate, metering). Every read the assistant makes goes through the ops its caller class may reach (keep-away, reading limits). `kernel/work` routes only work a package asks for, which a member or the assistant may do and which returns a proposal. Whether anything enters the record is decided by the op that receives it, which holds what the assistant sends as a labelled proposal (rule 12a, §6 item 53). Edge cases are settled when the two contracts are written.

## 6. A contract that commits a body to a standard (stands, with one exclusion)

**Found:** the canon is silent on the case; the recommendation fits items 59 and 77. But spec 17e rule 98a lets "a dated event the record holds" be an adopting act, and a contract's signing is one, so read literally a signing could make the standard bind the body as a norm, and rule 64 would then let the body be called nonconforming.

**Recommendation:** the standard binds the parties as a commitment under the contract, like a contract's deadline (item 77); a failure is a breach of the contract, never presented as unlawful unless a law adopted the standard. Exclude a contract's signing as an adopting act under rule 98a, and have the standard's "whom it binds" read (17e rule 66) list commitments made under contracts. The alternative (treat the commitment as an adoption, so "nonconforming" may be said, never "unlawful") blurs item 59's separation of contracts from norms.

## 7. The contracts package's own record (stands, sharpened)

**Found:** the canon never designed it. Its last design (K2064 D9, 7 October) held contract text in the norms' shape as a `standards` kind; item 59 removed the kind but not the reason the shape fits (instrument, version, portion, per-provision force, versioned text for amendments).

**Recommendation:** design terms, value, period, amendments, renewal and termination with the contracts package's contract, after the norms core. Put the shared shape (instrument, version, portion) below both packages, not in the norms' storage, so a clause is shaped like a provision without being a norm. Fix how a clause is identified before obligations are adopted from contracts (question 2's fifth source kind).

## 8. The wave names M and C (stands)

**Recommendation:** keep them; rename freely. After question 4, C holds the case's account, the docket, the held case check and `review` (`sources` moves to 6).
