# Blind read of pull request 965, claude/sm-b4-docket at cb9209c14 (third)

(Findings first written before the description, the unit's page and the commits were read; probes run alone and removed.)

## 1. A standard that is sold goes out whole in scanned chapters, though a member looked at each (RUN). MUST BE MENDED
packages/slice/case-checks/src/unfree.ts, `#isUnjoined`, `#beside` (`those`, and the branch `before...some(this.#isUnjoined)`).
What is public already counts only if its words are read and have a part, or if a word `quoted` stands on that very file by
itself. A file that a member looked at TOGETHER with others has no word of its own, so afterwards it counts for nothing.
- Pat sends chapter 1 as text: goes. Pat sends chapter 2 as a scan (or e-mail): the look asked is {scan 2, text 1}; ann says
  `quoted`; it goes. Scan 3: the look asked is again {scan 3, text 1}, scan 2 is NOT named. The same for scans 4 and 5. Then
  chapter 5 as text after all of them: `[false, []]`, nobody is asked at all. The run printed exactly this.
- The same by reading for an archive of scans: the member's word is on the archive, `#isUnjoined(archive)` is false since it
  was opened (`#isUntold` answers false for `#opened`), and its files have no word of their own; so one zip of scanned
  chapters after another is asked of alone, never with those before.
Rule broken: over several sendings a member looks where the sum of what is public comes to nearly all; `86xy7f`. New (main asks
nothing). Likelihood: low to moderate; standards are often passed on as scans, and chapters by size limit (8 MiB a sending).
Smallest mend: count as unjoined every public file, or archive with a file, that can't be told by itself and for which no word
`none` on it (or its archive) stands, whether or not a word `quoted` is on it alone; the set asked for then names them all.
The same mend covers a scan that was placed before any standard was declared, which nobody ever looked at (READ).

## 2. What is public counts for nothing once its document is expunged from the record (RUN for a case, READ for a sender)
unfree.ts `filesPublic` (the document stays in the list, but no letter of it can be read, so it adds 0); docket/src/beside.ts
`sentTo` (`!bundleHeld` is left out). Edition 1 carries a paper with 28% of a standard; a second with another 28% is barred
(`heldBack: true`). The first is purged from the record, while edition 1 stays public: the second is now `heldBack: false`, and
goes. So the team publishes 56%, and by repeating it all. Rule broken: a case's documents, over its editions and docket, are one
publication. New as a gap of the new rule; no worse than main. Likelihood: low (an expunging of a published case's paper).
Mend: where a public document of the case, or of the sender, is gone from the record, say that it can't be told as soon as what
goes has a part of a standard (team: held to passages; sender: a member's look), or read the published file's own text.

## 3. An exact quotation of a clause waits for a look each time where the standard was declared from that clause (RUN)
norms/src/kept.ts `told` (`isIn === true && !namesAll` -> null) and unfree.ts `known`. Where the norm names one paragraph of a
long standard that the team holds whole, a letter that quotes just that paragraph gets `whole: null`, so `standard_not_looked_for`,
and once per letter, since a look goes by the bytes. Rule: "a quotation goes as sent, however exact"; against it: "a file that
can't be told waits". The machine does hold the document around the clause, and could tell that most of that is missing.
Likelihood: high for a team that names only the clauses it relies on, which is the ordinary way to declare. Harm: a delay of an
answer, never a loss. Mend: where the named places are less than half of the document that is held, and the letter has none of
the rest, say `false`.

## 4. A look that nobody can give (READ)
docket/src/reads.ts `lookWith(...).filter(holdsDocument)`: where one of the sender's public documents was limited to a project
since, a member who doesn't see it is shown a shorter set, says their word on that, and it answers nothing, since a word is of
just the set asked for: the bar stays, with no reason told. If all are hidden, `lookWith` is empty and their word on the file
alone doesn't answer either. A subject's response that must be listed then waits until somebody with sight looks. Low.
Mend: tell that a file is left out which this member may not see (all of them are public on that docket, so nothing is given away).

## 5. A sender with one scan that quotes is asked of again at every later letter that quotes a line (READ)
unfree.ts `#beside`: `adds.size > 0 && before...some(isUnjoined)`: any new run at all, however few, asks for a look at a set that
grows with each. The rule's "once" and "only where ... nearly all" can't be kept there, since a member's word has no measure.
A delay only. Low. Mend, if wanted: ask only where the read parts alone come to a fair share.

## Cost (one timed run, a law of 900,000 letters declared free, a standard of 80,000 that repeats 20,000 of it)
60 documents of 30,000 letters judged together 3.9 s; one filing 0.7 s; one filing after 59 public ones 0.7 s (its own runs only);
40 filings of one sender after 20 public ones 3.7 s. Reckoned: a case of 200 such documents some 13 s for each time its texts are
judged, near linear, and most of it reading each document's letters once, as main does; new is that all the free norms' texts
are read again for each judging in which one document shares a run with a standard (`#freeOfAll`). A docket page of 80 filings
some 6 to 8 s where main asks nothing; a placing judges at least three times, some 2 s. It grows with the length of the free
laws held: with a municipal code of 10 million letters each judging would take some 5 s or more. No mend needed to land; keep the free runs of
the standards' own numbers with the marks.

## What was walked and holds
- two placings of one sender at once: `finishLeft`, the entry's number in the signed text and `judge` in the turn that appends
  judge the later beside the earlier; a retry gathers and judges anew; a standard declared in between voids `none` alone.
- a whole copy in one file or one archive is held back whatever a member says; a word `whole` stands for good.
- a case's prepared text: `textsMark` counts the docket's entries since, so a disclosure placed meanwhile voids the check.
- text that a free norm has counts for nothing from any file; a correction to free frees; a second case counts apart.
- a cleaned copy keeps no attached file (the cleaner refuses one), so asking less of it is right.

## The notices
- `nteejx6fw` (what the team adds to a docket): met whole in what it asks (shown, prepared, signed, one judgment for both). Finding 2 is a gap in the sum over a case, which it doesn't ask.
- `nsf5fd8xc` (`slice/docket`): NOT met whole until finding 1 is mended: a member is not given what the rule has them look at. For one sending it is met.
- `ng7ntepf8` (`slice/docket-signing`): met whole (`receiptFits`, asked again as it is signed and placed).
- `nvdsjyjxf` (`slice/docket-inbox`): met whole (`sold_standard`, told before they send).
That files inside a PDF, a web page or a mailbox aren't all told is left to the two other pull requests; this one says it waits for both.

## The description and the unit's page, read afterwards
- FAILS: "Several sendings ... or where that can't be told since one of the files couldn't be read" (both), and the page's tradeoff "a scanned letter that quotes, and their next letter that does, are looked at together once more". Neither is so once the scan
  was looked at with another file, or lies in an archive (finding 1). It comes of the mend by which a word on several files sticks to none of them: nothing keeps that such a file wasn't told.
- INCOMPLETE: "the documents of one case, in all its editions and on its docket, are one publication": not one expunged from the record since (finding 2); the page doesn't say so.
- NOT SAID: that an exact quotation of the only clause a norm names waits for a look (finding 3), and what a docket page or a placing costs (the figures given are of a case).
- The other tradeoffs keep the rules: nine tenths as whole; one name one sender; two cases two publications; least first; a word on the bytes; `quoted` leaving open whether a later standard is there whole; a receipt for a name needing no look; every XML file waiting.
