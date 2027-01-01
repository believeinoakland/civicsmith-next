# The form a person reads of a place is borne out by the place, or worked out from it; a machine names a hidden field by the formats' own names alone; Standard lets a gone proposal's form go

Notice `n8qqnrppr`, step A: **it stays open** (below). And notice `nvm8dm6fc`, done here: a look keeps a passage's place in the same way. `nnyvf4vgz`, done here: the hidden field that a machine flags. `nm3f4yw4a`, done here: a form on Standard (last part).

A place in a document carries a form a person reads (`ref`, "page 3"), and it was kept as whoever sent the place wrote it. Any words could stand there, with nobody's name on them, and the rules on a machine's free words never counted them. Now `readExtent` of `found/passages` keeps the form only if the place's own fields bear it out, and else works it out from them.

## What changed
- **`found/passages`** (`src/ref.ts`): the forms that the readers, the pages and `slice/content` write, as exact closed lists for each kind; in an envelope's anchor too. What is worked out is itself borne out. The cell notation moved to `src/a1.ts`, unchanged.
- **Those that only judged a place and kept what was sent** now keep what was read: `substrate/ties`, `entities`, `time`, `calendar`; `slice/registers` (a standing's passage), `slice/action-dates` (a date's basis, by Port's yes: proposed, taken up and stated), `slice/citing` (a suggested account), `slice/plan-replies` (a proposed option), `intake/interpretation` (a proposal, a stated reading, what is taken up, a request's part), `intake/withholding` (a flag); and `slice/register-imports` (a standing that a member states for a plan, a beginning or a reading again), which the papers didn't name: found as the old cases were searched.
- **`redactDocument` keeps what it removes at its place as it was read** too. The redactor judged the places of a copy made here, but what was sent was kept and told; of a copy that a member brings nobody judged them, so one that is no place is refused there, as `arguments_malformed`. A flag is ended, and not brought up again, by its place (`canonicalExtent`) and not by the name it is told by.
- **`flagForRedaction` refuses an extent that is no place**, as `arguments_malformed`, a code it had. Before, any JSON was kept. The act refuses it and not the parser, since the shape told to a model is any JSON.
- `found/passages` moved from the development dependencies of `slice/plan-replies` to its dependencies, and is a new one of `intake/withholding` and `ui/subjects`; hence the lock file's links.

- **`slice/looks` and `slice/steps`** (`nvm8dm6fc`): a look took any JSON as a passage's place. Now `readExtent` reads it, in a subject and in a result; what it read is kept, is held again to the log's bound of one part, since the worked-out form may be longer than the one sent, and the rest is refused by the codes that a malformed look had (`look_malformed`, `result_unknown`; in steps `subject_refused`, `result_unknown`). A passage's key as a subject is made of `canonicalExtent`, so one place under two forms is one subject.
- `found/passages` is a new dependency of both, and moved up from the development dependencies in `slice/register-imports`.
- **A machine names a hidden field only by a name that the formats themselves give theirs** (`nnyvf4vgz`): a closed list in `intake/withholding` (`Author` and the rest of a PDF's, `creator` and the rest of an office file's, an OpenDocument file's, a picture's), which the op tells the assistant too. Before, any text up to 500,000 bytes was kept and told to all who see the document.
- **Pages know a place by its fields.** `ui/subjects` compares by `canonicalExtent` (one passage under a rule's words, which passage couldn't be checked, whether a passage is shown whole); `ui/matter` compares a part outside a body by its part and element (one expression). By the name, two Word headers, both "part", were taken for one.

## Rulings
1. **The form is kept where it is borne out, and else worked out.** Always working it out would be one spelling, but it would change names that members know and break the pages that compare a unit's form with a passage's. Refusing would turn an honest caller with another spelling away.
2. **No facts of the document are asked.** `slice/content` works its own out with them, and stays.
3. **A part's element is told by the form only if it is one of the readers' own words with its number** ("footnote 3", "slide 3 shape 2"), from a closed list; never "a word and a number".
4. **A range that begins in column A may be told by its rows, one that begins in row 1 by its columns, and one from A1 by its sheet,** as `intake/text` names them: the place doesn't say how far the sheet is used. So a form can say a little more than the range, but no free word.
5. **In interpretation both sides are read before they are compared.** Else an open proposal from before, sent back unchanged, would turn the document's words into the member's.
6. **An agenda link's place no longer gives its item's number** ("p. 4 · 5.A" is "p. 4"): `substrate/ties` would have written it anew, so interpretation doesn't add it. The link's rectangle stays.
7. **Rows kept before stay as they are.** Where a passage is found again by its whole JSON, one kept before under a form that isn't borne out is another than the same place sent now: the target of a theme's placement (`substrate/ties`), a reference (`substrate/entities`), a dated fact's id (`substrate/time`). That is so of odd names and of a reader's own that is lost ("word/header1.xml") alike. Nothing is installed at any team, so no such rows are mended or looked for. The same of a look at a passage: one kept before has its old key, which no new look at that place shares; and one that a step kept with a place that is none, and the log hadn't taken yet, would be refused there: it is tried again at longer and longer intervals, up to a day, and those after it are handed over meanwhile.
8. **A number is told only if a field of the place holds it.** A tracked change is named by its anchor's paragraph and run, a slide's notes and comment by the anchor's slide. Two numbers stand in no field, a comment's own in a text and the slide that a comment's part hangs on: four digits at most, so that neither is a telephone number. A cell is none past XFD1048576.
9. **A machine's hidden field is held to a closed list of names, and not to the document's reading.** `found/redaction` takes a property out by the name the file gives it, and the reading tells it by another: a PDF's `Author` is read as `creator`. Held to the reading, a machine could name a PDF's author only by a name that takes nothing out of the PDF's own list. A closed list holds no words, asks nothing of the document, and so tells nothing of it by its refusal (`arguments_malformed`). *Tradeoff:* a machine can't flag an office file's custom property, which no reading tells it of; and it may name a field that the file doesn't have, as before, which the redactor then refuses.
10. **A member's hidden field isn't held to that list,** since an office file may have properties of its own names. *Tradeoff:* by a request made by hand a member can write other words there; they stand under that member's name, and no page offers the field.
11. **`forgetFlagWords` stays as it is:** a field's name holds none of the machine's words, so there is nothing of it to remove.
12. **One definition of one place, `canonicalExtent`, which `found/passages` had.** `ui/matter` has the narrower comparison written out, since the shared one would need a new dependency of that package.

