# Blind reading of 1028, before the builder's account (suspects, each to be tried)
1. silence.ts: a day listed twice (two meetings) needs one document only -> silence with a meeting's minutes missing.
2. silence.ts: keeper's letter on ONE meeting ("at its meeting of 24 February took no vote") reads as never.
3. silence.ts itemOf: accounting word of another matter in the sentence; "24-118 was not withdrawn"; "request that 24-118 be withdrawn was denied".
4. reader.ts called(): "Answered: / Next review: 5 May" takes the wrong day (no break at ; or a new line or a second label); "received by e-mail, answered 20 March"; table header rows; "increased by $5,000 to $55,000"; "$45,000 per year"; "$48,000 plus $9,000".
5. passages.ts: "not yet approved", "never approved", "not a regular meeting" read as the thing itself.
6. byCounts ignores the words of a lost motion.

# What was tried (scripts in chk/), and mended in f3887ab6d
False outcomes found, each now not known, each with a test:
1. FALSE NOT FOLLOWED. A sentence on two matters (the named limit), "24-118 was not withdrawn", "the request that it be withdrawn was denied", "withdrawn from the consent calendar" (then voted apart), "motion to amend failed": each accounted for the item, so the record read silent.
2. FALSE NOT FOLLOWED. A clerk's letter on one meeting read as "never". Two meetings on one day needed the minutes of one.
3. FALSE NOT FOLLOWED. "Answered: (blank) / Next review: 5 May" read as answered on 5 May; so did "to be answered by 5 May".
4. FALSE ASKED NOTHING. "$45,000 per year", "$48,000 plus $9,000", "increased by $5,000", table rows, "$72,O00" (read as $72), words and figures that differ.
5. FALSE FOLLOWED. "not yet approved", "motion to deny it was approved", "be approved", counts of another motion.
6. Clerk's "was not posted" could never count where "posted" is a word of the list (mended: longer phrase governs).
Held: order of laying (some 2,600 random sets, no difference); evidence added one by one: a stated outcome changed only where a later paper showed a record incomplete; Brown Act 72 hours, CPRA 10 business days over Veterans Day and a weekend, by-then captures, another zone's clock, council award with reconsideration, lost votes, two contracts of one vendor.

# Left to whoever writes a list (no program can tell)
- `terms.needed`: a term that the minutes don't use (a contract number, where minutes give a resolution or file number) reads as silence, so as "not followed". Need the contractor's name or the clerk's file number.
- `absence.from` too late misses an earlier vote; `once` for a thing that can be done again (an agenda posted, then posted anew) gives a false "not followed".
