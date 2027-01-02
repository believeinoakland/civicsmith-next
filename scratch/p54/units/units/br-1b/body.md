The lists of rule questions are held and found, English has its accusing words, and Port Ellery has two lists.

This is unit 1b of `docs/engineering/slices/contracts/determinations-answers.md` §8 (items 990, 991, 994, 995, 1004). `found/rule-questions` reads the lists; this package only holds them and finds them. No list of California or Oakland ships here: those are drafts that nobody has checked.

**Where a list stands.** One file each, `src/lists/<place>/<list>.ts`, its newest version alone; `src/lists/held.ts` names them with their digests; `src/lists/past.ts` has a line for each earlier version, none yet. A list edited in place fails the package's test, so a shipped list changes only by a new version. A profile names its lists in `rule_lists`; `validate` refuses one that isn't held or is named twice, and a body in `whose` that the profile doesn't name.

**How a rule finds its list.** By its words, whole: letter for letter, but for spacing, a hyphen at a line's end, a PDF's joined letters and how a mark is drawn. One amount changed is `other_wording` where the citation names the same code and section, else `none`.

**Decided here, technical.** Two places may pass one text with other exceptions and other calendars. So a citation given must have the numbers of the list's own, each whole: "Marlow Code § 4-21" isn't "§ 21", nor is "Bylaw 21, § 9". It may stop at the section ("Gov. Code § 54954.2" for "§ 54954.2(a)(1)"). Any other finds no list, and is told so: `other_citation`, new, with the lists that have these very words. *Tradeoff:* a rule cited only by its ordinance's number or a popular name, or by nothing, gets no outcome until its citation is mended; the other way, one city's calendar could judge another's act.

**A list is for the bodies whose records it names.** The profile of the list's own place says so in `whose` beside each list; what another profile says of it counts for nothing. A body seeded from another place's profile is that place's, whatever its name, and a department's name tells only beside its city's. The question is asked with the office and each body it is part of, and for any other body the answer is `other_body`, with the lists that have these words. *Tradeoff:* a department that a team holds without its city gets no outcome until the team records that it is part of it; the other way, an outcome could rest on another place's minutes and closed days.

**Accusing words in English** (`accusing_words`, canon `c02xkd`): exact words and phrases in all their forms, such as "violated", "in breach of", "broke the city's own rules", "failed to post", "did not comply", "the rule was not followed", "unlawful". Quotations stay free: `accusingWords` of `found/rule-questions` leaves them out.

- *They miss* what is said in other words ("the mayor ignored the council", "went behind the board's back", "exceeded its powers"), a rule called by its name alone ("ignored Measure A"; a section by its number is known), and words of wrong that name no rule ("corrupt", "covered up").
- *They stop, though harmless,* a denial, a question or a condition in the same words ("did not violate"), a private person's failing ("the tenant failed to pay"), and somebody else's words told without quotation marks. "Did not post" says the same fact and is free, and so are "failed to appear" and "the motion failed".
- They were measured on no documents, and say so (`UNMEASURED`).

**The two lists of Port Ellery,** both invented, and both whole by the newest `readList`, which reads only sentences whose every word is known:

- *Contracts over £50,000* need the Selectboard's vote before they are signed, unless an emergency order names them, or a statute of its own frees them. Its record is the minutes of the nine years before the signing, which reach back past the bylaw's making, since the rule doesn't say how long before a vote may be; the Town Clerk's certificate does instead. And a contract that stands in a consent calendar without a word of a vote is no silence there.
- That no emergency order was made at one sitting is no longer a word that undoes an order made at an earlier one: with it, an exception that held could read as none, and a signing as against the rule. The words now account for that sitting alone.
- What a contract is for ("for the quay") can be any word, so a passage that says it isn't read, and the samples show that. *Tradeoff:* such minutes leave the case undetermined until the clerk's certificate or plainer minutes are laid; the other way, a word nobody foresaw could turn a reading round.
- The clerk's calendar isn't taken to list every sitting of its year (`yearly: false`), since nothing says that it does. *Tradeoff:* a silence of the record then needs one calendar that covers all the days, or the clerk's certificate.
- *Answers to complaints:* within 10 business days, and sent "promptly", for which nothing sets a measure.

Port Ellery's amounts are in pounds, so its profile now holds "£" as a currency sign. Between them the two lists come to all five outcomes.

**A kept pass now sees this data.** The record of passed tests counts what a package uses of a contract by its type, and the type of a list, a profile or a word tells nothing of what it says; so a check said "Passed" while both lists failed, in `ci` too. Nine packages whose tests hold that data itself to something now name its files as inputs, each only those it reads: `found/rule-questions`, `found/recognisers`, `found/readers-civic`, `found/register-files`, `found/civil-time`, `found/calc`, `found/passages`, `kernel/instance` and `slice/answer-check`. `tools/build-cache/README.md` states the rule. *Tradeoff:* the suites that only set their tests in Port Ellery don't name it, since a word changed there would then run nearly all of them (item 447); what such a change does to them is met when they next change, or in the full run before a release.

**Checked:** `pnpm check` of `found/jurisdictions`, of those nine and of `edge/words` passes. The test that holds every shipped list to `readList` now fails if it finds none to read.

Nobody must act: `canon merged --dry-run` names no package that uses a changed item.

It closes the notices nchv6b79j, ndzf3kc45 and nwxac6e0a. It settles nv7kvaqmr (item 1015) too, with no change: the shipped account of an infraction is a letter to the office itself, and none for the public or the press ships here.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
