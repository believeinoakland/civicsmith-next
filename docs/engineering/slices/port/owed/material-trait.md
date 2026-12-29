# Unit `material-trait`: whether a person's race or the like is material to a case

Bob's items [1180](../../../../harvest/rulings/1180.md) and [1185](../../../../harvest/rulings/1185.md); canon `ew2jnz`, `6mfsp9`, `23w6jr`, `2d7jtz`, `vdyj3p`, `rjqgja`, `k8jkfx`. Nothing of it is built. For Port #31, after pull request 1208 (part 1 of notices unit 10); names of new things are proposals, and nothing was run.

**Since item [1207](../../../../harvest/rulings/1207.md)** (Bob, 29 December) all that this page says of covering a list or a register's row, and of a name beside its covered row, goes for a document that wasn't public alone. In one that was, only home addresses and phone numbers are covered, and a public register's row is such a one. New for the preparer: where the record doesn't settle that a document was public, where anybody can get it; until then it counts as not public. And until there is a sure way to cover, a case or a review copy with a list that wasn't public is refused. The questions on the case's own words, figures and tables stay.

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
