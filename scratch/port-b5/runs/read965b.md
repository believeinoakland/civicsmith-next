# Blind read of 965 at d05adc7d0

Paths under packages/. "Run" = a throwaway case in slice/case-checks (removed; worktree clean). "Read" = read in the code only.

## Before the pull request and the unit's page were read

1. **An answer that quotes a free law whole is held back as a whole sold standard, and no look frees it.**
   substrate/norms/src/kept.ts, `normsByDocument`: `isNearlyAll(its, found)` is given no `free` (its own doc and `textsTogether` leave free runs out); and `freeRuns` counts a law only for a document tied to the law's own file (`tie === null` gives none), so a letter around the law is never helped.
   Who/what: the team holds a law as free and a sold standard that is that law plus 9% of its own text. An accused office sends a cover letter with the law. It gets `whole: true`: `holds_whole_standard`, a receipt alone. A member's word can't undo `true`. With 20% of own text it is `null`: a look for nothing.
   The other side: a letter with ALL of the standard's own (sold) text and without the law answers `whole: false` and goes out as sent.
   Breaks: 86xy7f ("a reply that only quotes such a standard goes"); the contract's "what is free counts for neither". Run (law alone false/false; letter with law true/true; letter with all own part true/false). New: on main `whole` doesn't exist and responses aren't judged (the case's side, heldBack, is as on main).
   Mend: for `whole`, take off the runs that lie in the text of any held free norm, whatever the tie, in both functions.

2. **A member's "whole", given for a file together with what lay beside it, condemns that file alone, everywhere and for good.**
   slice/case-checks/src/unfree.ts `#said` (`word.says === "whole"` returns whatever `since`) and `#foundIn`; slice/renditions/contract.ts `SoldText` ("by itself or so").
   Who/what: a sender sends a code as five scans; the member says "whole" of each, as the words ask ("by itself or with the files sent beside it"); all are receipts. Asked to send again without it, the sender sends back one scan, the chapter they quote: the same bytes, so `holds_whole_standard` at once, with no look asked. The same for another sender, another case, or a case's document. Only a member who thinks of giving a new word undoes it; nothing asks for one.
   Breaks: 86xy7f (a quotation goes as sent, however exact). Run (one chapter alone, after "whole": true/true). New.
   Mend: a word of its own for "whole with the rest", which counts as `whole` only while others stand beside it and as `quoted` alone.

3. **A case's chapters go out edition by edition.**
   slice/case-checks/src/unfree.ts `heldBeside`, over the documents of the case being made alone.
   Who/what: edition 1 carries two documents with 35% of a sold standard, edition 2 drops them and carries others with the next 35%, and so on; each is under half, all stay public (a signed edition never changes). Two cases of one team the same.
   Breaks: z2ae71 as the brief has it (several files together). Read, sure that nothing asks. On main nothing is counted together, so it is a gap in the new rule and no step back.
   Mend: give `textsTogether` what the case's earlier editions carry as `out` (it takes that already); else name it as open.

4. **Every later letter of a sender voids the looks on what they sent before.**
   slice/case-checks/src/unfree.ts `known`: `since` is the latest of ALL that stands beside, also of files with nothing of any standard.
   Who/what: a sender's three files have half of a standard; a member looks and says "quoted" on each; the sender writes a thank-you; the files are `standard_not_looked_for` again, until looked at anew, for every letter that comes before they are placed.
   Breaks: 86xy7f, held back without need; the docket contract ("once the others had come": the files that have half between them). Run. New.
   Mend: `since` over those beside it that have a share in the same standard, or that a member alone found.

5. **Once half is out, each repeated quotation wants a look, though it adds nothing.**
   substrate/norms/src/kept.ts `textsTogether`, `if (now === null) for (const one of left) say(one, null)`.
   Who/what: a sender whose files with half are public later quotes two lines of what is public already: `standard_not_looked_for`. For what the team adds the same answer bars it outright (`heldBack`), where a standard was declared after half was out.
   Breaks: the function's own contract ("or that ADD to a half that is out"). Run. New.
   Mend: say `null` only of a file with a run, or a document, that `before` lacks.

