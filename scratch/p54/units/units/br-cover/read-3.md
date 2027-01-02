# br-cover, last reading (commits 4967d64cf5 to 36c029e1c1)

## Mended
1. **A covered name got out with no word (weight 1).** `TOWN` in `parts-told.ts` ran over line ends and took up to four words before "CA 94607" for the town. Of a covered address block ("Nils Hart / 9 Lantern Steps / Oakland, CA 94607") the name was thus dropped, and its standing elsewhere was neither asked nor told. The same with "Nils Hart Oakland, CA 94607"; "Nils Hart ID 44321" (any two capitals before five digits); "4 Mast Lane, Nils Hart, MD" (`TOWN_AFTER`); and a name before a line that begins with "Court".
2. **Names with a word of the list `NO_NAME` weren't looked for (2):** "April Jones", "Nils Ward", "Mr West".
3. **Two last names (2):** of "Jose Garcia Lopez", "Mr Garcia" stood with no word. It is told of now, and stops nothing. Letters after a name (RN, MD, CA) are no longer taken for its last name.
4. **An answer reached too far (2):** "It stays readable" of a picture (key `*`) also answered for any picture covered later, and answers outlived the last place to cover. Both mended in `ui/document` keeping.ts.
5. **The refusal's words stayed after the member brought a copy of their own (3).** They go now.

## The store of covered names (`copy_refused`)
Read by `redactionsRun` alone: a member's session, that member's row, while they see the document. The assistant has no session and no other reader exists. Export class `never`, so neither a complete nor a reduced copy holds rows; the table stands in `TABLES`, from which the export lists it. An op's refusal carries the code alone. Removed by `forgetOwn` (an expunging, under a hold too where the ground lets it proceed; where a hold stops the expunging, the document stays too) and by `forgetWaiting` (a passage taken out); `purge: clear` by document. It lasts for a member who never tries again, as long as the document does.

## Found right
- The key of a word is that of its passage; a home address's `never` is judged before any answer, so no old answer lets it stand. Whoever changes the class is held to the new class.
- A name on every page: one entry, one press, the count true past the 100 places listed.
- A case's refusal holds no words, and names never stop one. Its way on is to mark the other places, a whole page, or to do without the document.
- A case prepares over an older copy: another `MADE_AS` finds no copy, so `isPrepared` makes it; an issued copy is found by its digest as before. Photos on a docket don't use that key.
- Word and OpenDocument fields: as the commit says.

## Left
- `contract.ts` of found/redaction doesn't name the middle word of a three-word name among what is told of.
- In a case the member isn't told of names that still stand (notice 2).
- "Jane Ann LEE", a last name of two or three letters in capitals after two words that are not, is taken for letters after a name; "Jane LEE" is not.
