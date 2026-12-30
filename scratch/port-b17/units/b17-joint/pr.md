# What an AI had read, what a rule asked on each day, and what a covered PDF still tells

Six finished branches of the open notices (item 1255), landing together so that the suites above run once. What decides who may learn of what, or what is said of a government, was drawn on paper and read blind first; each branch was read by somebody new until a reading found nothing more that weighs: the AI's words by three, the stale calculations by five, the covered PDFs by seven.

# An AI's own words, beneath the screens (item 1261, step 3)

Follows pull request 1298, which built the judge and the flags for redaction. Now each package beneath that receives proposals from a run tells the AI's own words only to a call that may see all that the run had read by then, and removes them for good once something it had read is expunged. Left out: `substrate/office-acts` and `substrate/obligations` (other branches were in them); both still owe it. The slice packages and the lock follow, and the screens are the next part here; the flaw notice on `kernel/work` stays open until then.

| Package | The proposal is those words, so nothing is told | They stand beside, and are told as a text of nothing |
|---|---|---|
| `substrate/money` | the label of a fiscal year | an inclusion's reason, a standing's words |
| `substrate/norm-binding` | a norm's citation and issuer's name, a relation's detail | why, and a relation's reason |
| `substrate/ties` | | the note |
| `substrate/analysis-proposals` | recipe, columns, structure, explanation | |
| `substrate/organisations` | a person's name | |
| `intake/review` | | why a capture may bear on a question, and what connects them |
| `intake/interpretation` | a cleaned text; a name's kind, label and facts; what data measures and of whom | |

`substrate/time` has none: its proposals are codes, ids, dates and passages.

Beneath them: `kernel/work` judges a proposal that was taken up by how it was (`proposalsTold`, third argument) and says what is left of one whose words go (`withoutFreeWords`); `kernel/passages` has the one way to remove them (`forgetsWords`) and tells of what went under a hold (`despiteHoldWithWords`). `intake/review` and `intake/interpretation` have a feed of that, wired in `app/plane`. No migration. `intake/review` now depends on `kernel/work` and `kernel/passages`, and `intake/interpretation` on `kernel/passages`: the only lines changed in `pnpm-lock.yaml`.

### Rulings (a session's, none Bob's words)

1. **What a member took as proposed, or left as it was in an edit, is theirs** and is told as any member's; at a place that they changed, the AI's own text is still judged. *Cost:* where an edit's text went with its document, or is kept elsewhere, all of the AI's text counts as changed. Words that a member **wasn't told** don't become theirs when they take the rest as proposed: that is kept as an edit with what they were told (`uptakeKept` of `kernel/work`), so the AI's words go on being judged, and go with what they rest on. *Cost:* the record then says "edited" of one that was taken by the button for as proposed.
2. **A text is the AI's own unless the package itself holds it to the document cited.** So a proposed norm's citation, a person's name, a cleaned text and the like are the proposal, and whoever may not see all the run read isn't told that there is one. *Cost:* outside a project with limited material, most proposals of these kinds vanish.
3. **What stands for a code, a figure, a date or an id is one.** From a machine `substrate/money` now refuses a fact whose figure, axes or period don't read, and `substrate/norm-binding` a body that the call doesn't see, a portion that isn't held and a day that is none, and `substrate/organisations` a match that earns the grade of a member's own word, whose author is any text (`arguments_malformed`): free text there would be told as if it were no word of the AI's. Money says which of them it was. *Cost:* an AI can't propose the force of a portion before a member has recorded that portion; as proposed it couldn't have been taken up either.
4. **Removing words asks the hold of the whole store,** since what went was another document than the one the proposal cites. *Cost:* on the ground of confidentiality they stay stored while any litigation hold stands, hidden all the while, and are tried again each day.
5. **A placement whose note a member wasn't told is placed with none** when they take it up as proposed.
6. **No search finds a proposed placement by a note that the call isn't told.**
7. **Of two suggestions for one capture, the later is left out only where the earlier one's reason is told;** else a member would lose a reason they may see.
8. **Once a suggestion's words went, the same may be suggested again,** since what connected the two is no longer known. *Cost:* members may have to dismiss it twice.
9. **A run may still be refused a suggestion because another run's, dismissed, named the same things,** though it couldn't see all that one read: the refusal spares members, and says no word of the other.
10. **Why a machine suggested a capture goes with what its run had read also where a member took the suggestion up.** Unlike the others, taking one up takes no text of it: the member's act is on the document.

