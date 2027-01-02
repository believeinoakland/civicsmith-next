# `told-by-title`: in a case a person is told of by name, by title or by both

Notices unit 10, part 4. Bob's item [1091](../../../../harvest/rulings/1091.md) governs, with `0wm9wa` and `894grr`.

## Met

- **The choice** stands with each person in the draft (`told` of `DraftPerson`, `slice/case-drafts`). Any member who writes the draft may choose a title; once a name is kept inside, only an owner changes it, takes the person out or tells somebody new by a name that has a word of it, since a reader's link shows the draft at once. A title is one line, never blank, and doesn't hold the name. Changing it ends a case that was prepared before, and asks an owner anew for the reason why somebody is named beside a fact such as race.
- **The case** states whichever there are (`NamedPerson`: `name` may be `null`, `title` is left out where there is none), and in who acted, whom a duty or a connection is of, a disclosed tie, the subject of a bias statement and what a search looked for (`Making.calls`, `toldAs`). Who acted is counted by persons, so three told by one title are three.
- **One title said of two persons who have the one name** holds the case back: it may be untrue of one of them. The draft then names whom it means by a name that only they have in the record, or the name is taken from the other there.
- **A name kept inside** holds the case back where the case's own words give it, the title among them: any name the record has of that person, or the draft's own. One rule finds it (`nameFinder`, `slice/case-drafts`), and takes no word for the surname: two words of a name beside each other, each with a capital, are the name, one of them also by its initial and a full stop. Both sides are read in one plain form, without accents, hyphens, apostrophes and signs that nobody sees. What stands within the name of somebody whom the case names is that one's. A name of the record that is a part of the title and shares no word with the draft's name counts as a title.
- **One word of a name by itself**, a surname or a first name with a capital, may be anybody's or no name, as "Banks". A reader outside is shown a mark in its place, so nothing gets out before the owners have judged. The owners are told of it in each text that has it before they sign, and the case isn't held back for it: what goes in is theirs to say (`0wm9wa`, `nw5e3w`), and a common word would hold a case for good.
- **Two documents by one such person** are one source, whichever of their names each has (`wordOfOne`, `slice/case-judging`): said to be apart, they hold the case back, and only the owners are told why.
- **What Civicsmith says a case leaves out** (`LeftOutOfCase`) has no word of a name kept inside, since no owner could write it otherwise: it says then only that something was left out or set aside.
- **A reader outside** sees a mark in place of the name in the draft's words and in the evidence (`name_inside`). Where nobody can tell which names those are, they see none of the draft's words.
- **What stays the documents':** their words, titles, authors and sources, and a register's rows.
- **A member's account that the case carries as it stands**, a signed account of a document or an observation: no owner can write it otherwise. Whoever it names needs a recorded basis, as anywhere in the case (`277yj4`, `0pq0q9`), and without one the case is held back. Of somebody told of by title alone it stands, and each name of theirs in it is told to the owners before they sign: they tell of them by name, have the member write it anew, or do without it. In a review copy the name is covered in a signed account; an observation goes as a document does.

## Left

- A nickname, another spelling of a surname (but "Mueller" for "Müller", "Mc Donald" and "Delacruz" are found), initials alone or a word in small letters outside an address is found by nobody but a reader. The form says so where a title is chosen.
- A case that has to give what the record calls an office or an organization, and that has the person's name in it, is held back until its owners tell of them by name.
- No program can tell whether a title was theirs on the day of what they did. The form asks for that, and the page for checkers says that nobody can judge it from the file.
- An edition that takes a title where the one before gave the name is held back while the earlier title or claims, which it repeats, hold the name.
- An edition published before by name stays so.

## Must act

- `slice/case-document` AgainstOfficeStated, DraftablePart, MachineDraft -> none: their comments are shorter and promise the same.
- `slice/case-document` NamedPerson, CaseDocument, CaseAct -> none: `slice/case-judging`, `slice/docket`, `slice/review-copies`, `ui/case` and `ui/published` take it here.
- `slice/case-drafts` DraftPerson, DraftWords, DraftWordsAsked, TextMalformed, writeDraft, nameFinder, nameWords -> none: `told` is given by `ui/case`; no other package writes the part.
- `slice/case-checks` CarriedInCase, StatedInCase, DeterminationsForCases -> none: `slice/success-records` asks `toldAs` here.
- `slice/review-copies` DraftComposer, WordsCovered, ReviewCopy -> none: `slice/case-checks` gives `names`, and `ui/case` says the new reason.
- `slice/case-check-forms` CaseFault, CaseNotice -> none: only what a name without a basis may be is said more fully.
- `slice/case-document` LeftOutOfCase -> none: `slice/case-checks` keeps a name inside out of it here.
- `slice/case-judging` wordOfOne, DocumentCheck -> none: `slice/case-checks` asks the first here; a person with neither name nor title is refused as one with no name was.
