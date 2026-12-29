# Unit `material-trait`: whether a person's race or the like is material to a case

Bob's items [1180](../../../../harvest/rulings/1180.md) and [1185](../../../../harvest/rulings/1185.md); canon `ew2jnz`, `6mfsp9`, `23w6jr`, `2d7jtz`, `vdyj3p`, `rjqgja`, `k8jkfx`. Built, but for photos (item 1217).

**Since items [1207](../../../../harvest/rulings/1207.md) and [1216](../../../../harvest/rulings/1216.md)** (Bob, 29 December) nothing is covered because a document lists people by race or the like, so what this page says below of covering a list, a register's row or a column, and of a name beside its covered row, isn't built. What holds instead:

- **A list that was public** travels as it is; a public register's row is such a one.
- **A list that wasn't public** isn't published and leaves with no review copy. The case may name it as support for a finding, with nothing quoted, and no finding rests on it alone. Built with item 1204: such a document travels as `private_list`, and the check `private_list_told` refuses the rest. The member who looks through a document that wasn't public says whether it is such a list.
- **Public**, as the program tells it (`wasPublic` of `slice/renditions`): this team's copy itself fetched the document, or the archive file it was cut from, from an address without signing in, and keeps that address whole; an address that holds a key, or by which somebody shares a file of theirs, doesn't count. Nor does a case give such a link to a document that wasn't public and that it doesn't show whole: it names the site alone (`privateSite`). Of any other the member may say where anybody can get it, at a web address or from an office that gives it to anybody who asks; until then it counts as not public. The owners are shown each such document before they sign, with who said it.
- **Home addresses and phone numbers** that a public document itself prints stay in sight in the case's copy, with nothing for the member to do; a member may still cover a place by their own mark (item [1218](../../../../harvest/rulings/1218.md); `vdyj3p`, `vkn739`). In any other document they are covered as today, and the case's own words never give one. Built with item 1204, in a case (`lookOf` of `slice/case-evidence`) and on a docket. On a docket nobody can say yet where a document can be got: one that Civicsmith didn't fetch from an open address counts as not public there, and such a list is refused (a notice stands on `slice/docket`).
- **A photo that was public** is shown as it is, faces and number plates included, and only its camera details are taken out. The ceremony's Photos step asks for marks only on photos that weren't public, such as the team's own (`k8jkfx`, `jbyp51`, `wzpvt6`). Today it asks for them on every photo. That is item 1217, nobody's yet. To settle there: the label on the published copy, which says "Faces, plates and camera details removed" and isn't true of such a photo. A photo or a scan of a list of private persons (a jpg of a printed roster) goes by the Photos step, which doesn't ask whether it is such a list: item 1217 has to ask it there of a photo that wasn't public, as `checkHomeDetails` asks it of a document.
- **The questions on the case's own words, figures and tables stay,** and so does the reason for each private person named beside such a fact, one whom a public list names too.

## The case's own words: built

The case's own words are what a member wrote or named in it: its title, claims, account, statements, reasons (why somebody is named beside such a fact too), captions of the timeline, what the team says of a document, and a calculation's question, terms and columns. A quotation, a document's title, a register's row and a rule's text are the record's. No entry binds a letter so.

- **Which facts are material:** a member writes them in the draft (`person_facts` of `slice/case-drafts`): the fact in their words, why, and the findings it is material to, with the calculations that go by it. No machine drafts it, and a next edition begins without it. The case prints them (`personFacts` of `slice/case-document`).
- **Why a private person is named beside one:** an owner writes it with the person (`beside`), and the case prints it.
- **What the program finds:** a calculation that goes by a column whose heading reads as such a fact and that nothing called material names; and, in a case that gives such a fact, each person named on another basis than their position with no `beside`. For all of that together one owner is asked once (`person_facts_said`), and the word holds while the case's words stand. Where nothing is found nobody is asked.
- **A telephone number or a street address in the case's own words** holds the case back (`home_detail_told`, with the words), wherever it comes from, unless a member listed it among the draft's `offices`. So does one in what a member observed, or in their signed account of a document, both of which the case carries in their words: they write another. A digest, an id and a calculation's figure aren't read for it. One taken off that list ends a case prepared by it.
- **Not built:** that a document's own words, on which the finding rests, state the fact of whoever is named beside it (`23w6jr`). The owners are told so where they write the reason and before they sign; no member is asked for the place, and the case doesn't show it. The notices njtb640mn, nsqz7c64f and nb8dm1wjw stay open for it.
- **What only warns:** the notice `person_facts`, in every case: which facts are called material, or that none is, and that the owners read the words, captions and quotations for others. No word in a sentence is refused by a program.
- **The checker** holds each fact to a reason and a finding, and each `beside` to a case that gives such a fact (`reference_unlisted`), and says that it can't tell whether a sentence gives another (`not_judged.person_fact_unsaid`).

## Must act

- `intake/capture` Arrived -> none: each arrival says too whether its address was cut back.
- `slice/renditions` Carried, carry -> none: `private_list` is a new way to travel, taken by all who read it.
- `slice/case-evidence` checkHomeDetails, CoversHere, DetailStands, HomeDetailsShown -> none: the look asks of a document that wasn't public where anybody can get it, or whether it lists private persons.
- `slice/case-facts` Travels, Material -> none: a case may state `private_list`, and an origin that says a private link isn't given.
- `slice/case-judging` DocumentCheck, RecordCheck -> none: `private_list_told` and `person_fact_unsaid` are new checks, and what a public document prints is no fault of `home_detail_told`.
- `slice/case-check-forms` CaseNotice, CHECKED, Wanted, CaseFault -> none: `public_by_word` and `person_facts` are new notices, `person_facts_said` a new want.
- `slice/case-checks` acknowledgeForCase -> none: it takes `personFacts` too.
- `slice/case-document` CaseDocument, CaseMalformed, FixedLabel, NamedPerson -> none: `personFacts` and `beside` are left out where nothing is said.
- `slice/case-drafts` DraftableByMachine, DraftPerson, DraftWords, DraftWordsAsked -> none: the part `person_facts` and `beside`; `ui/projects` writes no part.
- `slice/review-copies` CopyEvidence -> none: `personFacts` goes with `people`; `ui/home` shows neither.
- `slice/docket` HomeDetailsPrinted, PlacingBar -> none: `private_list` is a new answer and a new bar.
