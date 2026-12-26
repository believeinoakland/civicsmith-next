# H2: intake/sources, "consent" and "what may be shown"

H2-1 defect packages/intake/sources/src/consent.ts:214 (recordAnswer, `cameToLight`)
A withdrawal that waited in an opened part and was sent again before a member recorded it is stored with `opened` null and judgeDoubts isn't called, so consents of ANOTHER source it reaches (the arrival's giver stated here meanwhile, or the `same` secret with a withdrawal kept for one id alone) are never put in doubt. Its later day ends only consents of its own source. Probe 1: S gave a letter and withdrew everything, waiting in the part; here the letter's giver is stated as T, T's consent to a name recorded, part opened. Recorded without a resend: 1 doubt, nothing shown, rests "withheld". Resent once, then recorded: 0 doubts, mayBeShown public answers the name, attributionOf rests "named". So sending the withdrawal twice makes it weaker, and the name may be published.
Breaks: contract, rule "a consent in doubt" ("A withdrawal that waited in the part reaches the same, from when it is recorded"); canon j3d8gp, jp8djv.

H2-2 defect packages/intake/sources/src/doubts.ts:56 (reached, `opened IS NULL`)
Only consents recorded in this very Civicsmith are doubted. A consent recorded in the copy between (B), brought by B's part, stands though a part of the first copy (A), opened later, brings a withdrawal unknown in B. Probe 3: consent recorded in B, B's part opened in C, then A's part with a recorded withdrawal of everything: name still shown to the public, 0 doubts, no To-do. (In B the same opening would have made a doubt.)
Breaks: rule "a consent in doubt" ("each consent it would have ended had it come later, whichever day either has"; table row "put back": as one that holds, which is in doubt once one comes to light); canon j3d8gp.

H2-3 defect packages/intake/sources/src/origin.ts:107 (remembered, `throughInbox: false`), arrivals.ts:26, :57
For an arrival pulled before the copy was put back, whose item is in a part still closed and whose giver was stated here, expunging the document turns throughInbox to false: `reached` becomes the pull's instant instead of null, and withdrawnOf with `given` null counts only withdrawals since the pull. Probe 4: knock, withdrawal an hour later, pull after two hours; put back; giver and withdrawal recorded: before the expunging {stands, day}, after it {none, null}.
Breaks: withdrawnOf ("answered still once the document ... is expunged"; "where that isn't known ... with null every withdrawal of the source counts"), ArrivalGiven.reached; canon 2tmbhk, 39yen6.

H2-4 gap packages/intake/sources/src/doubts.ts:52 (reached)
A consent already ended here by a later withdrawal is put in doubt too when another comes to light, and a To-do asks members to settle what can change nothing. Probe 2: ended consent, then the part: one open doubt, one notice.
Breaks: table of the rule "a consent in doubt": "ended ... until never"; only one that holds goes to in doubt.

H2-5 gap packages/intake/sources/src/doubts.ts:43 (alsoReached)
Every statement of a part that names the source counts, one that a later statement of the same part replaced too. Probe 5: in the first copy the letter's giver was stated S, then U; S withdrew. Here it is stated T with a consent: T's consent is in doubt against S's withdrawal, though the part says U gave it. origin.ts statedOf judges it rightly (the last of the part's alone), so the two disagree.
Breaks: rule "a consent in doubt" ("the part says that its source gave an arrival"); recordGiver ("a later statement governs").

H2-6 standard packages/intake/sources/test/sources.test.ts:4
test/workers/parts.cases.ts (7 cases: the parts, the putting back, doubts, settleConsent, same secret) isn't in the list of case files, so neither `pnpm check` nor ci runs it. Run by hand from this folder all 7 pass today, but nothing holds the promises they are for.
Breaks: canon gjgwft, 2nzkzj; the task (tests move with what they prove).

From the account: its decision "one sent again after its part was opened raises no doubt" is H2-1; nothing else to add for these sections.
