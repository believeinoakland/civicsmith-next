What a case and Matter say of an outcome, by the first walk of the case (item 1392, branch b).

- **Why a paper isn't counted** (the signed text and the public page): one of four sentences by its real cause, in place of "Nothing that answers the question was read there" for all. Never who gave a paper, nor that nobody said so.
- **How a passage was read** stands in the signed text in words, and no longer as a program's note.
- **A record not shown:** the public page says, as the signed text does, that it disagrees about the act's day or the rule.
- **Why a case gives no words of a rule:** its owners are told which of the rule's own documents can't go, and why, before anything is said of words that may not be published.
- **Two certificates:** one of fewer days no longer undoes one that shows every day asked for. One that speaks against it, holds a word that isn't known, or was read by a machine alone still holds the answer open.
- **A certificate of fewer days:** Matter names the days it doesn't cover, and what to ask the office to write.
- **A case prepared again:** an outcome that rests on one of its findings goes on by the new check, and to the edition when that is published. One whose finding was left out, or whose case was withdrawn, still falls. "Others, which I choose" now lists the findings.
- **A rule whose finding isn't published yet:** the case's page says when it can go in, and no longer only that nothing is missing.
- **"It isn't said how a document reached the team"** leads an owner to the document's page.
- **A prepared text under a litigation hold** goes the way that what it quotes went: into a locked copy with a document that was locked, destroyed with one that was destroyed, and else kept until the hold is released. Before, removing one paper in confidence destroyed it. A locked text goes for good once anything it quotes is destroyed, or proves unlawful to hold after it was locked itself.

Must act
- slice/case-checks `whatWent` (new): slice/case-preparation, done here.
- slice/case-preparation, the rule "the text": nobody more; slice/litigation-holds' sentence at the release is true as it stands.
- found/rule-questions `QuestionRead` (`gave[].lacks`, and the rule "silence"): nobody more; slice/norm-answers passes it on as it is, slice/case-document and ui/matter are done here.
- slice/case-facts `NamedSource` (`gave_it`): slice/case-checks, which will give it (branch a).
- slice/case-preparation `heldNow` (new): nobody more.
- slice/determinations `HeldCases.now`: app/plane, which gives it from `heldNow`.
- slice/determinations `findingStands`: nobody; the finding it answers may be of a later prepared case than the one pinned.

**By the second walk (task g)**
- **What the office undid is told beside its act** (`nx139b0s0`): in the finding against it, among the acts, in the signed text and in a review copy: that the office undid the act, by which document and of which day, with the way to it. "Not stated" stands only where the case states nothing.
- **The public docket** never says that nothing was added while newer editions stand: it links each until an owner lists it. So does the case's page.
- **An outcome on a published finding** stands as long as one edition with that finding does, and falls once each is withdrawn. Matter then says that the case was withdrawn, and not that the evidence shows otherwise.
- **The complete edition of a withdrawn case:** beside its link stands that it was withdrawn, when, and where the docket is. It can't stand in the file, whose fingerprint the case file's manifest holds.
- **Project, its dashboard, Case, Publish and the review copy** say that a case or an edition was withdrawn.

Must act (task g)
- slice/case-words `cameOf` (new) and three fixed words: slice/case-document, ui/published, done here.
- slice/determinations, the rule "a finding pinned" (published, withdrawn): nobody more; `findingStands` answers as before.
- slice/case-drafts `DraftListed.withdrawn`: ui/case, done here.
- slice/projects `CaseReadiness.withdrawn`: ui/projects, done here.
