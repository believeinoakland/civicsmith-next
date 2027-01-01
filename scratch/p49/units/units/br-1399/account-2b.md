# Item 1399, half b, builder 3 (claude/br-1399-b, from 862f499edd; origin/main not taken in)
Commits nobody else has read: 3aaf0d63 (filing-facts), 22a4fb6d (counsel-packets), dc11fd38 (filings).

## 1. 87b9f8d2f2 read line by line
Right but for one thing, weight 3, mended in dc11fd38 (`quotedEarlier`, src/quoted.ts): a version written before a document's file gave way was passed over, with a comment that said it is "emptied as such". It wasn't: the quotation stayed there for good, also once the document was removed whole. Now it is set apart there too, naming the document by its passage alone (`from: "member"`, `passages: of`), since a fill that names it as its source would read as gone at once. No case of its own: it needs a letter of the team's whose file was exchanged.
Weighed and left: a short quotation ("no") is set apart wherever it stands between marks; a search finds nothing between quotation marks.

## 2. Who learns what
| State (letter approved, not sent) | The member who approved it, or any reader | Owner who sees what moved | Owner who doesn't |
|---|---|---|---|
| A statement fell, and the reader may see why | file `statement_moved`; `basisMoved`; the approver's To-do `approved_basis_moved` | the same; if not an approver, To-do `approved_rests_moved` | as next row |
| A statement fell by what the reader may not see (hidden paper, another project's statement, a held case to one who takes no part) | file `withheld` and the page's `withheld`; statement without how it stands; `basisMoved` false, `movedBy` null; the To-do stays `approved_unsent`; a new approval is refused `statement_not_current`, reason `withheld` (as before) | `approved_rests_moved` | nothing |
| Something else beneath moved, hidden from the reader | nothing; the file stays on offer | `approved_rests_moved` | nothing |
| The act's event was withdrawn for the reader | `statement_moved` where a statement is placed; `basisMoved`, `movedBy: event_withdrawn` | the same | the same, where withdrawn for them |
Places, by the types: `Approval.gone`, `.file`, `.text`; `OutgoingShown.basisMoved`, `.movedBy`, `.withheld`; `StatementPlaced`; `UnsentCode`, `OwnersToldCode`; `beforeApproving.refusedFor`.
| A cite moved | Who reads it |
|---|---|
| `OutgoingShown.sentences[].cites[]`, of the version that moved it | every reader of that version (a published finding is everybody's) |
| `checkOwnWords` and what slice/project-journal keeps of it | the writer alone |
| `PacketShown.holds.challenged[].findings[]` | whoever reads the packet; it stands in the packet's file too |

## 3. What was built
- **(1)** `fileShown` (filings src/outgoing.ts). `ofHeldCase` of `notCurrent` is gone: it was only needed for the exception.
- **(2) The field is `movedFrom?: number`**, the edition that the member gave, there only where it was moved: on `TextCite`'s finding (filing-facts contract) and on a packet's challenged finding. Kept: column `moved_from` of `cite`, and in the packet's pin. A next version that gives the cite back at the newer edition has none. One finding given at two editions stands once, as the moved one. Proposed words, with `finding.at.edition` as {now}: **"You cited edition {was}. Edition {now} says the same and is the newest, so this cites edition {now}."** To another reader than the writer: "This was cited at edition {was}. Edition {now} says the same and is the newest." Points that begin a letter (`AccountPoint`) don't say it: no member gave those.
- **(3)** `SentenceAsked.shown?` and `SentenceChecked.lacks` in filing-facts; `notAsked` in filings src/stays.ts. What counts as shown for a sentence: each value in it whose source is the record, the profile or the team (not `member`, not `changed`); and the last line where it is nothing but a name ("Regards" on the line before without a comma is read by the check as part of the name, and is then asked about). It changes only who is asked. A cited sentence's fault still says that the filled-in day is in nothing it cites; one that cites nothing says so without naming a word. **For the screens:** "as you approve, you change the sentence or say why it stays" must go by `stays` of `beforeApproving`, not by every fault.

## 4. A fresh reader should look at
`notAsked` (places, equal sentences, the pattern of a name); `quotedEarlier` with a file that gave way; that `withheld` on a file is told by nothing else; `once` in sentences.ts.

## 5. Small counts: NOT BUILT, the two parts can't be cut so
Neither half can begin in filing-facts or case-checks. Both rest on one thing in substrate/like-cases, which neither worker has: `ToldBy` must tell the columns read of DECLARED tables (`declared`; `tableOf` in src/what-it-tells.ts drops them today). Reading the recipe again in filing-facts would be a second judge of the same thing.
- **slice/case-checks calls nothing of slice/filing-facts.** It calls `whatItTells(...).declared` of substrate/like-cases and `personHeading` of found/jurisdictions; filing-facts would call the same two, and `wasPublic` of slice/renditions, for which its start needs a new handle (app/plane and the worlds of its callers).
- Arch's word leaves one thing open, and the size hangs on it. It stops a letter by "a count UNDER TEN", with "a wider group" as a way on, so numbers are judged; the drawing judges none. For a case `6mfsp9` allows no figure at all from such a list, so there a wider group is no way on.
- Recommended order: like-cases first, by one hand (some 35 lines), then case-checks and filing-facts with filings beside each other. In a letter: a new code in `ApproveRefused`, for a sentence that cites such a calculation.

## 6. Questions for Arch, each gone on by the recommendation
1. Small counts in a letter: is the number judged? Recommended: yes, plainly: stopped where the result, a group's row or what is left of a whole told beside it is one to nine; ten and more may stand. That lets "40 of 120" stand and makes "a wider group" a real way on. It costs more than the 40 lines drawn for filing-facts. Nothing of it is built.
2. A NAME or a quotation within what the record filled in (a passage of a document in `act`): Arch wrote "figures and days". Built: not asked about either, since Civicsmith put it there. Recommended: leave it so.
3. The last line that is a name: the app can't tell that it is the writer's own. Built: any name that is the whole last line. Recommended: leave it so.
4. `movedFrom` in a packet's file to counsel: built so, since the edition numbers are public. Recommended: leave it so.

## 7. Older cases, by reading
Turned: `stating` (bo's file reads `withheld` again). `cited.ts`: `publish` takes a case, for its next edition. Searched and not turned: whole answers of `beforeApproving` (told-otherwise, stays), files that read withheld (texts, readers, imported, expunging), `withdrawn-alike`, `owners-told`, `given`, packets' challenged findings. `SentenceChecked` is compared whole nowhere.

## 8. Checks
Types clean: filing-facts, filings, counsel-packets, plans, project-journal, edge/words, app/plane, ui/projects, ui/find, ui/document, ui/question. ui/action has the five errors known (text-approve, text-parts twice, text-prepare twice), and no new one. biome run on the changed files. Contract bytes: filings 90,887; filing-facts 56,113; counsel-packets 48,000.
Runs: two, each once by `pnpm -w once` and green the first time: filings `moved-and-spared` (3 cases), counsel-packets `finding-moved` (1). Avoidable: none. Kept output: run-2b-filings.txt, run-2b-counsel.txt.
Suites due (once, by the lander): as in left-2.md: case-judging, filing-facts, filings, counsel-packets, plans, project-journal, edge/words, app/plane, and the packages above that use filings.
