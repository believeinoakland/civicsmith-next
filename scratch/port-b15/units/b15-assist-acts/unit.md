# 5e and nn913fa1k: asking the assistant for what a document says

Port B #15, 30 December 2026. Read in the code of claude/sm-b15-assist-acts (efc168c43) and the canon; nothing was run, nothing is built.

**Read blind, 30 December 2026 (`read.md`). 5e is built from `unit-5e.md`, which stands in place of part A here. Of part B only the third kind (rules) is to be built next, without a shared `judgeAsked`; where part B below differs from `read.md`, `read.md` holds.**

**Before that reading it said: stopped for a blind reading.** 5e by itself follows the pattern. The nine kinds don't, for three reasons:

1. **Most have no page that shows what was proposed.** Only two have one: rules (Standard, `norm_proposals`) and a figure's place in a trail (Money trail, `readSet.proposed`). `openMoneyProposals`, `openTimeProposals`, `openObligationsProposals` and `openOrganisationsProposals`, and the accepting acts of the last three, are in no file of `ui/`. With an act that asks alone, a member would pay for work that nobody can see or decide on. The notice says "buttons after" and doesn't name this.
2. **"Of what the member names" isn't enough for facts.** `25zm7h` allows a request for a basis, or an act "scoped to a body and a period", and never a sweep. `askForAnalysis` has no such scope, so it isn't the whole pattern.
3. **Two contracts are full:** money 99,870 and time 99,974 bytes of 100,000. An act takes some 1,300.

Also, one of the nine shouldn't be built (below).

## What holds, checked

| Point | So today |
|---|---|
| `nn913fa1k` is still true | Yes. `UNASKED` in app/plane/src/asked.ts; `parts: []` in tools.ts; no `askForWork` in the five packages |
| `fxg4qc`, `72p2gr`: a run starts at a member's act | Kept: every act below makes a request in the member's queue. The assistant begins when they press there. Nothing asks by itself |
| `4p2ssf`, `581nzs`, and Bob's rule of 27 December | Kept: nothing below proposes an outcome for a rule, or that one was broken or followed. What is proposed is what a document says, with its passage. A reason why something is proposed is labeled as the machine's; the reason an act asks for is the member's own, never filled in |
| Members ask, not the assistant | Kept: each act is admitted to a member's own session alone |
| No AI model is asked for the building | Kept (1135) |

## Part A. 5e as drawn, and what it left open

The drawing stands (unit-5.md, 5e): `askForOfficeActs`, its row, the tray on Power. Its open points, settled here:

| Open | Settled | Why |
|---|---|---|
| A run could propose for an act or a document that nobody named: the receiver can't know what was asked | `ofAsk` in `PROPOSALS`: an act not among those asked, or a passage in another document, is replaced by `null`, and the receiver refuses it as malformed | `ofAsk` stands for this and is given the request (assistant/src/composed.ts:282). Its comment in `slice/run-kinds` says "one thing alone": reworded |
| A document or act removed or limited between asking and starting | `handOverJudge` answers `true` for such a kind today, so an AI would be paid for nothing. It asks `officeActsWorkStands` (as `analysisWorkStands`) | Same rule as at the asking, in one function |
| "Kept inside the team" where only part of a document is | Refused for the whole document. `KeptReader` answers `null` for a document of which nothing is kept | Whether the part that matters is kept can't be told. *Cost:* the member reads such a document themselves |
| A file held for its safety check after the asking | `over: file_waits`, as `READING_WORK` has it | The sentence stands |
| Who may see the request | Members who joined the project; else it is in the asker's queue alone, and is told on the page to whoever may see all it names | `72p2gr`; the row names every act, its power or duty, and the document |
| A duty's page | Its tray waits for the reason given on a duty's page (5d). Power first | The contract takes both already |

