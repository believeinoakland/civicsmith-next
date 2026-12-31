# Fifth reader: the shape of slice/case-drafts src/inside.ts

## Before (474d78e14), read blind
The rule could not be stated in a few lines: a regular expression was built letter by letter for each word (`spelled`), and beside it stood five finders with other conditions each. Still wrong in it:
1. LEAK: a member who is no owner could list "Tommy Davis" or "T Davis" by name beside "Tom Davis" kept inside; the record then knows him by that alias, and the case names him.
2. LEAK: somebody given as "Ana" alone took that word out of "Ana M. Ruiz", which was then only a warning.
3. LEAK: "ana.m.ruiz@" was two words alone; "王 明" for "王明" was nothing.
4. HOLD: "Line" for a "Li Ne", "Also" for an "Al So" were the whole name and held the case.
5. HOLD: a name of one letter ("A") held it for every "A" that begins a sentence.
6. The form said nothing of what isn't found.

## The rule now
Both sides are read as words in one plain form (`readOf`, `fold`). A word of the name stands where one or several words of the text, that are written as one, have its letters (`endOf`). Two of them beside each other, or the whole name as given, are the name; one with a capital is told as a word alone. What stands within a given name is that one's.
Limits: an address and a script without capitals part no words, so letters are looked for within one there. That is the only second way of looking.
`letsOut`: a new name that has any word of one kept inside is an owner's to add.

## Every case so far, by reading ("whole" holds the case; "word" is told and covered)
| Name | Text | Wanted | Given |
|---|---|---|---|
| Tom Davis Jr. / Tom A. Davis / DAVIS, TOM A | Tom Davis | whole | whole: two own words |
| Tom Davis | T. Davis; Tom A. Davis; Davis, Tom | whole | whole |
| Ana Ruiz Soto | Ana Ruiz | whole | whole |
| Ana Ruiz, given Ana Ruiz Soto | Ana Ruiz Soto | none | none |
| Ana Ruiz Soto, given Ana Ruiz | Ana Ruiz Soto | whole | whole: the longer one is kept |
| Ana Ruiz, given Ana | Ana M. Ruiz | whole | whole |
| José Peña | Jose Pena, decomposed letters | whole | whole: plain form |
| Tom O'Brien | OBrien, O Brien, O´Brien, O’Brien after Tom | whole | whole |
| Tom McDonald | Tom Mc Donald / Mc Donald | whole / word | the same |
| Ana de la Cruz; Ana Delacruz | each other's spelling | whole | whole |
| Müller; Mueller | each other's spelling | found | found: `fold` |
| Ana Ruiz | soft hyphen, zero width, "Ru-" and "iz" over a line | whole | whole |
| Ana Ruiz-Soto | Ana RuizSoto | whole | whole |
| Ann Marie Ruiz | Annmarie Ruiz / Annmarie | whole / word | the same |
| Thanh Le | Le, Thanh; T. Le / Ms. Le | whole / word | the same |
| Al Davis | Davis, Al | whole | whole |
| Mr. Lee | mr. lee / Lee | whole / word | the same |
| Παπάς | ΠΑΠΑΣ, "(Ιωάννης" | found | found |
| 王小明; 王明; 김 철수 | in a sentence, with a space or without | whole | whole |
| Ana Ruiz | anaruiz@ aruiz@ ajruiz@ a.ruiz@ ana.m.ruiz@, ana%20ruiz | whole | whole |
| Jo Lee | jlee@ leejo@ | whole | whole |
| Ana Ruiz | ana ruiz | whole | whole: as given |
| Ana Ruiz | Ruiz signed for Ana | two words | two words |
| Will Banks | The banks will close | none | none |
| Will Banks | Will Town staff mow the Banks | two words | two words |
| Sukarno | sukarno / Sukarno | none / whole | the same |
| A; A. B. | A lease; clause a (b) | none | none |
| Al Lin; Ina Bo; Li Ne | all in; In a letter; Line 4 | none; none; a word at most | none; none; word |
| Tom Davis | title "Director Tommy Davis" | whole for the alias | whole; "Director" is a title |
| write by a member who is no owner | Ruiz, ms. ruiz, Ana M. Ruiz, Annie Ruiz, Bo Ruiz by name | refused | refused |
| the same | Cy Lee; an entry with Bo Ruiz that stood before | accepted | accepted |

Not found, and said in the contract and beside the field for the title: a nickname, a misspelling, initials alone, a part of the name in small letters outside an address. Said in the contract alone: a name of one letter, and a word under four letters within a longer word of an address.

Holds: every held text is the case's own words (`mayNotName`), so it can be written otherwise; a document's words are never looked through. One rest: where the case has to give an office or an organization by what the record calls it and that holds the person's whole name, only telling of them by name, or another label in the record, frees it.
