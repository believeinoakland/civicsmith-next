# slice/counsel-packets, blind check of 75c53b912 (probes: check/pkg/test/workers/probe.cases.ts)
(paths under packages/slice/counsel-packets unless said)

V1 defect. src/eyes.ts:171-173 (`#owner`, "finding"). Every finding answers "seen", nobody is asked. (a) Probe: a held finding whose question is limited to DUES, challenged in a packet of TIPS by ann who is in both; bo, of TIPS alone, to whom the question is `question_unknown`, gets the packet's head and reason (holds null) instead of `packet_unknown`. (b) Probe: a held finding's question purged: even its maker reads holds null for good, `moved` false (stand-in still says "held"), no `gone`, and can't export (disclosuresFor asks sight of the finding and says withheld). Breaks: head rule "who sees a packet" (a finding on which a challenged statement rests -> packet_unknown), rule "what a version holds" (gone / known to who could see it), yw3b6b.

V2 defect. src/show.ts:149-157 (`holdsOf`, brief). A template's version whose words were expunged in slice/filings: probe reads brief.words null, gone false, moved false. Only an unknown template sets `isGone`; words null doesn't, and the template is no pin, so `moved` never tells either. Breaks: rule "what a version holds" (a template's words are read anew, one held no longer is said to be gone).

V3 defect. src/theories.ts:209-211 (`openRun`). `after` is looked up with no sight. Probe: dee, after the id of a proposal of hidden DUES, gets the later open proposals; after an id that names none, []. The two answers differ, so it tells that the hidden proposal exists. slice/filings/src/proposals.ts:109-111 asks it. Breaks yw3b6b, m3nb22, and "nothing they may not see" of openTheories.

V4 defect. src/judge.ts:102, src/theories.ts:117-122. Words expunged meanwhile are written back. Probe: ann reads v1; bo expunges v1's act and the proposal; ann's next version over seen 1 with the same reason, and the theory by the same proposal, is accepted and all words stand again (a taken proposal is accepted with no look at whether its words are gone; nothing compares the base's words). Breaks: rule "acts that meet" ("no act writes back words expunged meanwhile"), 2tmbhk.

V5 gap. src/eyes.ts:282-285 (`#standing` of an event, a norm). `moved` is told from eventDateHeld / normHeld without asking the call's own read. Probe: a date from a document limited to DUES made to govern; bo's readEvent answers the same day before and after, his packet reads moved true. Breaks the promises of `eventDateHeld` ("shown to nobody ... but by the reads, under a call's sight") and `normHeld` (hidden successor, asks the reads before anything is shown), the head's "told of what the call may see alone", m3nb22.

V6 gap. src/theories.ts:126. Uptake compares only words and remedy. Probe: a proposal naming a norm, taken with norms [], is kept `as_proposed`. Breaks b386fv (as proposed or edited, and the record keeps which).

V7 gap. packages/edge/words/src/words/codes/slice-counsel-packets.ts:20. The mark `privileged` reads "Between a lawyer and a client" and warns of nothing. Breaks k8qf1p ("marked privileged, with a warning on sharing outside") and `PacketMarks` ("warns against sharing it outside").

V8 standard. src/values.ts:16-20 (`refuseOf`). The field at fault is told as `value`, so a member reads the bare identifier ("challenged", "about"), and no word is bound in edge/words. It is a code: `RefusalFact` (code is bound to words at the edge), p16-refusal-facts.md, the task ("each fact has its words"), 19f91f. "theory" and "counsel" are besides no names of the arguments (`says`, `name`/`of`).

V9 gap. src/judge.ts:84, 87, 161, src/theories.ts:233, src/show.ts. `packet_unknown`, `action_unknown`, `template_unknown`, `proposal_unknown` of setTheoryAside carry no items, while determination_unknown, question_unknown, norm_unknown do. Breaks rule "what a refusal tells" (what it concerns stands in its items by its id).

V10 gap. packages/edge/words/src/words/acts.ts:1685-1688. The warning of `expunge_from_packets` speaks only of a version's words; the act also destroys a proposed theory, of which nothing is said. Breaks the contract of expungeFromPackets ("or proposals") and 19f91f/ the act's warning.

V11 standard. src/state.ts:10,12: the table names `stoodOf` (eyes.ts) and `writtenOf`, which don't exist (`Eyes.stood`, `writtenAt` in show.ts). src/theories.ts:60: "and why it was set aside" is not what `saidBy` answers. Breaks 253mer.

A1 gap (from the account). src/show.ts:137: a version whose disclosures the call may not all see reads `holds: null` even for one who sees all that the version pins, its maker too. The head's table says that such a call is given the version whole; only the file is refused for it (`PacketWithheld`: "or that its file must disclose"). The page accepts it as a tradeoff because `holds` has no place to say that a disclosure is missing: that is a gap of the contract, to be reported with a recommendation, not a promise to let go.
