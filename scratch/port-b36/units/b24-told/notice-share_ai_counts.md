On slice/ai-use `shareCounts` (`share_ai_counts`), kind flaw. Weight 3. Ending the sharing of counts is said to send them.
Way: an administrator, the team's AI settings, "Counts", while they are shared: the button that stops it (ui/ai src/searching.ts, `screen.ai.counts-stop`, `args: { on: false }`).
Said: "Numbers of how the assistant was used leave your team's Civicsmith, never what was asked or answered. This leaves your team's Civicsmith. Someone outside will see it."
So is: with `on: false` src/counts.ts writes the setting and its history and arms the scheduler; `sendCounts` then returns at `!chosen.on`, also for the days that had ended and weren't sent yet. Nothing leaves from then on.
Cause: one op for both, with one weight (`SENT_OUTSIDE`, src/declare.ts) and one text (edge/words src/words/acts.ts).
Should: an act of its own for stopping, with nothing outside in its weight: "No more counts are sent. What was sent before can't be taken back." `shareCounts` then only begins it. As `takeAccountOff` of slice/public-read.
