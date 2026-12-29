# Unit `material-trait`: whether a person's race or the like is material to a case

Bob's items [1180](../../../../harvest/rulings/1180.md) and [1185](../../../../harvest/rulings/1185.md); canon `ew2jnz`, `6mfsp9`, `23w6jr`, `2d7jtz`, `vdyj3p`, `rjqgja`, `k8jkfx`. Nothing of it is built. For Port #31, after pull request 1208 (part 1 of notices unit 10); names of new things are proposals, and nothing was run.

**Since items [1207](../../../../harvest/rulings/1207.md) and [1216](../../../../harvest/rulings/1216.md)** (Bob, 29 December) nothing is covered because a document lists people by race or the like, so what this page says below of covering a list, a register's row or a column, and of a name beside its covered row, isn't built. What holds instead:

- **A list that was public** travels as it is; a public register's row is such a one.
- **A list that wasn't public** isn't published and leaves with no review copy. The case may name it as support for a finding, with nothing quoted, and no finding rests on it alone. Built with item 1204: such a document travels as `private_list`, and the check `private_list_told` refuses the rest. The member who looks through a document that wasn't public says whether it is such a list.
- **Public**, as the program tells it (`wasPublic` of `slice/renditions`): this team's copy itself fetched the document, or the archive file it was cut from, from an address without signing in, and keeps that address whole; an address that holds a key, or by which somebody shares a file of theirs, doesn't count. Nor does a case give such a link to a document that wasn't public and that it doesn't show whole: it names the site alone (`privateSite`). Of any other the member may say where anybody can get it, at a web address or from an office that gives it to anybody who asks; until then it counts as not public. The owners are shown each such document before they sign, with who said it.
- **Home addresses and phone numbers** that a public document itself prints stay in sight in the case's copy, with nothing for the member to do; a member may still cover a place by their own mark (item [1218](../../../../harvest/rulings/1218.md); `vdyj3p`, `vkn739`). In any other document they are covered as today, and the case's own words never give one. Built with item 1204, in a case (`lookOf` of `slice/case-evidence`) and on a docket. On a docket nobody can say yet where a document can be got: one that Civicsmith didn't fetch from an open address counts as not public there, and such a list is refused (a notice stands on `slice/docket`).
- **A photo that was public** is shown as it is, faces and number plates included, and only its camera details are taken out. The ceremony's Photos step asks for marks only on photos that weren't public, such as the team's own (`k8jkfx`, `jbyp51`, `wzpvt6`). Built by item 1217: a mark on such a photo covers nothing, a mark on any other says too whether it shows a list of private persons, and each label says what was done to its photo. Its copy is made without decoding it (`withoutDetails` of `found/images`), so a progressive JPEG, a GIF and a WebP go too, and the color profile stays, without its words. Where Civicsmith can't read such a copy's pixels the case states none (`pixels: null`) and its file verifies it, against the letter of `fdjans`. A HEIC, a TIFF and the like still stop the signing. In a photo that wasn't public a member marks a person's home address or telephone number too, as a photo of a letter shows it. Whoever says where anybody can get a photo is named to the owners who sign, of a case and of a docket.
- **An address or a number that a public document prints, in the case's own words,** is found by no check: `home_detail_told` goes by what a copy covers, and a public document covers nothing. In a review copy the draft's own words are still covered by their form.
- **The questions on the case's own words, figures and tables stay,** and so does the reason for each private person named beside such a fact, one whom a public list names too.

**What changes.** Part 1 leaves the race, the age or the like readable in every list. Now it stays only where a member said that it is material to the case. Nobody publishes before part 3a, so nothing published is wrong meanwhile.

## What the preparer is asked

