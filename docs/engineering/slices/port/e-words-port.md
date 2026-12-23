# The words

23 December 2026, branch `claude/e-words`. `edge/words` is new: contract, code, words and tests. No other package was changed. Choices and what others must do: `../contracts/words.md`.

## What was done

- **7,900 words under stable keys,** each bound to the code it is for:
  - 1,016 refusals, each with its sentence and what to do next; 36 more where a package means something else by a code; 16 recommendations of an act's own.
  - 4,049 codes in the answers of 76 packages, in 175 vocabularies: states, marks, kinds, reasons, labels.
  - All 536 acts, with a name and what each does; the 58 signed, final, irreversible or outward ones are the warnings before them, and protected.
  - All 46 kinds of item, with 170 sentences.
  - The fixed terms, each with its meaning; the checker's 256 words, the team copy program's 80, the feed's 21; 19 sentences other packages asked a screen to say (OWED.md, the row on `edge/words`).
- **A code with no words fails** the type-check or `test/bound.test.ts`. A code nobody meets is listed with why: 47 in answers, beside the words; 1,168 types that no answer reaches, in `test/unmet-types.ts`.
- **What is said:** `say`, with placeholders, a reason within a sentence, and a language's words falling back to English word by word.
- The tier `edge` needed no check mended: the canon's extraction, the workspace, `ci` and Biome take any tier. `tsconfig.json` and the lockfile name the package.

**This binds the units beside this one.** Every package is a dependency here, so once this is merged, a pull request that gives a package its code fails `ci` until its words are in `packages/edge/words`. That is the rule given ("a contract without code gets its words with its code"), but it will surprise whoever hasn't read it: `s-docket`, `s-import`, `s-registers`, `s-understanding`, `s-projects`, `s-agent`, `s-browser-tool` should be told. The test names what is missing. If it is in the way, move the packages without code out of `devDependencies` and drop the test that holds them there.

## From the old words

Of the old list's 26,982 rows, the fixed terms were carried as approved: weights, scales, gaps, origins, kinds and path, without the ends that repeated their names. One was dropped as no longer so: that a protected word needs a second check (`3t497w`). 73 refusals share a code with an old one; those were read and mostly shortened, since the old ones each ended with "Nothing was written". All else is written anew. The old sentences written first in code (7,515) were never reviewed, and none was carried.

## Tests

31 cases, all passing, in plain Node: the package touches no storage and no Workers API, so none runs in workerd.

- **Old tests, 21:** 8 kept in what they prove and written for the contract: keys distinct; a word filled, with 0 as a value and a brace in a value left alone; a missing value and an unknown key thrown; whether a key is held; a reason within a sentence; only plain placeholders; American spelling. 13 dropped: the generator, its hash and its parser, sentences written first in code, the pseudo-language, and that the module exports what it exports.
- **Added, 23:** the binding of acts, items, types and packages; what the compiler refuses; protection; notes; "Undetermined"; refusals, an owner's, an act's and an unknown one's; languages; elsewhere; the programs' placeholders; words Civicsmith avoids.
- Not run: any other package's tests, since none was changed.

## Contract changes, and notices

No contract was changed. There were no open notices.

## Limits of what was checked

- **Nobody but the session has read the words.** They were written from each code's doc comment, often its first line alone, and some two dozen types were read again against the whole comment, which mended about ten words. Others will read a little off; each is one line to change, and its key stays.
- That a code is met by nobody was judged by its type's name and place for most of the 1,168, not one by one.
- An item's sentence is checked against the values its package gives by a list in the test, since contracts don't state them.

## Questions

None for Bob. Technical, decided:
- `bectt8` asks for each act's own recommendation. Built as one for each condition, with an act's own where that one doesn't fit (notes, 5). If each act should have one of its own for every code, the place is `remedies.ts`.
- `0f6gbg` lists "every interface word": `words()` gives the programs' and the feed's too, by their prefix.
