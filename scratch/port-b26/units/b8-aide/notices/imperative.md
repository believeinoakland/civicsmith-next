What goes wrong: an AI's proposal put as an instruction is withheld as `rests_on_nothing`. Tried on 27 December 2026 against a document that names the clerk, the lease and the minutes: "Ask the clerk for the lease of the pier.", "Read the minutes of the meeting.", "Request the lease from the clerk." and "Look for the minutes." are each refused; "Perhaps the clerk holds the lease." and a question pass. Any sentence of a proposal that is no question, supposition or quote may hold joining words alone (`tiesOnly`, `src/judge.ts`), and a proposal has no way to say what it rests on.

What it breaks: `proposeStep` of `slice/steps` asks for what is to be done "on one line", which is nearly always an instruction, so the assistant can propose hardly any step; so too the reasons of a follow, a sweep or a redaction. `edrpre` and `ddebj4` have it propose steps.

What would mend it: an instruction states nothing of the world, so judge only what it takes for so, as is done of a question (`presumedStands`), with the names in it read.

How sure: run, by `checkProposed` itself. It says too little and never too much, so nothing wrong is shown. No real AI was asked.