- **When:** as soon as a document was said to be a list of private persons by race or the like, a row of a register to be one, or a comparison goes by such a fact. A case with none of these isn't asked.
- **What:** for each kind of fact that stands there (race, ethnicity, sex or gender, age, and others in the member's words): "Is this material to the case?" "Yes, because ..." with a reason that can't be blank, or "No". Nothing is preselected, and no reason is written for them. The assistant may propose one, marked as its own, and it counts for nothing until a member takes it up.
- **By whom:** a member who has joined the project, in their own session. All owners see it before they agree to the case.
- **Not answered** is "not material": the fact is covered, and the case isn't held back for it. The screen says so.

## Where it is kept

With the draft (`slice/case-drafts`): one entry a kind, with the reason, who and when. It holds for that case alone, and a next edition is asked anew. A changed answer ends a case that was prepared, as another look does (`cover_changed`). The published case gives the kinds and their reasons.

## What is covered without it

- In the copy of a list: the column of that fact, beside what tells who they are, and in every row, an official's too. A second kind of what is covered, beside `listed_person`, with a sentence of its own on the page: "not material to this case".
- In a register's row that is cited: the same cell.
- In the case's own words, a figure, a table or a review copy: the fact isn't told, so a comparison by it isn't published until somebody says that it is material. The program knows it by the column a figure goes by. In a sentence only a reader can tell, so the owners are told to look, and a word alone refuses nothing.
- A document that tells of one person in its running words travels as it is.

**Beside a name** (`2d7jtz`). Where the fact is material, the case may name a private person beside it once an owner has said why, for each person. So §5 of `case-people-answers.md`, by which a name beside its own covered row is always refused (`home_detail_told`), changes in part 3a:

- A row in which every such fact is covered tells nobody's race. A name beside it is refused no more.
- A row in which one can be read: refused until the entry for that person holds an owner's reason. The refusal offers three ways: give the reason, leave the name out, or rest the text on another document.
- The reason stands with the person's entry in `people` (`DraftPerson`, `NamedPerson`), isn't blank, is never drafted, and is published with it. The basis for naming them is asked as before.
- In the list itself the name stays covered.
- A name beside such a fact in a sentence, with no row beneath it, is a reader's to see: the owners are told to look.

## Which packages

| Package | What |
|---|---|
| `slice/case-drafts` | the entries, the act that says one, and an owner's reason for a person named beside such a fact |
| `slice/case-facts` | the second kind of what is covered; some 3,900 bytes are left in its contract, and parts 3a and 3b want them |
| `slice/case-evidence` | which kinds of fact a list holds, said at the look; what is covered goes by the draft's answers |
| `slice/renditions` | a covered column of such a fact. Part 2b holds that a column of race "isn't one that can be covered": it has to be |
| `slice/case-checks`, `slice/case-judging` | rows, figures and tables; a held case ends with a changed answer |
| `slice/case-document`, `tool/case-checker` | the form, its sentence, and what the checker can't tell |
| `edge/words`, `ui/case`, `ui/published` | the question, the reasons, the page |

**When.** Best with parts 2b and 3a, which open the same packages; the paper is on the branch of 1208, `docs/engineering/slices/contracts/case-people-answers.md`, whose §1, §4 and §5 say that the race stays. A calculation over a covered column can't be made again by a reader (part 3b); no such figure is published, so nothing is lost.

## Must act

- `intake/capture` Arrived, arrivalsOf, arrivalsUntold -> none: each arrival says too whether its address was cut back; of the other two the comment alone is shorter.
- `slice/renditions` Carried, AreaShows, carry, markPhoto, PhotoCopy, PhotoCopyStands, PhotoMark, PhotoShown -> none: `private_list` is a new way to travel, taken by all who read it; a mark says too whether the photo lists private persons, or where anybody can get it, and one on a photo that was public by the record is refused; an area may show a home address or a telephone number, and a photo's copy may be a GIF or a WebP, or one whose pixels aren't read.
- `slice/case-evidence` checkHomeDetails, CoversHere, DetailStands, homeDetails, HomeDetailsShown -> none: the look asks of a document that wasn't public where anybody can get it, or whether it lists private persons.
- `slice/case-facts` Travels, Material -> none: a case may state `private_list`, an origin that says a private link isn't given, and a photo's copy without its `pixels`.
- `slice/case-judging` DocumentCheck, RecordCheck -> none: `private_list_told` is a new check, and what a public document prints is no fault of `home_detail_told`.
- `slice/case-check-forms` CaseNotice, CHECKED, DocumentShown, Wanted -> none: `public_by_word` is a new notice, and each document says what holds of it as a photo.
- `slice/docket` HomeDetailsPrinted, MayPublish, PlacingBar -> none: `private_list` is a new answer and a new bar, and of a photo that goes uncovered by a member's word it is said whose word that is.
- `slice/docket-signing` CarriedCopyTold -> none: the same is told to whoever signs.
- `tool/case-checker` checkCaseFile, Unconfirmed -> none: a photo's copy whose pixels aren't stated is checked by its file, so other bytes are a difference; the comments alone.