11. **Whoever set a proposal aside is told why they did wherever the proposal is told at all,** though they may not see all that its run had read. Gone, their own words would tell them that something is hidden (item 1234), and they tell them nothing new. *Cost:* where a document is limited later, a reason that quotes it stays with whoever wrote it. The judge of pull request 1298 hid it from them too; no package that asked it then keeps a reason. Where the AI's words are the proposal itself, it goes whole, as all that names something hidden does.
12. **Of every place in a proposal where a text may stand, its package says whether a machine's words there are its own or what holds them, or it doesn't compile.** `freeWordsOf` of `kernel/work` makes each package's `FreeWords` of one row for each place in the proposal's type. The three readings of this branch had found such places one by one. *Cost:* some 90 rows, and one for each field added later; whether a row that says a text is held is true is still for a reader to see. `intake/withholding` keeps its constant as it was.

An extent's texts (`ref`, and others that the record can't hold to the document) are free to a machine as well, in every package that cites. That is older than this branch: flaw notice `n8qqnrppr` on `ExtentBase` of `found/passages`.

### For the canon

The entries that pull request 1298 names (`b386fv`, `3c03sk`, `2tmbhk`, `3b8zze`), and one for ruling 4: `5qbxm3` lists what counts as covered while any hold stands, and an AI's words that rest on more than the document they are about aren't in that list. Rulings 1 and 11 belong in `b386fv`, in its sentences on what was taken up and on what was set aside.

### Tests

New, each in a file of its own that ran first: `words.test.ts` in the seven packages, `kernel/work/test/taken.test.ts`, `kernel/passages/test/forgotten.test.ts`. That a place left out doesn't compile is shown in `taken.test.ts`; `edge/words` lists `TextPlaces` as names. The cases of the words not told are in `kernel/work/test/taken.test.ts` and the `words` files of money, norm-binding and ties. The worlds of `substrate/policies` and `substrate/obligations`, whose cases read a norm that a machine proposed, now say that every call may see what a run had read. One old case changed with its rule: in `norm-binding` a machine may now leave `why` empty, so that case gives a blank one. `tools/world-capture` takes a hold on work for each package of its family (`workOf`, before for withholding alone). The worlds of these packages' own tests say that every call may see all that a run had read, unless a case says otherwise.

# An AI's own words, on the screens (item 1261, step 2; item 1274)

An AI's reason isn't told to a member who may not see all that the AI had read (item 1261). The program then gives an empty text. Before this, some screens showed an empty line there, some showed nothing, and some said something of their own, so an attentive reader could tell that something was hidden. Now every screen of these packages says "No explanation is shown.", whether none was given or it isn't shown to this member.

Pull request 1298, on main, holds step 1; step 3 (the packages beneath) is the part above.

**What changed**
- `ui/shell` has one function, `explained`, which shows a reason as it was written, or the sentence. The list of what was set aside uses it too, so every such list has it at once.
- `ui/document`, `ui/projects`, `ui/question`, `ui/ai`, `ui/subjects`, `ui/intake` (why a held document was suggested for a question) and `ui/find` (the note of what was only proposed for a theme) use it wherever words of a proposal, a find, a machine's judgment or a question that a machine raised are shown.
- The run in which a machine raised a question or suggested a reading is told to nobody on the page of a question (item 1274): it was left out only for whoever may not know of its project, so that its absence told of one. The word "run" (`screen.question.run`) is gone.
- Four texts became one, `screen.shell.no-explanation`. Gone are "No explanation is shown." (`screen.document.no-explanation`), "No reason is given here." (`screen.shell.aside-no-reason`), "No reason was given." (`screen.themes.taken-out-no-reason`) and "How it was worked out can't be shown." (`screen.assistant.signal-untold`). The last told that something was hidden.
- Comments alone in `slice/use-counts` and `slice/standing`: how often like cases ended alike isn't given outside the team by a column of people; `intake/source-parts` is also given what looks for a member who is away; every AI run starts at a member's act, with four exceptions.

