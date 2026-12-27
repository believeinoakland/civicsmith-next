# What J2 finds (branch claude/sm-b8-aide, pushed, all checks passed)
Read paper.md (p19/b8-assistant) D3 to D5, F2 to F6, and account.md here. slice/assistant's own half is done; what is left is in packages/app/plane, but for `handed.ts`.

1. **`parts`** (F3, D4). src/tools.ts, `toolsGiven`: every tool has `parts: null` at five places (the `reads` helper, two `web`, one `capture`, `PROPOSALS`). Give each its list. The assistant offers a tool where `parts` is `null` or has the run's part (`toolsOf`, slice/assistant/src/tools.ts); the receiving op and `WorkTaken.only` always. 140 tools now, 124 at most in one part. Bounds and measured first lists: paper, F3 and D4 (`ask` 23 tools in 28,100 bytes of 30,000; `explain_rule` 16 in 18,900; `draft` 20 in 20,000; `check`, `explore`, `extract`, `case_account`, `investigate` within 37,500 to 46,900). A tool's size is its name, purpose and form as `toldAs` gives them. Measure once, add no check. tools.test.ts says "144"/128 nowhere but the 128.
2. **`ofProject`** (F1, D3). Same file, `PROPOSALS`: `ofProject: null` for all; the comment above it says that it isn't said yet and goes. It is called with what the AI sent (`{ request, proposal }`) and the run's project or `null` (`takesOf`, slice/assistant/src/composed.ts), before the words are judged. By their forms these take a project, at:
   - `proposal.project`: propose_statements, propose_hypothesis, propose_comparison, propose_drafting, propose_theory, propose_standing, propose_follow, propose_for_registers;
   - `proposal.norm.project`: propose_to_norms (only where `norm` is there; its `open.args` reads the same place); `proposal.place.project`: propose_step (only where the place is a project's; look at the forms of `place`); `proposal.proposes.for.project`: propose_reading (a variant alone).
   - propose_judgment's `pair.a.conclusion.project` and `pair.b...` are other teams' or projects' conclusions, named as what is judged: leave them, `null`.
   propose_hypothesis's form says "Always null: the run says which project": read its owner before you put one in. Comparison and drafting may need a project that a run over none lacks: the owner then refuses, as the contract says.
   Test in tools.test.ts: one project at each of the four places, and one with none.
3. **`same` for a comparison** (F4): src/tools.ts `[proposeComparison, "propose_comparison", listed(openComparisons)]`; compare act, office, norms, and each row's `requires` and what it names; never `reading` nor `found`.
4. **`isAlike` in one spelling** (F5): line ends, NFC, trimmed, both sides (`spelled` in slice/counsel-packets).
5. **`[declareStake, "says"]` out of `DRAFTED`** (F6), src/assisting.ts, with its import. Then `OFFERED` against `AssistantStart.offers`'s new words: none with an effect outside that can't be taken back, none that begins a determination or lays, leaves out or says anything before a norm's question (D5). Read each; I did not.
6. **A determination in `requestConcerns`** (F2): its project by `determinationLine`; `knownIds` too (`OF_A_PROJECT` has ACTN and OUTG). The other half of F2, the subject of `askForTheories`, is J3's. `overFor` in slice/assistant/src/handed.ts needs nothing once `concerns` knows the determination; look.
7. Already done, though the paper gives it to J2: `accuses` given (compose.ts), `writeTemplate` from slice/filing-templates, `replies: null`, the plan parts taken out.
8. Then docs/engineering/slices/port/owed/six-assistant.md: counts of tools ("140 in all and 124 at most", "109 ops that only look", "so that no part has more than 128"), the fields and acts, what each decided with its tradeoff. pr.md is still the old one of p19/b8-assistant: made new by J4.

For the coordinator
- Notices met by this branch once it lands: nxv1js2ms, nfmjy3d3j, nz953m7qb, nwf3867d3, ne4qycd8t. Closed by the lander.
- ui/ai must show, when it comes: Civicsmith's own statement under `determinations`; `StoppedBy` (with `limit: null` and `limit_reached`, that the limit is the provider's); `ownBrowser` as a link.
- Checked with `canon package-keys --check` (right). `pnpm check` need not run again for what isn't changed.
