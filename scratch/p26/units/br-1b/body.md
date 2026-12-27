The lists of rule questions are held and found, English has its accusing words, and Port Ellery has two lists.

This is unit 1b of `docs/engineering/slices/contracts/determinations-answers.md` §8 (items 990, 991, 994, 995, 1004). `found/rule-questions` reads the lists; this package only holds them and finds them. No list of California or Oakland ships here: those are drafts that nobody has checked.

**Where a list stands.** One file each, `src/lists/<place>/<list>.ts`, its newest version alone; `src/lists/held.ts` names them with their digests; `src/lists/past.ts` has a line for each earlier version, none yet. A list edited in place fails the package's test, so a shipped list changes only by a new version. A profile names its lists in `rule_lists`; `validate` refuses one that isn't held, or is named twice.

**How a rule finds its list.** By its words, whole: letter for letter, but for spacing, a hyphen at a line's end and how a mark is drawn. One amount changed is `other_wording` where the citation is the same, else `none`.

**Decided here, technical.** Two places may pass one text with other exceptions and other calendars. So a citation that lacks a number of the list's own citation finds `none`, though the words are the same. *Tradeoff:* a rule cited only by its ordinance's number, and not by its section, gets no list until it is cited by section. The other way, one city's calendar could judge another's act.

**Accusing words in English** (`accusing_words`, canon `c02xkd`): exact words and phrases in all their forms, such as "violated", "in breach of", "broke the city's own rules", "failed to post", "did not comply", "the rule was not followed", "unlawful". Quotations stay free: `accusingWords` of `found/rule-questions` leaves them out.

- *They miss* what is said in other words ("the mayor ignored the council", "went behind the board's back", "exceeded its powers"), a rule called by its name alone ("ignored Section 12"), and words of wrong that name no rule ("corrupt", "covered up").
- *They stop, though harmless,* a denial, a question or a condition in the same words ("did not violate"), a private person's failing ("the tenant failed to pay"), and somebody else's words told without quotation marks. "Did not post" says the same fact and is free.
- They were measured on no documents, and say so (`UNMEASURED`).

**The two lists of Port Ellery,** both invented:

- *Contracts over £50,000* need the Selectboard's vote before they are signed, unless an emergency order names them, or a statute of its own frees them. It needs the year's minutes, and a contract that stands in a consent calendar without a word of a vote is no silence there.
- *Answers to complaints:* within 10 business days, and sent "promptly", for which nothing sets a measure.

Between them they come to all five outcomes.

**Checked:** @@CHECK@@

Nobody must act: `canon merged --dry-run` names no package that uses a changed item.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcegpRA9n3KSAxbGLuaL
