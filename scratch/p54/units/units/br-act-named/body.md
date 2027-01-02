A case, a letter and a page say which government act they speak of: part A, all beneath and beside the case (Bob's item [1157](https://github.com/believeinoakland/civicsmith-next/blob/main/docs/harvest/rulings/1157.md), which it builds in part; canon `s4een1`, `bcw5xd`, `jehzrp`, `cg6zej`). The design, with each decision and its reason: `docs/engineering/slices/port/owed/act-named.md`.

**What changes for a member**
- An act is told by its kind, day, office, what it concerned, the other party, the larger event and the published numbers of these: "An award of 2041-05-03 to Acme Paving, concerning Harbour resurfacing (number 2041-17), at a meeting of the same day". Before, two awards of one evening read alike.
- Outside the team each detail is told only where what shows it may go. What is missing is said in the same words whether the record lacks it or it may not be told.
- A letter may say that a rule was not followed also where another team's case says so, if this team accepted every finding that the outcome rests on, and the two records settle that it is the same act, by the same published list and on the same part of the rule. The letter then names that team and the stake it declares. No member is asked whether two acts are one.

**Decided by the session, for Bob to overturn**
1. A person who is the other party, or whom the act concerned, is told outside the team only as "a person", with no name and no number. Who may be named in a case is for the rules on people. Cost: an act that concerned a person never settles that it is the same as another case's, so such a case doesn't serve.
2. Of another team's case only the newest edition that this team knows of serves, and none that was withdrawn: the team's own published cases are held to the same. If a newer edition came out and this team hasn't brought it in, the older one doesn't serve until it is brought in and accepted.
3. An outcome that rests also on a finding of another edition doesn't serve, since accepting this edition doesn't accept that finding.
4. The team's own case is given before another's, also one that is only held. Cost: whoever takes no part in the project isn't told of a held case, so the statement reads as withheld to them though an accepted case states it too.
5. A thing or a party whose name says that somebody broke a rule, or has in it the name of a person whom the registry knows, is told outside the team by its number, or, without one, as missing. Cost: a firm called after its owner is told so too, once the owner is registered; and an act of which a name is held back so never settles that it is another case's. The name of a thing is what the team registered: one that by itself gives away a paper that can't be told of isn't found by anything.
6. Two acts are the same only if the offices judged have a published number in common, also where one register row gives both, since one vote may be judged of two offices, and a case against the one mustn't let a letter speak against the other. Cost: few offices but the city's own bodies have such a number, so another team's case seldom serves for an act of an administrator or a department.
7. Without a register's number, only an award, a renewal, a termination or an expiry can be the same, and only where a contract's number is among those in common: many contracts are awarded in one evening out of one fund. An adoption is the same by a register's number alone, since several ordinances that amend one, such as the salary ordinance, are adopted in one evening, and the record doesn't say whether an act adopted a thing or amended it.
8. Everything that either record says the act concerned must have a number in common with the other's. Cost: where one team recorded a fund beside the contract and the other didn't, or a contract's number is missing on one side, the case doesn't serve. The letter then goes without the statement, or waits for the team's own case. The member is told that no case states it (`no_case`), not that an accepted one does of an act that can't be matched, nor which detail is missing: canon asks for that only where a case is prepared (`s4een1`), and part B builds it there.

**On the pages:** `ui/matter` and `ui/subjects` say what an event concerned, with its number, the other party and the larger event, and tell apart by the numbers of what they concerned two events of one kind and day, where one is chosen from a list. On a page that names more than twenty events, those after the twentieth are told by kind and day alone.

**Not yet so:** no imported case carries its act as data, so none serves before part B (the case's own packages) is built.

**What of part B waits:** a case carries its act as data (`slice/case-document`), and the open checker compares it; a case isn't ready while its act would fit another (`slice/case-checks`, `ui/case`); and a test from an imported file to a letter, which also proves `casesAccepted` of `app/plane`, now only type-checked.

**`sentLetters` of `slice/filings` is gone,** since nobody uses it after 1244. The flaw notice on it (n0k85543e: a copy, in other bytes, of a letter that another action recorded as sent without a text may be quoted as somebody else's) is not met by that: the gap is in `isCopyOfLetter` (`src/own-letters.ts`), by which a quotation in a letter is still judged. The notice needs another item to stand on, such as `wordsAccusing`.

**Notices:** this pull request closes none yet. Work done for ndmzyet1e (`StatementPlaced`) and npeg6hj43 (`Event`: `eventDetails` tells which attestation states what); n52ed6agt (`jehzrp`) for `slice/filings`: close them after the merge, once read against it. n0k85543e stays open.

**For the canon to fold**
- `bcw5xd`, where the code is stricter than its words: (a) the offices judged have a published number in common, also where one register gives both acts one number; (b) without a register's number, the kinds are an award, a renewal, a termination and an expiry of a contract, and the contract's own number is in common, never only a fund's or an amended ordinance's; (c) each thing that either says the act concerned has a number in common with the other's. Each errs toward not taking two acts as one.
- `jehzrp`: another team's case serves by the newest edition that this team knows of, where the acceptance of every finding that the outcome rests on is in force and it rests on no other edition's, and where the same published list gave the outcome on the same part of the rule.
- `s4een1`: outside the team a person who is the other party, or whom the act concerned, is told as "a person", and a thing in whose name a person's stands by its number.
- `hy2tqr`: a letter whose statement stands by another team's case names that team and its declared stake, as one that rests on its findings does.

**Run here:** each package that this changes passed on this branch: `found/jurisdictions`, `substrate/time` and `slice/import-keeping` before the last joins of `main`, `edge/words` before the last one, which added words of `ui/case` to it, the rest as they are now. `slice/filings` failed once by a storage timeout while the machine was short of memory, and passed after. The pass of `slice/success-records` wasn't kept by the record, so `ci` runs it again. `casesAccepted` of `app/plane` is tested by nothing yet (above).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
