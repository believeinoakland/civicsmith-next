six-run-kinds: slice/run-kinds is written to its contract. Branch claude/six-run-kinds, worktree /home/user/six-run-kinds, commit 31d265669, over claude/six-answer-check at 3701d2530 (pull request 831, open when I began). Not pushed, no pull request: my task named neither.

DONE
- packages/slice/run-kinds, new: contract.ts (the paper, moved out of splits/contracts, bound to src/kinds.ts, nothing left declared; 15,090 bytes), CLAUDE.md with its key list, package.json, tsconfig.json, test/kinds.test.ts (6 tests), test/contract-types.ts (types). No turbo.json: its tests read nothing outside the package, as with slice/answer-check.
- src/kinds.ts holds three tables, each fact once: PART_USES, ASKED_PARTS, KINDS (the head's table). runKind takes its uses out of the part's, so a row can't add one.
- edge/words: codes/slice-run-kinds.ts words ToolUse (run-kinds) and AskedFor's "is" (run-kinds.asked-for.is); package.json, tsconfig.json, index.ts; test/unmet-types.ts lists RunOpenedBy, SaidBefore, DraftField and ToolGiven as met by nobody.
- Root tsconfig.json and pnpm-lock.yaml; the links to the paper in owed/six-assistant-contracts.md and splits/assistant.md; the unit's page docs/engineering/slices/port/owed/six-run-kinds.md.

CHECKED
- pnpm check packages/slice/run-kinds packages/edge/words: 0 failed. biome clean on both folders; both key lists current; canon merged --dry-run: no notice would be raised.
- Once, by a throwaway file since removed: 20 real ops and 11 real kinds of work on main fit ToolGiven["op"] and WorkTaken["kind"] with no cast.
- Once, by a script: for every part, read, web and capture in PART_USES agree with whether PART_BOUNDS of fleet/agent allows any. No test holds the two together; CLAUDE.md says to look there at a change.

CONTRACT CHANGES (no users yet)
- One comment: propose_version is "Another version of what a question rests on", not "Another wording of a question", since suggestVersion of slice/citing takes an account with its legs. Otherwise the paper's words.

NOTICES: none taken. canon notices --below slice/run-kinds: none in the way. The same for edge/words, which depends on every package, names 52 open ones, on slice/docket, filings, understanding and others; none is on edge/words itself. I judged none of them; none is on a file this unit changes.

DECIDED, technical, for the blind checker above all: THE PAPER GIVES PART_USES' FORM AND NOT ITS CONTENTS, so what each part has is my choice, by the canon, each part's own test in found/ai-gate, and PART_BOUNDS. The table is on the unit's page. The choices with a cost:
- ask: read, web, capture, and proposes a step, something standing, a guide, a calculation (zjwnw1, gqnn38). Nothing raised unasked, since its test measures no false alarms. Cost: asked what is worth citing, it can only answer; the member starts a "read".
- explore: no passage and no reading (gws219: extracting only when a member asks), no capture (0gw5ah). Cost: it finds a document, question, step or hypothesis, never the very passage.
- check: no propose_account, flags on unsupported sentences included, as that use is measured with case_account (nyh9e4). Cost: a check raises a question there instead.
- draft, explain_rule: read alone. interview, transcribe: none (their bounds allow no look). A request handed over has its receiving op besides, by the contract.
- propose_judgment stands with check, so a general check run has the use too; that a judge sees only two sides (qtt0qv) is held by WorkTaken.only, and proposeJudgment refuses an AI not measured under its own instructions.
- propose_guide stands with ask alone, not draft: no run of draft's could reach it but a field's or a note's.

FOR THOSE AFTER
- The lander: 831 first, then merge main in. Land this alone.
- slice/assistant's contract on main still declares the items taken over here, as the task says; its own paper takes them out.
- app/plane, with slice/assistant: suggestHeldCapture of intake/review may now be given as a tool with open null (n95s96ker, mended by 698); six-assistant-contracts.md still says it can't. On the page.

QUESTIONS FOR BOB: none. MUST ACT: slice/run-kinds * -> none.
UNCHECKED CHANGES: all of it awaits the blind check.
