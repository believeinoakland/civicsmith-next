# br-installer: blind reading of 5feb7c795 and da8bfcb90, mended in c6e3340f2 (and f16fa85bb where unit 3 needed it). No test was run
Contract (5feb7c795): no contradiction found. One comment ran past the line; reflowed.
Unit 2 (da8bfcb90), what was looked for:
- A credential kept, logged, shown, in an address or sent elsewhere: none found. The token leaves `Permission` only by its cookie, the Authorization header to api.cloudflare.com and the body to dash.cloudflare.com; redirects aren't followed; no console; a copy is asked with no header of ours.
- A sign-in started, finished or replayed by another: it can't be finished or replayed (state in a __Host- cookie, PKCE, cookie taken away at use, 15 minutes). FOUND: any other site could END one that goes on, by sending the browser to /callback with any state, since the proof's cookie was cleared then too. Mended: an answer without this browser's own text changes nothing. (Starting one from elsewhere is stopped by the Origin check, which unit 5 owes.)
- A thing of the team's taken for the copy's: no; marks and name together.
- A retry doing something twice: no. The code for the permission is asked for again after a 5xx: a second use of a code is refused, "failed" is told, nothing is made.
- An untruth: FOUND, small: Alaska's last islands (173 east) were "eastern North America" and Asia's farthest east (-172) "the Middle East", as the nearest place of a record that can never be moved. Mended.
Its 25 cases read line by line against the code: all hold. Two got one line more each (permission, account).
Looked at and left: no time limit of our own on one question to Cloudflare (its own front answers 524 after about 100 seconds, which is asked again); a second visit to /callback after success says "failed" though the permission is held (not in the history, since it redirects; the page asks `look`).
Account.ts was changed since by unit 3 (one list of Workers, `askOutside` moved to outside.ts), without a change of what it answers.
