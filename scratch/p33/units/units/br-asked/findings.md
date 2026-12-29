# Blind reading of unit 18 (written before account.md, body.md and left.md were opened)

Read: n7bb45kqx, nbxh6a7e9, items 1128, 1144, 1154, canon vq7txc fahg3b 72p2gr 6kg9g3 mhtmea, the design, the diff, the code around it.

1. **A longer time that can't be told reads as none** (`calendar/src/told.ts`). Where a rule allows an extension whose day can't be
   counted (`trace.extension` undetermined, found/civil-time rules.ts 934 and 1038), `longer` is `null`, which the contract gives
   the meaning "it allows none". How this date was worked out shows "Undetermined" there. To mend.
2. **The longer day comes without what it was counted by** (days, calendar or business), which the page tells. To mend.
3. **A day with an open end** (`2026-12-01/..`, an event's) gives `due: null` and `why: null`, against the contract. To mend: `due_open_end`.
4. The practice an office was seen to follow (`observed`), which the page shows beside, is left out without a word in the contract. To say.
5. `hour` isn't explained to the AI: after 17:00 of the day it is still `on_the_day`. True as the contract has it, but the AI must be told.
6. **Sight of what is chosen:** asked twice (as the member, as the run), and again at the hand-over with what is kept from AI. No leak
   found: ids and documents in the request are those the run sees; `out_of_reach` is told only to who sees the thing. What is kept
   from AI is refused only at the hand-over, since a member's own sight doesn't have it; the contract says it is refused at the asking. To say.
7. The assistant writes nothing: `work_out_deadline` is a look; `ask_for_analysis` is refused to it (`assistant_fenced`).
8. **`route_absent`:** true. `registerRoute` is called once outside tests (app/plane assisting.ts, the assistant's). The page's notes promise
   that "the request comes to you"; only the refusal, after the button, says otherwise.
9. **76 hundredths.** The bound (docs/engineering/slices/port/owed/six-assistant.md) keeps a plain question from spending its tokens on being told its
   tools again at each call. Rewording it from "under three quarters" to "some three quarters at the most ... 76" loosens it. To fit instead.

## After the writer's notes
- 1, 2, 3, 5 mended (`told.ts`, contract, model-uses); 4 and 6 said in the contract; the columns of a table whose document is held back are refused (`asking.ts`): commit eb885e5a8, and be79d362f (figures in a comment and the owed page). Nobody but the lander has read these two.
- 8: real. `kernel/work` can't mend it alone: a new package with a table for the member's route, registered by app/plane. The page's notes and the refusal's words were left: nothing is installed while the notice (np97jx0rb) is open.
- Second gap real: no `ui` package names open/accept/set_aside_analysis_proposal. ui/subjects, on Calculation.
- 9: the writer's 76 was measured too low. By the measure of 27 December: ask 31,804 of 40,000 (80), check 39,699 of 50,000 (79); without the tool 76 and 77, so main was over already. Told once, `orNull` of kernel/ops brings them to 73 and 72: notice raised on kernel/ops `shapes` (flaw-ornull.md). Not done here: it reaches every tool and slice/assistant, which isn't opened.
- ids.txt: both rightly closed by this branch.
