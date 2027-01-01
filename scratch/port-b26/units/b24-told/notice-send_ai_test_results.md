On slice/ai-catalog `sendTestResults` (`send_ai_test_results`), kind flaw. Weight 3. Choosing not to send a test's results is said to send them.
Way: an administrator, "Test an AI that isn't listed", a test that is over: "don't send" (ui/ai src/testing.ts, `settle(false)`).
Said: "The sealed results leave your team's Civicsmith and may help other teams choose. This leaves your team's Civicsmith. Someone outside will see it.", on the button and in its dialog.
So is: nothing leaves. src/own-ai.ts, `sendTestResults`: with `send: false` it writes `sent = 0` in one row and returns, before the sealed results are even read; `reach.send` is asked only with `true`.
Cause: one op for both answers, and the weight (`SENT_OUTSIDE`, src/declare.ts) and the words (edge/words src/words/acts.ts) are an op's, whatever its arguments.
Should: an act of its own, with nothing outside in its weight, for keeping the results here: "The results stay with your team." `sendTestResults` then takes the test alone and always sends. As `takeAccountOff` of slice/public-read.