Contract added to `substrate/office-acts` (42,509 bytes): the act `ask_for_office_acts`, `officeActsWorkStands`, types `OfficeActsAsked`, `TooMany` (over 20, or one twice; `ActsOver` is the read's, whose words say 200), `KeptFromAssistant`, `ProjectUnknown`, `OutOfReach`, `DocumentUnknown`, `RouteAbsent`. `OFFICE_ACTS_WORK_KIND` takes `OfficeActsAsked` in place of `JsonValue`.

## Part B. The nine kinds

| Kind | Worth asking for? | From which page | What the member gives | Where it is decided today |
|---|---|---|---|---|
| 1. `money_fact_proposal` | Yes (`j63jg6`) | Money trail, of a body: "Look for its money in a document" | documents, days | **nowhere** |
| 2. `money_inclusion_proposal` | Yes (`g27nkw`, `ctghwy`) | Money trail, of a trail: "Look for figures that may belong" | figures held already, 1 to 200, from what the page lists for a body | there |
| 3. `norms_proposal` | Yes (`b3280c`) | Standard, the list: "Ask for the rules in a document" | documents | there, by project |
| 4. `time_proposal` | Yes, dated facts and events alone (`e9kx2j`, `6kg9g3`) | Timeline: "Look for dates in documents" | documents, days | **nowhere** |
| 5. duty, 6. power | Yes (`9bkqg6`, `843ch5`) | Person, of an office or a body, beside "Enter a power" and "Enter an obligation" | documents | **nowhere** |
| 7. person | Yes (`m3dd1t`) | Person, with 8 | with 8 | **nowhere** |
| 8. line | Yes (`m3dd1t`) | Person: "Ask who holds which post" | documents | **nowhere** |
| 9. possible identity match | **No. Not to be built** | | | |

**Why not the ninth.** `m3dd1t` has the assistant propose "people, roles and lines", no matches. It would see nothing new: `samePersonCandidates` finds the matches from the same held records, field by field, with no AI. Its proposal carries field names alone, and accepting it makes nothing (`acceptOrganisationsProposal`); the member then claims it on the page Same person anyway. And a wrong one does the worst harm the dimension can do. So it stays in `UNASKED`, with that reason in the comment. The notice closes with it told.

**Left out of time's five forms:** a participant and a relation, each one field by hand once the event is there; and a deadline, whose acceptance makes nothing (time/src/proposals.ts, `perform`), while How this date was worked out does it.

### The act, alike in all five packages

`askForMoney`, `askForNorms`, `askForTime`, `askForObligations`, `askForOrganisations`:

```ts
askForX: Op<
  { readonly project: Id<string> | null; readonly ask: XAsked },
  { readonly request: WorkRequestId },
  ArgumentsMalformed | NotAMember | AskedRefused | RouteAbsent | ForeignCode, "authored">   // reversible

// substrate/entities, once for all six packages:
type DocumentsAsked = { documents: readonly DocumentId[] /* 1 to 20 */; about: EntityId };
type AskedRefused = "project_unknown" | "document_unknown" | "document_not_in_use"
                  | "entity_unknown" | "too_many" | "out_of_reach";
judgeAsked(entities, ctx, project, { documents, about: EntityId | null }): Outcome<true, AskedRefused>

MoneyAsked = { figures: DocumentsAsked & { from: day; until: day } }
           | { inclusions: { set: MoneySetId; facts: readonly MoneyFactId[] /* 1 to 200 */ } }   // set_unknown, fact_unknown
TimeAsked = DocumentsAsked & { from: day; until: day }                                           // date_malformed
NormsAsked = { documents }                                                                       // no body: the issuer is read
ObligationsAsked = DocumentsAsked & { seeks: "duties" | "powers" }                               // the body owes or holds
OrganisationsAsked = DocumentsAsked                                                              // persons and lines
```

- **By whom:** a member in their own session, who sees all that is named. **In whose sight:** theirs, then that of a run over the project, or over the team's record alone; `out_of_reach` where only the member sees it.
- **What it costs a member:** choosing the project, the documents and, for money and dates, the days; the body is the page's own. No reason is asked. Then one press in the queue, and "yes" to what the run would take. Without AI the request stands in the queue as their own work, and the form by hand stands beside the button.
- **Kept from AI, or words kept inside the team:** not refused at the asking, since a member may do the work. Refused at the handing over, before anything is spent (`handOverJudge`), which asks `judgeAsked` again and `keptFrom` for each document.
- **What a run can propose:** only from the documents named, only for the body named (its obligor, a line's one end, an event's `concerns`), and only of the kind sought: by `ofAsk`, as in part A. Days are told to it and not enforced, since a document's date may be of either sort.
- **Kinds and names stay as they are;** each `WorkKind` gets its asked type. Money and time are first shortened by some 1,500 bytes each, with no item changed.

*Alternative, set aside:* one new package that asks for all nine. `askForWork` takes only a package's own kinds, and a kind names its own package's receiver.

### Pages (all in `ui/subjects`)

Each asks by a form beside the act by hand, shows `askedHere`, and has a tray. The trays of money, time and people stand once, on the page's bare address, as proposals in analysis do (`ui/subjects` rule 36); every page that asks leads there. A power or duty stands on the page of the body it names. Each proposal can be taken up as it is, changed in the form that enters it by hand, or set aside (`b386fv`). It shows the document's words and the passage, and the machine's mark.

Two traps for the builder:
- An event is taken up only where its document has a dated fact (`part_unknown`). So the tray lists a document's dates before its events, and says that the date comes first.
- A line needs both ends held. So a proposed person is taken up before the line, and the line is asked for again; the tray says so. A person comes with no body, so it is told by its request.

### `app/plane`, `ui/feed`, `edge/words`

Seven of the nine kinds go from `UNASKED` to rows; the row names each document, the body, the trail and its figures, and is `file_waits` as part A. `OFFERED` gains each act only with its page. `readSet` joins what comes with work 2 alone, which else couldn't read the trail's question. `AskedSays` gains `office_acts`, `figures`, `inclusions`, `rules`, `dates`, `duties`, `powers`, `people`: eight, two sentences each. The eighth kind asks for persons and lines in one press: the request is of the line's kind, and the receiver takes both.

That leaves `UNASKED` with themes, guides, the person's kind and the match. The comment there says why for each: a run of their part has the tools; asked with lines; not asked for.

## Sizes and order

| Pull request | Lines | Cases |
|---|---|---|
| **A.** 5e as drawn, with its open points | 540 | 3 |
| **B1.** `judgeAsked`; rules and trail inclusions, whose trays stand; plane, feed, words; money shortened | 520 | 4 |
| **B2.** Powers and duties, on Person | 480 | 3 |
| **B3.** Dates and events, on Timeline; time shortened | 560 | 3 |
| **B4.** Figures, on Money trail | 460 | 2 |
| **B5.** Persons and lines, on Person and People | 480 | 3 |

**3,040 in all, not 700.** Each part lands with its page, so no act ever asks for what nobody can see. `judgeAsked` could land with A, which else has 40 lines of its own like it: my advice. B2 and B5 change `person.ts`, and B2 waits for claude/sm-b15-duty-enter, which adds "Enter an obligation". The branches sm-b15-aside-beneath and sm-b15-duty-days change the same `proposals.ts` files and `due-*.ts`: they go first. The sizes are guesses, tests among them.

## Decisions, as rulings (all technical; none Bob's words)

1. **An act that asks lands only with the page where its proposals are decided on.** *Why:* else a member pays for what nobody sees. *Cost:* five pull requests, and the notice stays open until the last.
2. **A member names one document for each request (mended by the reader: it said 20 at most); never "this project" as a whole.** *Why:* `25zm7h`, no sweep. *Cost:* the button that the canon calls "Look for dates in this project" (`e9kx2j`), and "Look for it in this project" (`ctghwy`), asks for the documents first.
3. *(Mended by the reader: a request of one document for a named project is "for a basis or a claim", for every kind alike; body and days belong to the other way that `25zm7h` gives, a scope without a document.)* **Money and dates need a body and days; duties, powers and posts a body; rules neither.** *Why:* the scope that `25zm7h` names; a duty or a post is asked for as the basis of what the page is about, and a rule's text is itself the basis. *Cost:* one ask for each body.
4. **No possible match is asked for.** *Why:* above. *Cost:* none seen; the page Same person finds them.
5. **What was not asked for can't be proposed.** *Why:* the receiver can't tell. *Cost:* what an AI notices beside it is lost, unless it raises it as a question.
6. *(Struck by the reader: with one document it is some ten lines in each package, and none is owed until a third kind needs them.)* **`substrate/entities` judges what is named, once.** *Why:* six packages would each have the same 40 lines. *Cost:* it stands beneath nearly all, so ci runs nearly every suite for that pull request.

## For the reader to judge

- Whether decision 3's reading of `25zm7h` holds for duties, posts and rules, which name no period.
- Whether 5e may land first, by itself: I advise yes. It was read already, and what is added to it is in part A alone.
- Whether `judgeAsked` belongs to `substrate/entities`, whose slot for kept texts already stands, or to `kernel/work`.