6. **One person is two senders once their standing is stated otherwise.**
   slice/docket/src/beside.ts `isSame` by `sameFrom` (slice/docket/src/judge.ts:75), which wants the same `who` as well as the same name.
   Who/what: Kim Lee sends chapters 1 to 3 as `other`, is granted standing, and sends 4 and 5 as `holder`: neither half is measured with the other, and all goes out.
   Breaks: "what one sender sent to a case's docket is judged together". Read. New.
   Mend: compare the names alone here.

7. **Cost: the norms are read anew for each sender.**
   `textsTogether` calls `sourcesOf`, `marksOf` and `isAll` (each reads the standards' whole text) once per group of files. Run on this machine, 10 standards of 100,000 letters: 80 filings alone 0.8 s, the same as 40 senders of two files 6.2 s, on one page of a docket and in one synchronous turn; it grows with standards times senders. A case of 200 documents of 20,000 letters: 7.7 s for `normsByDocument` (as on main) and about 3 s more for `textsTogether`; composing and the last look each pay it.
   New. Mend: gather the sources and each document's runs once per `Texts`, and hand them to each group.

8. Low, read: a look is judged with no sight, and `soldTextSaid` says `null` to a member who may not see the document it was given on: for that member the bar goes, or `holds_whole_standard` comes, with no word shown. By item 937 ("one look serves every case and docket with the same bytes") and the contract of `soldTextWords` this is meant; it does tell that somebody holds the same bytes out of their sight (8vc2p7). To be said in the contract as accepted, or the word's `says` be shown without who, when and on what.

Looked at and found in order: the bar is asked anew in the turn that prepares and the one that places; a receipt only where fitting; owner's own documents; archives within archives; a cleaned copy (one with a file in it is refused); a standard purged (its declaring still counts), corrected or freed (`none` left where no other is held); two owners at once (a listing waits for the one under way); team without a sold standard: never asked; `unfreeAmong`: what `restsMade` keeps as free stays so in `standsStill`, since what is left over never has half; what a sender is told doesn't depend on what the team holds.

## After the pull request and the unit's page were read

**The description and the page.** "A quotation still goes" (pull request, Chapters) isn't so in 1, 2, 4 and 5. The page's tradeoffs name neither 2 (a word "whole" is on the bytes and stands until the next word) nor 3 (the next edition). Harvest item (10) says "a standard in chapters is a whole one", and leaves out both open points of the page: it should say over what files it isn't counted (the docket against its case, one edition against the last, one case against another).

**The three open points.**
- *A case's documents and the team's later docket additions aren't counted together.* No contract is broken: that of `slice/docket` counts "what the team added there" alone. By `z2ae71` as the brief has it ("in a case or on its docket ... in several files together") it fails: edition, docket and the next edition can each carry nearly half, and make a whole. "The edition isn't told to the docket" is a cost and no bar, since `textsTogether` takes files that are `out`. Mend it with 3, or raise a notice and say it in the harvest item; an "Open" line on a page that is deleted is no holder.
- *`mayShowCited` given a cite alone.* Stands. What it lets through is the few words of one reference in a document that by itself has under half; `unfreeAmong` holds the document's own words. No contract says more.
- *A sender who names each chapter differently.* Stands: "one sender" is what the filing states, and nothing else is known of an outsider. But it isn't only the name: see 6 (the same name with another standing), which the page doesn't say.

**The five notices.**
- `nteejx6fw` met: one judgment, a bar of its own, asked as shown, prepared, signed and placed; a response settled by 86xy7f.
- `nsf5fd8xc` NOT whole: 1 (a quotation of free law held for good) and 2 (a chapter alone held for good); 4 and 5 beside them.
- `ng7ntepf8` met: a receipt is fitting for a whole copy, and not where nobody has looked. (It goes by the judgment, so 1 and 2 reach it.)
- `nvdsjyjxf` met: `sold_standard`, told whatever the team holds.
- `n81szma51` met: the comment of `materialBehind` names who asks. `canon notices` shows it open on none of the four packages I asked (case-evidence, case-checks, renditions, norms), and item 947 says that it closed it: the pull request's "Closes" may name it twice. Its own text I could not read.