## Names lost
A sheet's cell notes keep the cell alone ("C4"); a sheet's headers, text boxes and pictures, an ODS page style's, a Word header or footer a deck's master, and a deck's slide without a number become "part". Of the envelope: which paragraph of a note or a header a tracked change stands in; the slide of a note or a comment that hangs on several slides; a Word comment whose number is over 9,999, and which of two comments of one number it is. `part <name>`, which `slice/content` writes where it knows the part, becomes "part" once another package keeps that place. Pages, pictures, plain texts, web pages, cells, tables, paragraphs and slides lose nothing.

## What this doesn't close, on the notice
- `element`, `name` and `part` are still kept as sent, and told in the JSON and on the case's page.
- Numbers: one under 10,000 in the two forms of ruling 8; and any that is in a field but held to no document, as an element ("¶4155551234"), or the page or paragraph of a flag, of which withholding asks no bounds, or of a source never captured. "Elm12" after a "!" is a cell.
- `slice/case-evidence` keeps the places marked in a case's document as sent, by a member's hand-made request alone: raised as `nq8hwq8z2`.
- `sheet`, and so the form, in a source cited and never captured, or in a workbook without a list: any words before `!A1` are admitted. To refuse a place there goes against `g89895`, and is Arch's to say.
- Rows kept already.
- A PDF's `creator`, named so, is taken for its second record's alone, and `Author` stays in the copy: `found/redaction`'s own, from before, raised as a flaw on `Place`.

## For Arch
- `ca9j12`: that the form a person reads is borne out by the place's own fields, or worked out from them.
- Step B's five reasons (`paper-read.md`, section 3) go on the notice.

## Old cases changed
- `slice/looks` (leads, record, reads, sight) and `slice/steps` (finds): `{ page: 1 }`, `{ kind: "page", from }`, `{ part }` and `null` were no places, and are true ones now. The case of steps on how deep an extent may nest is of places that are none, since nothing nests deeper that is one; `LOOK_DEPTH_MAX` stays for what is sent.
- The helper `onPage` of time, calendar, money, people, money-sums, organisations and export wrote "page 3" for the fourth page: its index is now one less. `money/figures.cases.ts` follows (`place.page === 1`). `contracts`: "page 1, top" is "page 1, region".
- `found/passages/grammar.test.ts`: three made-up forms that no reader writes.
- `interpretation`: "a picture" is "image on page 1"; the agenda's places without the item's number.
- `withholding`'s stand-in place `{part: "whole"}`, which a flag's case sends, is a place.
- `ui/subjects`: two made-up units had no page; they are true places now, and the passage shown in part is a region of the page.

## ui/subjects: on Standard, the form of a proposal that somebody else decided on gives way to "Enter a rule" (nm3f4yw4a)

**What changes.** While the form that takes a proposal up stands open, the page asks after that proposal by itself (`read_norm_proposal`). Once the answer says that it was taken up, or that it is as unknown to the member, the page is drawn with the form forgotten, and what was chosen in it, so "Enter a rule" stands there at once.

### Rulings on this page (technical, under Bob's delegation; none of it his words)

1. **What decides is the program's answer about that one proposal, never its absence from a page of them.** Lists are read by the page (50 open, 10 set aside), by project, and may be waiting or fail; none of that says what became of a proposal. The form is forgotten only where `taken` is told, or the refusal is `proposal_unknown`. While that answer is waited for, can't be reached or is another refusal, the form stays. *Tradeoff:* one read more while a form stands open.
2. **A proposal set aside meanwhile keeps its form,** since it can still be taken up. Where it falls on another page of those set aside, it is added to the page shown, once, with its form. Without this the form would be out of sight and "Enter a rule" still not drawn.
3. **Drawing still remembers nothing.** The shell gives a page no call as its readings arrive, so the view is drawn as if the form were forgotten, and that is remembered with whatever the member does next. No contract changes.
4. **Not told apart:** where a member may not see what a proposal was taken up as, the program answers it as open (`ProposalAdopted`, substrate/norm-binding). It stays listed as open and keeps its form, as before; the form's own button closes it.
5. **What is known to be gone is offered no more by a list read before.** The page's lists are asked again only after an act of the member, or once the page is unlocked. So a member may press "Adopt" on a proposal that somebody else took up since; the form would then be forgotten as soon as it opened, while its row stayed with an act that leads nowhere. The row is left out of a list read before; one that already tells who took it up stays. *Tradeoff:* the row goes without a line that says why.

**Sister pages.** The fault stands on no other page of the package: Calculation also remembers the proposal being changed, but what it draws beside turns on `form` and not on that; Power remembers the one being changed (`changing`), and nothing drawn beside turns on it; Money trail remembers no proposal.

**Canon.** No text needs changing.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5eoMw4fbEMeUfsYXoMG
