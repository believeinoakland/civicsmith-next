The mends of the first internal walk that say what a government's paper, a named person, a search and a protected source are truly told of (31 December 2026).

## words

Four things that the first internal walk showed Civicsmith saying of a government's paper that the paper doesn't say (31 December 2026: F16, F18, F19, D30).

- **One way to judge and to tell it.** As a member enters words as a rule's own, or a day as a document's, the text cited is asked whether it has them, and the answer is kept: it has, it hasn't, or that can't be told (`inText`, as `substrate/office-acts` had it). Nothing is refused for it, since a scan may be read wrongly; what isn't found is told as the member's reading and not as the paper's.
- **substrate/obligations:** the clause by which a duty or a power is adopted, asked of the portion, the rule, the contract's clause or the passage that its source names (`Adoption.inText`).
- **substrate/time:** the day of a dated fact, in any form in which the place's language writes one (`DatedFact.inText`, `Attestation.inText`). One found not to be there is none of the document's own dates, in the order of documents and in a contradiction.
- **substrate/datasets:** a frozen table says "stated in the office's own document" only of words that were found there; else `not_found` or `not_checked`, with no reason or decision in the cell, and like cases count it apart.
- **substrate/norms:** past the last day on which a rule is recorded as known in force, the undetermined answer names that day; and on the one day that its source says it began, it is in force though no end is stated.
- **edge/words:** the words for these, and older sentences that said too much. `app/plane` makes both readers; `ui/matter` draws the last day known.

`ui/subjects` and `ui/find` still draw the mark itself: the page under `owed/` says where. Rows from before read "it can't be told". Migrations: one column in `obligation`, one in `version`, one new table in `substrate/time`.

- **substrate/obligations, the due day** (E22): the day that a law, an order, a report or a contract is said to state is held against the passage cited, and the answer kept with the version (`dueInText`). By a day found not to be there nobody is told to be overdue, late or in time: the duty reads undetermined, with that reason.
- **substrate/obligations, who owes** (part of E21): an organization of which nobody recorded whether it is government is told so, and no longer as "outside government".
- **substrate/people, slice/breach-effects, slice/case-checks:** a day found not to be in its passage is no document's own there either; a published case's timeline leaves such an event out and counts it.
- **slice/filings, slice/case-checks:** no sentence of a letter rests on a due day that its passage was found not to give, and a published case says that no day is given. **slice/norm-answers, slice/success-records, slice/determinations:** nor does the outcome of a rule go by such a day of an act, nor is it told outside the team.
- The same holds in substrate/obligations of the day of an event that a duty is counted from, or that met it; that such a day passed is recorded as `due_may_have_passed`.
- An occurrence says at all times, before it is due too, that the day it goes by wasn't found (`isDueUnfound`), and a letter and a case give no such day; nor is it told that its law ended before such a day. What a member says met a duty on such a day still to come may have been, so nobody is overdue by it. Where another paper gives the same day, it is that paper's (`isDayUnfound` of `substrate/time`).
- **slice/filings, slice/case-checks:** a letter's blank for the day of an act, a sentence that says it, and a case's words for an event that met a duty go by no such day either.
- "Found" is said only of whole words and numbers. A paper in Spanish or Chinese reads "it can't be told" where its days are written in words.
- "Not found" is said only of a text read whole and by no machine; a line's hyphen, capitals, a page's foot between, words left out by "...", a day in a list of days, without its year or in another order make it "it can't be told", or found.
- **substrate/calendar:** a stage of a progression that is timed from a meeting or a publication whose day its paper was found not to give is undetermined: it isn't raised as overdue, and isn't counted as late. **slice/plans:** no date of an option is said to have passed by such a day. **slice/counsel-packets:** a deadline counted from it is said with no day.
- **slice/case-checks:** a published case tells no day that only a paper outside the case gives. **substrate/obligations:** where a second paper alone gives the day, whoever may not see that paper isn't shown "overdue" in a frozen table.

Closes na6czhty1, nnrkmkajb, nn6yvdcws, n5mb7w1r2.



## find


What `slice/find` and `ui/find` say was looked for, and in what, is never more than was looked for.

## Owed by others