**Decided here** (a session's readings under item 1261, for Arch to overturn)
1. No text and an empty text read the same wherever the words are an AI's. If they differed, the empty one would tell that something is hidden. A member's own placement in a theme without a note says nothing.
2. A note on a reason in a reading is optional. Where a suggested reading is listed for a member to decide on, a missing or empty note says the sentence. Once taken up, or where a suggested one is opened as the reading shown, a missing or empty one says nothing, as a member's missing note does; else a member's every reason without a note would say it.
3. Only words that are there are offered for removal for good. An empty "why it was raised" is not offered, since that would tell that there is one.
4. A machine's judgment that two documents contradict says the sentence where its reason is gone, not that it was removed for good. A member's own removed words still say so.
5. Where a member took something out of a theme without a reason, the sentence stands too, whoever left it out.

**For the canon** (for Arch to fold at the merge): in `b386fv`: "Wherever a screen shows why something was proposed, found, raised or set aside and no words are there, it says 'No explanation is shown.', the same whatever the cause, and nothing beside it tells that words are hidden."

**Port's screens** are untouched and are named in a contract notice on `explained` of `ui/shell`, one for each package (`n7942f30c`, `ng6dx70pb`, `n0sfgaq6d`): `ui/action`, `ui/case`, and `ui/matter` to be looked at. One test of `ui/case` asserted the key that is gone, and asserts the new one now. What `ui/subjects` shows of why something was proposed of an office's act (pull request 1305, on main since that branch began) says the sentence too.

**Tests.** New: `ui/shell/test/explained.test.ts`, `ui/question/test/unexplained.test.ts`, `ui/projects/test/unexplained.test.ts`. In three existing files the asserted keys and two made-up answers changed, since the keys are gone and one made-up step lacked its `why`.

Meets notices nscbtw8kt, nv9psjw2c and n1k9c6zty.

# Whether a rule bound an office, over all the days of an act (n98e54kzd, our part)

The last part of the flaw notice `n98e54kzd` that lies in `substrate/norm-binding`.

Of an act known only to several days, as to a year, whether a rule bound the office was asked on the first day, the last, and those between on which what the office is part of, or is recorded as outside, may turn. That the rule, or a law that imposes it, went out of force in between was missed. Of two laws that impose it, one through March and the next from July, the rule read as binding all year, so an act in May could be told as "not followed". The other way, a law that imposed it from April to June alone could be missed, and the rule read as firmly asking nothing.

Now `BindingTurnsOn.days` holds the days on which the force of the rule may turn, of each norm that takes it in, and of each law that imposes one, each law by itself. Where two days differ, the answer is undetermined. The form of the contract is unchanged, and so are `slice/norm-answers` and `slice/case-checks`, which ask on these days already.

### Rulings (a session's, none of it Bob's words)

1. **A rule that laws alone impose is asked of the force of each of them.** A gap between two reads undetermined over the act; where the next begins the day after the last one ends, it reads as binding.
   *Tradeoff:* of an act known only to a year, more is undetermined until its day is found.
2. **Every such day is asked with the day before it, by one rule for all of them,** the lines by which an office is part of another included. *Reason:* an adoption gives no day; it only ever begins to hold, and shows at the end of the stretch in which it begins. One made on the last day that a rule stood is found so. *Tradeoff:* a few more days are asked; it changes no answer.
3. **These days are never kept or shown, nor how many there are.** One may tell of what a member may not see. The contract says so now; `slice/determinations` leaves them out of what it pins already.
4. **Answers only become less firm by this, never firmer.**

*Found with it, older than this and raised:* `ntzp06hcb`, that where the section of a law that imposes a rule, or takes it in, was repealed alone, the rule still reads as binding; and, on `Adoption`, that an adoption never ends, though the ordinance that made it was repealed.

`n7jzz2hrq` closes with this. `n98e54kzd` closes once `slice/norm-answers` has its half on main too (`claude/br-every-day`).

### For the canon

Nothing to fold. `ajxk3v`, `m1nrdd` and `m2h4y2` say it already; this makes the code hold to them.

### Tests

New, `packages/substrate/norm-binding/test/force-days.test.ts`: five rules that turn in the year 2024 and one that doesn't, each asked on every day of the year; no answer is given on any day that the days asked don't bring out. Three old expectations of exact days were brought up to date.

# What a duty comes to (item 1273, and what a source said)

### What was decided

- **1273. What met a duty counts only once its day has come.** Until then the duty stands as without it: "Not due yet", or "Overdue". Where it may have happened and that can't be told (a month still running), it is "Not due yet" until it is due, and undetermined after that (`match_unsure`). The match is kept and shown all the while, headed "Matched to" and not "What met it". One that a later match corrected doesn't come back. A calculation counts by the same rule, and one that meets the duty counts while the match is still to come. The relationship "was met by" holds from that day too.
- **A payment met a duty only where every figure of it stands and says that the money went:** not withdrawn, actual, and paid or collected. Else it isn't known, once the duty was due. A member said that it was paid, and the figure doesn't deny it, so the duty never reads as though nothing had been said. `matchOccurrence` refuses nothing new, since a figure can be withdrawn after the match.
- **Over several days a source was in force, or wasn't, only where it is so on each.** It is asked on the first, the last and each day between on which `inForceTurns` says that its answer may turn. What the answers rest on is named for each of them. The last day of a source that ended is found by the same days, and so are the duties that bind a person in a given month.
- **A recorded change goes with a document only where its state, or its day, was read there.** What its source was read to say is kept in a table of its own (`source_said`) and goes alone; the change stays in its place, so nobody is noticed of one lapse twice. Whoever saw the document keeps their "Overdue" too, with their own reading of the law beside it.
- **That nothing is owed is told to each by the documents that they have it by.** Readers who have it by another document get a row of their own, a second later, so the expunging of one paper takes it from its own readers alone.

- **Why it changed is told truly.** Where a figure that paid a duty is withdrawn, or the day of what met it becomes unsure, the change to "undetermined" says that what it rests on changed, and not that somebody matched something.
- **What a duty left undetermined by a figure rests on names each figure that may count,** since the occurrence doesn't say which did. The page says of a calculation of days not over that it hasn't met the duty so far, and not that it doesn't say whether it is enough.

### Stored projects

`source_said` is a new table with its own first step. Rows recorded before it hold the answer in their derivation, and are read and expunged as they were.

A duty adopted from an expunged text was noticed again, because its changes were written anew at the end of the order. For changes recorded from now on this no longer happens; rows from before are still written anew.

### Tests

New: `force-days`, `ahead` and `source-said` in `substrate/obligations`, `matched-to` in `ui/subjects`. Changed: three cases of `occurrences.cases.ts` matched an event after the instant asked, and now ask later; one of `parted.cases.ts` waits the second for the second row.

### Raised, not mended here

- `n6hv17szk` (`substrate/obligations`, `occurrenceAt`): part (2) of `nyrzdebv5`. It waited for what `claude/ui-action` brought, which is on main now, and is still to build.
- `nzffn05w9` (`substrate/analysis`, `TargetReading`): a figure is judged against a limit that another rule displaced.

### For the canon

The texts for `nee22w`, `kqg8pf` and `rqr2w3` stand in `docs/engineering/slices/port/owed/b17-obligations.md`.

# A stale calculation, and an office's calendar

The lower half of `nsb2171rz`, and `nxec5g4wx`.

### Rulings for Arch (number by Arch at the merge)

1. **A calculation is stale to each member from the day on which they came to read its figures otherwise, and each is told once.** A letter of one project corrects an amount on the 5th; an open one does on the 20th. Whoever is in the project is told the 5th, everybody else the 20th, and neither learns of the other's. Before, the second heard the 5th, or, where they had read the feed since, nothing.
2. **Whom a mark concerns is settled as it is made.** The hourly pass reads the figures once for each reading that limited documents make, as a duty's changes are told since item 1265, and marks each reading that reads them otherwise. Whether the mark stands is asked again at each pass, of whoever is in its projects and no other, so that no paper of another project keeps it standing; and where a paper was shared with more projects since, it is made anew. So what somebody was told by stays theirs after the correction is withdrawn, and their "Overdue" stays with it.
3. **A mark is not made for each paper, as the notice proposed.** The judgment weighs all that is held of a figure at once: two papers may do it only together, a third may undo it for some, and an act may have no paper.
4. **A mark goes with the papers by which that reading reads otherwise.** Once one of these is limited, whoever can't see it is no longer told by the mark. A paper that had no part in it takes nothing along.
5. **Only the projects that change an answer tell readings apart,** and four at most, as with duties. A letter of one project beside papers of three others makes one mark.
6. **An office's calendar is found upward alone.** An office beside another under one body was counted on that one's closed days, against the contract. *Such due dates move for everybody,* and a recorded state that hangs on one is recorded anew at the next pass.
7. **`governingLines` of `substrate/calendar` says by which lines a call finds the calendar.** Nobody asks it yet: `substrate/obligations` does in the next unit.

### What a member may meet

- **Marks from before** say for nobody whom they concern. The first pass makes them anew. Whoever's day was wrong keeps it for that run, and whoever was never told of it isn't told now, though the calculation reads as stale to them wherever it is shown. To tell everybody anew would break "told once" for all the others.
- A check of a calculation (`slice/case-checks`) is found void once more where a mark is made anew, since `standingMark` moves with each mark, whoever it is for. Its contract says so.
- Whoever is in more than four of the projects, and not in all, may be told late, and never a hidden thing.
- **A calculation over a frozen set that names something of which nothing tells whom it is limited to** (an identity claim, a person fact, a participant of an event, a fact about a norm, a row of a slice): where not everybody sees that thing, the pass tells nobody that the figures read otherwise. The feed and the label then go on saying nothing, for as long as it is so, though a case carries the calculation as stale to whoever reads it so. Such an id moves no figure itself, and where everybody sees it nothing changes. Better silent than told to somebody by what they may not see.
- That a calculation is stale to everybody who sees it is asked of who sees it at that moment, and not said where that can't be told, or where more than four projects make it doubtful; then each is told by their own marks alone.
- **A mark stands as the last pass found it, so up to an hour too long.** (a) It names the papers by which it was made, and goes at once for whoever can't see one of them. It doesn't name a paper that an event or a line alone is seen by, nor one by which the figures came to read otherwise only after the mark was made. Once such a paper is limited, the mark may still be told until the next pass, also to somebody who joins the project meanwhile: that the calculation is stale and since when, and nothing of the paper. To name the first kind, each calculation would have to keep which events its maker saw. (b) Where a letter that somebody sees has just undone the staleness for them, a duty that the calculation met can still come overdue to them within that hour. The pass after takes it back; that it was told stays in their list, as every such notice does. These delays are raised as a flaw by themselves: `n3d4cwks4`, on `Staled`.
- Until the pass, up to an hour, a case already carries the calculation as stale to whoever reads it so (`calculationForCase`), as before.

### How

- `substrate/analysis`: `src/read-apart.ts` (new), whom a mark concerns; `src/limits.ts` (new), the one list of what a calculation rests on, with whom each is limited to, where the types require a row for every kind of id of the packages beneath: its tables, sets, draws and calculations, its payments with every other state of them, whatever says how settled one is, the policy it is set against, and the obligations of a set as they stand now; the column `reading` of `staled`, `judgedOtherwise` answers the papers too. A line that a payment concerns may be limited: that is asked by `lineSeenBy`, which `AnalysisStart` already has.
- `substrate/datasets`: `papersOfTable`, the documents and the hidden projects by which readers of a table may be told apart.
- `substrate/obligation-forms`: `setsOf`, `projectsIn`, `readingAmong`, `APART_MAX`, moved from `substrate/obligations` as they were.
- `substrate/calendar`: `governingOffice` climbs level by level, `governingLines`.

New cases: `calendar/test/governing-lines.test.ts` (3), `analysis/test/stale-for.test.ts` (16, the last with a duty that comes overdue to each on their day).

### For the canon

- To `r2pxqg`: a calculation is marked stale for each reading of its figures, and each reader is told once, from the day that they came to read them so. A paper limited later takes from the others what they were told by it.
- To `qe1kkf`: an office with no calendar of its own is counted on that of the nearest office it is part of, never on that of an office beside it.

### Notices

`nxec5g4wx` closes. `nsb2171rz` stays open, for `substrate/obligations` and for its second part, raised from here: a line not known to hold counts as holding. Raised: `n3b5fymw3` on `LegCondition` of `slice/question-reading`, naming the feed of `slice/reevaluation`.

# Covered PDFs: fonts and form fields

#### found/redaction: words that a reader's program draws itself (najfz6f92)

- A field's value, a list's choices, a button's caption and a note without a drawing are drawn by the reader's own program, in the font they name. A covered copy had cut that font down, or left it out, so they lost letters, and nobody was told. Now they stay whole: where their font was cut, or isn't in the copy, and doesn't show every letter of them by what is left, they are given a font that every reader carries, as near to theirs as those are. The copy says so (`fonts`).
- Their letters are **not** counted among those that the font still shows, nor drawn by us from it, as the notice proposed: a font mostly holds only the letters its file used, so whether it could show "Zebra" would tell whether the covered name had a Z. What decides is the value and what is left on the pages, so two originals that differ in the covered words alone give the same copy. A case holds it.
- A value in letters or signs that no such font surely shows (Greek; a sign of a font that isn't ZapfDingbats) refuses the copy (`font_tells`), but not where nobody sees the field. The sentence a member reads says that cause too: "The letters the file brings along would tell what was covered, or a form's field or a note can't be shown without them."
- **What a cut font may still say is one rule now, in place of patches** (`src/pdf/font-table.ts`). A font from which letters were taken is written anew from tables that list every entry that may stand in it: in the font, the one within it, what describes it, and its program. Each is reckoned from the letters left, or is one value for every font. What a font's design ought to fix doesn't stand for that alone, since nobody can know of every program that it didn't reckon it from the letters used. As it was stays only what the format has a few words for and no reader can do without (what kind of font it is, the name of its code map), the font's name without what stands before a plus, the unit that outlines are drawn in and how they are filled, and the instructions that a TrueType program's glyphs share, where a glyph left has some: without these last some fonts' letters fall apart. What isn't listed is dropped, and where a needed entry can't be made so the copy is refused. Nothing there is told which letters went. It closes what readers had found one by one (shared lists of names and widths, the six letters before a name, maps, boxes, code ranges) and what nobody had named yet:
  - a letter's number, or its glyph's, where a program gives those in the letters' order: it told how many of the used letters stood before it. Codes and glyphs are numbered anew wherever a code isn't its letter's own, no longer only where they came in order;
  - glyph names that are numbers, the usual width, the heights, weight, slant and flags that some programs reckon from the letters used (whether a font has serifs or leans is told by its name now, also for the plain font of a field), the parts that a compact program's glyphs call, its texts and its fonts, and a drawn font's list of pictures;
  - family, weight, language and style; the supplement of a collection of letters; which encoding a font rests on, where it states one or lists its letters without one, and that it still had a list beside it whose every letter was covered; whether six letters stood before its name, and what they were ("CMTIZZ+" no longer makes a font lean); a TrueType program's dates, bits, line heights and what it says it needs to run; a compact program's stems and heights for coarse screens. Without these a copy prints as before, and small letters on a coarse screen may be a little less sharp;
  - which glyph a code shows where a program's maps differ, which hung on the covered letters;
  - a font left whole because every covered letter stood elsewhere, which said just that.
- Every font that shares a part with a cut one is under the same rule, and the parts go from the file, whatever else names them: a form's font that no page shows keeps no such list. A Type 1 font that lost nothing and shares only lists keeps its program: of the fonts of a page written by pdfTeX, only the one that lost letters is shown in a font of the reader's.
- Letters left stay readable and can be copied. Two kinds of compact fonts that refused the copy are now cut: those whose glyphs have names, and those in an OpenType wrapping.
- A covered field or note counts in its fonts as any covered text, also where a program draws it.
- A check box or radio button whose sign font, ZapfDingbats by name, was cut or left out gets the ZapfDingbats that every reader carries, and the copy says so (`fonts`). In any other font of signs it refuses the copy as before.
- A font written where it is used, whose every letter was covered, is left out and no longer refuses the copy.
- A caption or a value in Wingdings and its like counts as signs: it refuses the copy instead of showing letters in their place.
- The notice's other part, the sentence on cells of other workbooks, already says XLSX alone.
- After a `Q` within a text, where the format has none, the copy states where the pen stands, since programs differ on whether it goes back.

Refused now where it wasn't, since a font left whole would say that every covered letter stands elsewhere: a font that can't be cut. This is raised as a flaw by itself (nv6zyxj29, with its mend). Most often that is a simple font of the older kinds (Type 1, Type 1C), whose program isn't written anew but left out for a font of the reader's, when it still shows a letter that such a font has no plain name for: "Th" as one glyph, a hyphen named by its Unicode number, Greek, a letter of Central Europe. Rarely: a font drawn by contents whose glyphs show text, that has none for a letter shown, or don't say how large they are and reach past a line; a font of a predefined code map, which on `main` lost its widths in silence.

Old cases brought up to date. In `test/pdf-lines.test.ts`: letters that a font names by numbers are looked for by their new codes; a drawn font has a glyph for every letter it shows. In `test/pdf-shared-fonts.test.ts`: a list that says only what Windows' encoding does is that encoding's name now. In `test/pdf.test.ts`: one names another font for its form, since its field now rightly gets a plain one; three look for a letter in the one map that a cut program now has, by Unicode or by the new code; the compact font's glyphs state their own widths.

What the contract now says is not proved: in which of the file's fonts the words stood, so that a word with a letter that the font of the rest hadn't may be known from one without, or what else a program wrote otherwise on account of such a letter (whether it gave a map to letters, or codes of another kind). No writing anew of one font ends that.

What is said here of how other programs write fonts (pdfTeX, and "some" or "many programs") is from memory of them; none was at hand to look it up. The rule above doesn't rest on it.

The notice najfz6f92 was given a third text on 30 December, on older fonts; the command adds to the open one of an item. That text stands by itself as nv6zyxj29 and isn't closed here.

#### found/formats-pdf: what `Q` gives back (nq48rw1h9)

- `Q` gives back all that `q` saved of how text is shown: the font and its size, the spacing of letters and of words, the width, the leading, and the place on the page. Only the place was given back, so words read on in another font came out letter by letter.
- In the same place, two of its kind: a font that a graphics state names (`gs` with `/Font`) is the font now, where it was passed over and the text read on in the one before; and a form gives back no state saved outside it, nor leaves one of its own (one `Q` too many in a form took the page's, and moved all that followed).
- Text shown after `Q` where no font had been set before `q` is `no-current-font`, as the format has it, and no longer read by a font that isn't in force.
- A font written where a page, a form or a graphics state names it, and not as an object of its own, is kept by its own dictionary: it was kept by its name, so that a later page that wrote another font of the same name was read by the first one's letters.
- A saved state weighs 256 bytes toward the page's ceiling instead of 128, since it holds more: some 98,000 may stand open at once.
- The rendering mode and the rise aren't read here, before as after. The walk for pictures keeps the place alone, which is all it uses.

**What it means for a covered copy (item 1264).** Nothing covered before is uncovered. What is covered is decided by `found/redaction`'s own walk (`src/pdf/content.ts`), which gave back the whole state already, and which this doesn't touch. This reader is asked by the copy in three places. (1) `saidBy` and `proveText` hold the words of the pages that weren't changed, original against copy, both by one reader. (2) `proveReading` asks what lies in each covered area; the letters now stand where a program draws them, so that a letter wrongly placed no longer refuses a copy or passes for one that lies elsewhere. The walk's own proof stands before it, unchanged. (3) `findInPdf` gets words in their order. So an answer may change from refused to given only where every letter was out of the areas by the walk's own proof.

Tests: `test/saved-state.test.ts` and `test/written-fonts.test.ts` (new, each by itself), then the packages formats-pdf, reading and redaction once each. The other users of the reader run in ci.

For `found/redaction`: `test/pdf-fonts-anew.test.ts` (six kinds of font, each about two words of other letters and number: the copies are the same byte for byte), `test/pdf-fields.test.ts` and `test/pdf-shared-fonts.test.ts` (all new, each by itself first), then edge/words. Every test file of the package has passed on the last state. `app/plane` and `slice/renditions`, which use `redactFile`, run in ci: none of their files has a form or a note drawn by a program.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_012hdw2SyeiPDhzh9xSavtvd
