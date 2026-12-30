# Fourth reading of 10-4, from the code alone (written before findings-3.md, left.md, body.md)

Serious (changes what gets out):
1. A particle is never a word of a name (`BESIDE_A_NAME`), so a surname that is one is lost: "Thanh Le", "Kim Do", "Linda Van"; and a first one: "Al Davis". "Le, Thanh", "T. Le", "Ms. Le" aren't the name, are told to nobody and stand open in a review copy.
2. A member who is no owner may list "Ruiz" by name beside "Ana Ruiz" told by title (`letsOut` asks for the whole name): "Ruiz" is then somebody given, and is covered nowhere in a review copy, nor told to the owners.
3. A surname written in two words or one: "Dela Cruz", "Delacruz", "de la Cruz"; "McDonald", "Mc Donald"; "O Brien". Of the other form only the first name is found, and the surname stands open in the copy.
4. An address with an initial and a short surname, "tlee@", "jdoe@": nothing is found, since a word within an address counts from four letters.
5. "Mueller" for "Müller": simple in `spelled`: an e may stand or be left out after a, o, u. Within a word of the name alone.
6. "O´Brien" with a bare accent: NFKD makes a space and an accent of it before PLAIN is asked, so that the entry is dead.
7. A Chinese or Korean name with a space or a line's end within it: "王 小明" for "王小明".
8. "ΠΑΠΑΣ" for "Παπάς": the last sigma is another letter. And /iu makes \p{M} take a Greek iota for a mark, so that "(Ιωάννης" doesn't begin with a capital.

The opposite fault:
9. A name of single letters alone ("A", an alias "J.", "A. B."): `hits` is empty and every "a" in small letters is the whole name. The case is held for good.
10. By the rule itself a pair of the name's words in a place's name holds the case ("Martin Luther King Jr. Way" for a Martin King). The fault gives the words and the place, and the owners can write it otherwise; all own words are the draft's. No list of exceptions: it would let names out.
Told which words: yes, the first place of each person; the next is told once that is mended.

Looked at, and right: markup, a line, a table's bars, "Davis, Tom", possessives, hyphens, capitals throughout, soft hyphens, full-width and decomposed letters, escaped addresses, two fields (each word covered, neither held), quoted passages, titles, authors and rows (`mayNotName`), a name within one given.
Not found, by the rule: a nickname, "T Davis" and "T.D." without the full stop or surname ("Davis" is told; "B Street" would hold a Barbara Street for good), a part of a Chinese name ("小明"), small letters outside an address, `&nbsp;` as text.
