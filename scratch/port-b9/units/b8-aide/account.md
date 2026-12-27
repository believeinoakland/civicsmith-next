# claude/sm-b8-aide: the assistant without plans, and job J1 (27 December 2026)
Over main 93246043d. No pull request, no notice closed, no real AI asked.

## Built
1. **The package alone** (first commit, 9d3d0eefb): slice/assistant and what it changes in slice/ai-use, slice/run-kinds, fleet/agent, app/plane, edge/words, slice/restore, e2e/journeys. What of plans was left out: plan-parts.md. slice/assistant takes only a type of slice/plan-replies; the work that a recorded reply starts is `AssistantStart.replies` (D8), `null` in app/plane.
2. **slice/answer-check** (D1, D2; `nz953m7qb`): `accuses` asked first of every sentence, wherever the check is asked; `determinations` in the form, the check and `resultWithout`.
3. **slice/assistant, run-web** (`nxv1js2ms`, `nfmjy3d3j`, `ne4qycd8t`): `StoppedBy` kept with a wait (`until`) and an end (`refused`), whose owner is judged as each is read; `ownBrowser`.
4. **slice/run-kinds** (`nwf3867d3`, by its comments): `parts`, `ofProject`. The assistant's half of both is coded too (`toolsOf`, `takesOf`), since its contract promises them; the lists themselves are J2's.
5. Words: `verdict_given`, `limit_reached` (it told everybody to ask the owner to raise a limit that may be the provider's).
Checked: `pnpm check` of the ten packages changed passed (.turbo/check-1798377014044.log); e2e/journeys type-checked only. slice/assistant's contract: 94,220 bytes.

## Where it differs from contract.diff, and why
- `StoppedBy.code` is also `account_absent` or `secret_unreadable`: an account can fail as a call is to be paid for, after it was chosen. Its comment says so, and that an owner hidden at the refusal itself stays untold.
- `parts`: what a package's work alone allows (`WorkTaken.only`) is offered whatever the part, else the judge of a pair could lose its one look.
- slice/counsel-packets' part of the diff is not here (J3).

## Found while coding
- **"Whether" was withheld by the check's own list** (`verdict` in lists/english.ts has "violated"), so no theory ("Whether the session violated § 54956.9") could ever have been proposed. What the finder passes over behind "whether" is now left out of that list too. The finder doesn't say what it passed over, so it is asked a second time with "whether" taken out, and the difference is it.
- `accusingWords` passes over words in quotation marks, and a mark set around one word ("violated") would have hidden it. So the finder sees the text without marks, and what is a quote is told by what the run read.
- No AI is told anything of the fields of an answer. `determinations` alone has a sentence in its form, or no AI could know what goes there: "The id of each determination you read that bears on what was asked. Say nothing of what it states." It is no rule of the 23 (`mhtmea`).

## Tradeoffs
- A rule told in an AI's own words ("whoever violates this section pays"), a denial, and a question without "whether" ("Did the council violate the Act?") are withheld as `verdict_given`, and mended once. Before, a question put back passed the second list (`accuses`), never the first.
- What a member who left may still read is judged with no finder, since `resultWithout` isn't given one: the words passed it before. A verdict word behind "whether" is let stand there for the same reason.
- A determination is known by its id's prefix (`DETR-`), as slice/action-keeping does.
- An account's end is told with the owner as it was kept: were the account to change hands, the old owner is told.

## Open, for the blind reader to judge
- app/plane gives `parts: null` and `ofProject: null` for every tool, which its contract calls "takes none". That is false for ten of them (left.md), so F1 and F3 stand until J2. **This branch may not land before J2.**
- A passage that a document has, given in a proposal without marks, is judged as the AI's own words, as before; with the finder "in compliance with" is now stopped there too. The proposals I know of name places and not words, but I did not read every form for it.
- `limit` is `null` for the provider's own limit; the refusal's words now fit both, but whoever shows `StoppedBy` (ui/ai) must say which it is.
