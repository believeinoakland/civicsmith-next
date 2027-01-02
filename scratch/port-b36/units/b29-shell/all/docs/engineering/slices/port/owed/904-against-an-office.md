# Item 904: a finding against an office

For the builder: unit B of Port #23, notice `nnp66pceb`. What is built: item [904](../../../../harvest/rulings/904.md), its three readings with it; in the canon `ghfdbc`, `nh6ewp`, `s8y2p6`, `bas156`, `ta9082`. It lands after unit A, which changes `slice/case-checks` too. The names below are proposals; what each piece must hold is not.

## The four packages

- **`slice/basis`: the form,** beside `Falsifier`, with a reader like `readFalsifier`. No; or yes, with the office by its id, the legs that say what it had to do (none where no rule or duty is cited), the legs that say what it did (at least one), the cause and the effect in the member's words, each with the legs that show it, and the action recommended. A cause or an effect may be left out. The type stands here because the contract of `slice/project-stances` has little room left under 100 KB.
- **`slice/project-stances`: asks, and keeps the answer.**
  - A read, for a version about to be concluded on: whether to ask, the offices found, and rule and act side by side with what bears on whether the rule applied. It names only what the caller may see, and says when something couldn't be told. A leg on a `standard` or an `occurrence` always asks; one on `content` asks where the record holds an act of an office from that passage. This package depends on no dimension, so the reader is a slot that `app/plane` fills; unfilled, it says that it can't tell.
  - `conclude` takes the answer, `null` only where nothing was to be asked, and else refuses. A member may give one unasked, and may name an office that wasn't found. Each leg named must be of that version. Concluding again asks again.
  - `ConclusionEntry` keeps it with who and when. `expungeStanceWords` reaches its words, which then read as gone and never as "no".
- **`slice/case-facts`: `AgainstOffice.criteria`** may say that no rule or duty is cited. **Must act:** `slice/case-document` (its shape, `officeForm`), `slice/case-judging` (`office_finding_unsupported`), `ui/published`, and `tool/case-checker` with its specification.
- **`slice/case-checks`: states it.** `findingStated` in `src/chain.ts` writes `null` only for a "no", or where nothing was to be asked. Criteria and condition are filled from what the named legs say; the office is named as the registry has it. A cause that no leg shows is published as "cause not established", and the owner is told. An answer that was due and is missing, or whose words are gone, holds the case back, and the owner is told which finding. The answer is among what a held case is checked again for. `subjectsOf` of `slice/docket` then gives the office its standing, unchanged.

**Beside the four:** `concludeQuestion` of `slice/citing` takes and keeps the same answer, since a case falls back on a question's own conclusion (`falsifierOf`, same file). The words for the new refusals go to `edge/words`.

## The screen where a project concludes

It isn't built yet, so nothing there has to change; it is built with this in it. After the claim and what would overturn it: the rule on one side and the act on the other, each in its source's words with its citation; under them what bears on whether the rule applied, such as "$240,000" and "more than $250,000"; then "Is this a finding against an office?", with neither answer chosen. Yes opens the offices found, none chosen, and a field for another; then "Cause", with "not established" as an answer, "Effect" and "Action recommended", which asks for an act and never a policy. Civicsmith never says which answer is right: whether two contracts of $240,000 are one that was split is the member's to say.
