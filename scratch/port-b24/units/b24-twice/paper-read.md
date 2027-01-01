# Blind reading of unit 4's paper, 1 January 2027, against 2263066a16. What stands here governs over paper.md
**READY TO BUILD.** Building waits for nothing. One thing waits before it LANDS: joining and parting (Builder 1's commits 2 and 3) go in only once the flaw of section 1 is mended in substrate/obligations. Everything else lands as it comes.

## 1. What weighs most: a duty that was met reads "Overdue" once its event is joined into another
- A time of a duty goes by a key made of the duty and the EVENT'S id (`occurrenceKeyOf`, substrate/obligations src/occurrences.ts:799). Members' matches are read by that key alone (`matchRows`, :576-579, asked at :589 and :801; overdue-now.ts:152-156).
- Event B set a duty running, and a member matched it as met. B is joined into A: `eventOf(B)` answers A, so the time has A's key, and the match under B's key counts for nothing. The office then reads as overdue, in "Noticed" too. No day moved and nobody was gained, so no cascade tells of it.
- The time named by B's key is then `occurrence_unknown` (src/named.ts `triggerNamed`), so a question or a case that cites it cites nothing.
- It happens to whoever sees only B as well: their match is gone, by an act they may not be told of. That is the one thing that vanishes without a word.
- br-undo's design missed it: its line on "a duty met by a match" is of the event matched, not of the one that set the duty off. Nobody meets it today, since no screen joins.
- A warning in the form is no cure: what is said of a government would be untrue all the same. Parting puts it right, since the old key is found again.
- The flaw's text stands in notice-joined-duties.md, NOT raised yet: the coordinator raises it (`canon notice substrate/obligations`) and says who mends it. It is no work of these two builders, and wants a short paper: who may see what was matched to B's time is a matter of sight.

## 2. What I asked before I opened the paper, and how it stands
| Asked | Answer |
|---|---|
| Who sees only one of two joined: does their event vanish? | No. Under either id they read it by their own papers: kind, day, status, place, who took part. Only its id is another. Of the duties see section 1 |
| Is "told nothing of it" right? | Yes (8vc2p7). Any sentence, a changed number too, would tell that another event stands there which they may not see. `same-help` is read by everybody and betrays nothing. But the page mustn't stand without a name for them: section 3, 1 |
| And whoever sees both, whose event was joined by somebody else? | They read who, when and why on the page. The canon asks for no message beyond the flag on what rests on it. Agreed |
| Cites of a question or a case | They name B's id and read A. Nothing is rewritten; a published case stays. Flagged where the day moved or somebody was gained. To be said before the act: `same-says` below |
| A link between the two | It is withdrawn by the joining and comes back by the parting. To be said |
| A proceeding, money, a hold | Money and proceedings name ids, and read on. No hold names an event |
| Does parting put everything back? | What was B's, yes. Not what was added since and isn't ticked, nor what cited the event meanwhile. To be said: `apart-says` below |
| Can a wrong pair be found again? | Yes, on the page of the one kept and under the old address. The row has to tell what came with it: section 3, 5 |
| "They took no part" | The reason is asked, and is shown with the name to whoever sees the source. That wasn't said before the act: section 3, 2 |
| A case entered twice | Its duties go on counting, and so do its registers. That wasn't said: section 4 |

## 3. Events: what changes in paper section 2 (else it stands)
1. **The heading.** Not by `own`: `aboutWhat` (timeline.ts) looks up `atTimes(readings["about-" + id])` for each id of the address, and where that is read takes its first item and its names (`{ event: items[0], names }`); else as now. It then holds too where several things stand in the address and one of them was joined.
2. **"They took no part" gets a form of its own.** The button beside "Say who it was instead" only opens it (`FormName` "no-part", the part in `memory.participant`, `opens: [OPS.withdrawParticipant]`). In it: `who-none-says`, then the act. A button that asks for the reason alone never shows who will read it. Open and closed as `instead` is.
3. **The fold "What was put right"** says of each participant by which source they had stood there (`restsOn` of the attestation `was.attestation`, looked for among `own`'s): with two sources two rows would read alike. `who-twice` goes by another row with the same `entity` and `role` among `event.participants`.
4. **Joining.** `Memory` gains `turnedSame: Turned`, empty at the start; `recorded()` empties it, and so does choosing somebody else in `chooseWhom`. The field's name has `made`, the one chosen and the page in it, so that an event out of sight is never sent. The page's own event is left out by `own.given.id`, never by the address's id, which may be an old one. Where nobody is chosen yet, `missing` is `same-needed` too: "Choose who took part first." would be the wrong thing to ask for.
5. **The row of one joined in** names, beneath its sources, those who took part by them: `own.given.participants` whose `attestation` is among the row's `attestations`, by `entityNamed`. Nothing more is asked for that.
6. After parting, the address may be that of the one parted, and the page then shows that one; or the member sees nothing of it any more, and the page says so as it does today. `then` only forgets the form and sets `unmarked`; it doesn't read `kept` or `parted`, either of which may be `null`.
7. Agreed: the page's own event is the one kept; no second way from a person's timeline; no `splitEvent`; nothing of a hidden side is ever said, no count either.

## 4. Cases: what changes in paper section 3 (else it stands)
1. `stands-instead` reads "Withdrawn in favor of:", not "The one that stays:". That one may be withdrawn itself later, and the page would say something untrue.
2. `twice-says` tells of the duties and the registers (below).
3. Of `right`: refused or unreached, `put-right-unread`; waiting, "screen.shell.loading"; not there at all, nothing. It is drawn within what is drawn of a case that was read, so that one with no court yet says nothing of it.
4. `whomIn` takes one argument more, `but` (`null` as it is now), and `kindsOf("stands")` is `["proceeding"]`.
5. The list's text on a withdrawn case: **agreed**, as the paper has it. "No court and number are listed for it. Either none are entered yet, or it was withdrawn as entered twice. Open it to see." is true of both, and a read for each row isn't worth its cost.

## 5. Money: what changes in paper section 4 (else it stands)
The three acts exist and do what `ctghwy` promises, but two of the paper's links give nothing along: a page of questions doesn't know the figure. So:
1. First of the links for both, `to-document`: `/app/document/<document>/<project>`, without the project where there is none. There the passage is cited in a question, and that page leads back to the project. Then `in-question`, as the paper has it.
2. **"Request records" stands always,** without a project too: the page takes a project or nothing (ui/action request.ts:60; start-action.ts:48 leads there so).
3. The project is read from `atTimes(view.readings.set)`, `.given.focus`: no argument more.
4. `/app/add/<project>`: agreed. That page takes no document, and needs none: the other copy has an address or a file of its own.
5. **The canon keeps all three acts.** Asked of Arch only: that `ctghwy` says that the check and the hunch are done in a question, to which the figure's document leads. Nothing is given up.

## 6. Words: these take the place of the paper's, or are added (the others stand)
Whatever says who can read something has `protected: true` (the rule on top of subject-screens.ts): `who-none-says`, `same-says`, `same-help`, `apart-says`, `twice-says`.
- `screen.timeline.who-none-says`: "They no longer count as having taken part. Their name and your reason stay under \"What was put right\", for whoever can see this source. What rests on it is marked to be looked at."
- `screen.timeline.same-says`: "The two become one, on this page. Where they differ, the kind, the day, the place and what became of it go by this page first. Whatever cites the other one, or is counted from it, goes by this one from then on. Any link between them is taken away. What each rested on is kept, and the two can be parted again here. Whoever can see something of both can read who joined them and why."
- `screen.timeline.apart-says`: "Each has again what was its own when they were joined, any link between them too. What cited this event meanwhile goes on citing this one. What rests on either is marked to be looked at. Whoever can see something of both can read your reason."
- `screen.timeline.right-by-source`: "By this source:"
- `screen.proceeding.twice-says`: "Choose the one that stays. This one is kept with its parties, orders and decisions, and none of them moves to the other. What an order in it requires goes on being counted until you withdraw that duty itself, and a register followed for it goes on being read. It is left out where a court's cases are listed, and says at its top which one stays. Any member can read your reason there. Correct this one to have it stand again."
- `screen.proceeding.stands-instead`: "Withdrawn in favor of:"
- `screen.money.to-document`: "Open its document, to cite the passage"
- `screen.money.in-question-says`: "Or cite its passage in a question, from the document's page. In that question an owner of the project can ask for a check by a member who knows budgets, and you can keep your reading as a hunch."

## 7. Who builds what
- **Commit 0, by Builder 1, pushed before Builder 2 branches off:** src/words/twice-screens.ts with the words of "took no part", of the fold, of the case and of the figure, taken in by screens.ts; `no-court`; the five ops with their types in ops.ts. The words of joining and parting (`same*`, `joined-*`, `apart*`, `parted-by`) go into commits 2 and 3, so that these can be left out whole.
- **Builder 1, claude/sm-b24-twice:** timeline.ts, timeline-page.ts, timeline-own.ts, timeline-forms.ts, twice-screens.ts, test/event-twice.test.ts. Commit 1: the heading, "took no part", the fold of participants. Commit 2: joining. Commit 3: parting, the row of those joined in, `parted` in the fold. 2 and 3 on a branch of their own from commit 1 (claude/sm-b24-twice-join), so that 1 lands without them.
- **Builder 2, claude/sm-b24-twice-case, from commit 0:** proceeding.ts, proceeding-page.ts, proceeding-forms.ts, money-figures.ts, test/case-twice.test.ts, test/figure-next.test.ts. Nothing else, and no words: one that is missing is asked of Builder 1.
- The paper's cases, and these: the heading by an old id; the form of "took no part" says who reads the reason before the act is there; the row's names; a reading of `right` that waits; the figure's links with and without a project.
- To nobody are 2 and 3 "done" in pr.md while section 1 stands open; njtpakgw0 stays open until they land.

## 8. Cut, and the paper's own decisions
Cut: nothing is more than was asked. "Request records" is a promise of the same entry, one link. Agreed: reads asked on the page of one event alone; no notice to anybody; no form of its own for a check or a hunch. Overruled: no form for "took no part"; the heading by `own`; "The one that stays:"; the records link only with a project; all words in commit 0.