- `ui/shell`: an act's button says "This leaves your team's Civicsmith. Someone outside will see it." by its op alone. "Look at this document" and "Work out what it would add" on Public registers send nothing where a document of the team's stands for the file: an option by which a screen says so of one press would take the sentence away there. Until then `ui/find` says beside both that nobody outside is asked.
- `ui/shell`: the graph draws two rings around its center, so the picture on Explore connections doesn't reach an end that is further off. The chain to it stands in words beneath.
- `ui/question`: "Look for it", pressed with nothing typed, says nothing. `screen.find.look-words-needed` has the words.
- `found/recognisers`: the readers of agendas and minutes take only what stands under a file number of its own. A motion or a vote under none is told as not read for (`numbered_only`), and isn't listed.

## Must act

- `slice/find` `KindCameOut`, `NotReadFor` -> none: `ui/find` alone draws them, and has the new codes; `slice/standing` takes an agenda or minutes as not looked at whole, as it does whatever wasn't read whole.
- `slice/find` `TextTally`, `LevelTold` -> none: `allSearched` is new, and `slice/standing` judges the same by its own rule, which stays true.
- `slice/find` `Listed` -> none: `address` and `begins` are new and left out where a thing has a name; `ui/home` reads the totals alone.

## keeping

How papers and sources are kept, after the first internal walk.

- **Handing on and sharing (C20):** a refusal of the item leaves the form where it is, with the refusal in it.
- **Who sees a document (C3, C14):** its own page keeps it to projects the member picks among their own; of one from a public address it says at once that this can't be.
- **Vouching (C15):** offered only for a B; of a lower copy the page, the held list and the inbox's form say so.
- **Where it came from (C23):** chosen among the systems the team's places name, or it is said that they name none (`originsDeclared` answers them).
- **Themes (C21):** the page asked `connectionsOf`, which lists no theme; `themesOf` of `substrate/ties` is new, and names a theme too that something placed of the document went from.
- **Whom it names (E2):** "couldn't be looked for", with why, is told apart from "none", "none in the parts looked through", "waiting" and "nobody asked"; a member can say whom a chosen passage names.
- **A source's link to a person (C10):** its readers alone are told that it stands; whom it names is shown by their own act (`readSourceLink`), written down, and seen by those readers alone. An administrator who is no reader learns nothing of it (3jyfzs over zy2aav). The log leaves locked and goes with an expunging.
- **The rest:** C18, C17, C16, C4 to C6, C8, C9, C12, C13, C22, C24, C25, C27, D13, D15, and of D14 the layout and the question's words.

What stands open, and who must act: `docs/engineering/slices/port/owed/br-walk-keeping.md`.


## people

What the first internal walk showed Civicsmith saying of named persons that isn't so (31 December 2026: E28, E7, E6, E29, and part of E8 and E4).

- **Two records as one person.** A claim is told by what the team's record says of its ground, worked out as it is made and at every reading (`IdentityClaim.ground`), and no longer by the form it was entered in. Names that differ earn nothing: the claim is then its maker's own word, at D, and is told so. An initial, a first name cut short, accents, another order or a word more may be one name; of names in two scripts or in Chinese characters, of one word alone, and of "Ed" and "Edward" it can't be told (`name_untold`), which bears out neither that two are one nor that they aren't. What two records share is no ground that they are two people. A post or an identifier that was withdrawn is no ground any more. No grade is told above what the ground earns now. A member may still claim at D whatever the record says.
- **Every claim on a record** is answered by `claimsOfPerson`, for members alone: "not the same" and "unsure" too, and the withdrawn ones with who, when and why. Whoever made a claim that another member withdrew is told by an item, until they claim something of the two again.
- **A fact is held against its passage** (`PersonFact.inText`, and each passage of a claim): it has it, it hasn't, or that can't be told, by the reader that `app/plane` makes for the other packages. Nothing is refused for it. What wasn't found goes into no table of acts and no export as a document's statement, and is no name by which two people are compared.
- **A place that begins with a house number** and a name ("14 Ropewalk") is refused as a street address, unless the number is a postal code.
- A possible match tells offices by their names.

Migrations: three columns in `identity_claim`, one in each table of person facts. `ui/subjects`, `ui/home` and `ui/find` still draw these: the page under `owed/` says what.

*Readings of the canon by a session, technical, none of it Bob's words:* that "a name alone" (ff5qgg) earns C only where the names may be one; that names which differ are the ground at C for "not the same"; that an identifier or post both have earns "not the same" nothing.

Closes nj2a2vkye. Of nq1n75gbs and nm045k0rr what is `substrate/people`'s is done; they stay open for the drawing in `ui/subjects`. Until then its words say only what was compared, which is so of every claim.



🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
