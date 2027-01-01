# 5e: asking the assistant what a document says of an office's acts. For the builder

Read blind on 30 December 2026 (`read.md`); this stands in place of `unit-5.md` 5e and of part A of `unit.md`. Branch claude/sm-b15-assist-acts, at `efc168c43`; line numbers are of that commit. It lands after 5b and 5c, on which it stands. Nothing here waits for the other kinds of `nn913fa1k`, and nothing here is undone by them: no judge is shared, and no kind but this one changes.

**What a member gets.** On the page Power they tick acts, choose one document and, if it is limited, the project. The request goes to their queue. They do it themselves, or start the assistant, which spends nothing until they agree to what it would take. What it proposes stands on the same page until a member takes it up, changes it or sets it aside.

**What it never does.** Say that a document states no reason; link an event to a power; enter a power; take up its own proposal; say that a rule was followed or broken; propose for an act or from a document that wasn't named.

## 1. `substrate/office-acts` (42,509 bytes; about 3,500 come to it)

```ts
/** What a member asks for: what one document says of acts that they name, for a project or for none. */
export type OfficeActsAsked = {
  readonly project: string | null;
  readonly document: string;
  readonly acts: readonly ActAsked[];
};
/** What the request states: the same without the project, which is its subject. */
export type OfficeActsWork = { readonly document: DocumentId; readonly acts: readonly ActAsked[] };
export const OFFICE_ACTS_WORK_KIND: WorkKind<OfficeActsWork, StatementProposal>;   // was JsonValue

export type TooMany = "too_many";
export type ProjectUnknown = "project_unknown";
export type OutOfReach = "out_of_reach";
export type KeptFromAssistant = "kept_from_assistant";

export const askForOfficeActs: Op<
  OfficeActsAsked,
  { readonly request: WorkRequestId },
  | ArgumentsMalformed | NotAMember | TooMany | ProjectUnknown | DocumentUnknown | DocumentNotInUse
  | KeptFromAssistant | ActUnknown | ActUnread | OutOfReach | RouteAbsent | ForeignCode,
  "authored"
>;                                                             // "ask_for_office_acts", REVERSIBLE

/** Whether what was asked still stands for a run over that project, or over the team's record alone. */
export const officeActsWorkStands: (
  acts: OfficeActs, ctx: CallContext, project: Id<string> | null, ask: unknown,
) => Promise<boolean>;

/** `of`: a power or another obligation, for the proposals on its acts alone. */
export const openOfficeActsProposals: Op<ProposalsAsked & { readonly of?: string | null }, …unchanged>;
```

`RouteAbsent` comes from `kernel/work`, `ForeignCode` from `kernel/ops`, as in `substrate/analysis-proposals/contract.ts`. `ActsOver` stays as it is, for the read of 200: its words say "up to 200", so it is not used here.

**New file `src/asking.ts`, about 110 lines,** after `askForAnalysisRun` (`substrate/analysis-proposals/src/asking.ts:111`). The checks, in this order:

| # | Check | Code |
|---|---|---|
| 1 | The fields and no other; each act by `actAsked` (shapes.ts:66); at least one act | `arguments_malformed` |
| 2 | `isMember` | `not_a_member` |
| 3 | At most 20 acts, none twice (by `canonical`) | `too_many`, with facts `size` and `bound` |
| 4 | `project` is `null`, or `seesProject` | `project_unknown` |
| 5 | In the member's sight: `state.document(ctx, document)` | `document_unknown` |
| 6 | `notInUse` (citing.ts:18) | `document_not_in_use` |
| 7 | Nothing of the document is kept inside the team | `kept_from_assistant` |
| 8 | Each act by one `actsThere(state, ctx)` | `act_unknown`, `act_unread` |
| 9 | 5, 6 and 8 again in the sight of the run | `out_of_reach`; `act_unread` stays itself |
| 10 | `askForWork(work, ctx, OFFICE_ACTS_WORK_KIND, { document, acts }, project)` | the route's own; `kind_not_asked` throws |

- The run's sight is `asRun` of `analysis-proposals/src/asking.ts:86`, eight lines: `projects` is the project alone or none, `skeleton: []`, `administers: false`, and `keptAway` kept where the call has it. Write it here again; it is no export there.
- For 7, `reading.ts` gets `keepsSome(state, ctx, document): boolean`: `(state.kept?.(ctx) ?? (() => () => true))(document) !== null`. With the slot empty all is kept, as `sightOf` has it. A document of which only a part is kept is refused too: whether that part matters can't be told.
- 5 to 9 are one function, `named(state, ctx, project, work)`, which `officeActsWorkStands` asks as well, with 1 and 3 before it, of a value that may be anything.
- An act that isn't there and one that this member may not see are both `act_unknown`; a document likewise. Nothing in an answer names which act.

**`of`:** in `declare.ts` a parser that takes `of` out (`undefined` and `null` alike; else a text, or `arguments_malformed`) and gives the rest to `parseProposalsAsked`. In `openRun` (`proposals.ts`) a row is passed over whose `proposal.act` has neither `power` nor `obligation` equal to it, after `proposedIn`. `model-uses.ts` stays: the assistant isn't told of `of`.

Also: `declare.ts` the op (`authoredOp`, REVERSIBLE) and the kind's type; `start.ts` its line; the contract's comment at `proposeToOfficeActs` that a request is made by `askForOfficeActs`; `CLAUDE.md` two lines on `src/asking.ts`. Cite `72p2gr`, `25zm7h`, `4d7cme` and `8vc2p7` in `asking.ts`. No table changes. The test support binds the kind `as never` and compiles as it is.

## 2. `app/plane`

- **`src/asked.ts`.** The kind leaves `UNASKED` (line 402) for a row. `Reads` gains `powerNamed: (ctx, id: string) => string | null`. `SEES` gains `power`, the same look as `record`.

  ```ts
  row(OFFICE_ACTS_WORK_KIND, {
    says: "office_acts",
    // The power first: what comes back is decided on its page.
    names: ({ document, acts }) => [
      ...acts.flatMap((act) =>
        "power" in act ? [as("power")(act.power), as("record")(act.event)] : [as("record")(act.obligation)]),
      as("record")(document),
    ],
    about: { kind: "power" },
    titled: ({ powerNamed }, ctx, { acts: [first] }) =>
      first !== undefined && "power" in first ? powerNamed(ctx, first.power) : null,
    over: /* as READING_WORK's, line 294, of `document` */,
  }),
  ```
  `subjectOf` then gives `{ kind: "power", id, title }`, and the queue's item opens the power's page. An occurrence of a duty is a `record` and opens the duty's.
  The comment over `UNASKED` becomes true: "The kinds that no member can ask for by an act. A run of their part has the tools of themes and guides; those of money, norms, time, obligations and organisations can't be asked for yet, and nothing proposes them (notice nn913fa1k)."
- **`src/compose.ts`.** `powerNamed` in what `askedReader` is given (3178 to 3210): `obligationOf(obligations, ctx, id, today)`, its `fields.performance.act`, or `null`. The seventh argument of `handOverJudge` (2804).
- **`src/assisting.ts`.** In `WORK_TAKEN` (160), and with the comment that it names what it reads and searches nothing:
  `within("extract", OFFICE_ACTS_WORK_KIND, readText, besideText, unreadOf, heldDocument, readEntity, readEvent, readObligation, readOfficeActs)`.
  `handOverJudge` gains a last argument `said: (ctx, project, ask) => Promise<boolean>`, asked for this kind as `stands` is for analysis, by `under(ctx.sight)`; the root gives `officeActsWorkStands`. **Not** in `OFFERED`: nobody asked that an answer offer it.
- **`src/tools.ts`.** `readOfficeActs` in `WITH_ITS_WORK` (278). In `PROPOSALS`, after `proposeToOrganisations`:

  ```ts
  // It names an act and a document, and only those that were asked about: the rest is sent as nothing, which its owner refuses.
  [proposeToOfficeActs, "propose_reading", listed(openOfficeActsProposals), {
    parts: [], quotes: ["words"], ofAsk: ofActsAsked,
    worded: 'Say why as what the words show: "It says why the fee was waived."',
  }],
  ```
  `ofActsAsked(sent, ask)`: where `canonicalJson(at(sent, "proposal", "act"))` is that of none of `ask.acts`, `put(…, ["proposal", "act"], null)`; where `at(sent, "proposal", "cites", "document")` isn't `ask.document`, `put(…, ["proposal", "cites"], null)`. Either comes back `arguments_malformed` and nothing is held.
  By a count of the names in the file the largest parts come to about 116 tools of 128.
- **`slice/run-kinds/contract.ts:122`,** the comment alone: `ofAsk` "puts what the work was asked for in place of whatever the AI wrote, or nothing in place of what wasn't asked for".

## 3. `ui/feed` and `edge/words`

`AskedSays` (contract.ts:941) and `ASKED_SAYS` (src/asked.ts:31) gain `office_acts`, after `lint`.

| Where | Key | Words |
|---|---|---|
| items.ts | `office_acts` | You asked what a document says of what an office did. What comes back waits on the power's page. |
| items.ts | `by_office_acts` | {by} asked what a document says of what an office did. What comes back waits on the power's page. |
| acts.ts | `ask_for_office_acts` | Ask what this document says / It goes to your queue. Do it yourself, or start the assistant on it if you have one. If it is for a project, its members see it too, and one of them may take it. Nothing is held until a member takes up what comes back. |
| refusals.ts, common, beside `out_of_reach` | `kept_from_assistant` | Some of this document's text is kept inside the team, so the assistant can't read it. / Read it yourself, and state what it says. |
| refusals.ts, `"office-acts"` | `too_many` | That is more acts than one request takes, or one is given twice. / Choose 20 at most. You can ask again for the others. |

`out_of_reach`, `project_unknown`, `document_unknown`, `document_not_in_use`, `act_unknown`, `act_unread`, `route_absent` and `not_a_member` have words that fit.

## 4. `ui/subjects`, the page Power

`ops.ts`: `askForOfficeActs`, `openOfficeActsProposals`, `acceptOfficeActsProposal`, `setAsideOfficeActsProposal`, with their four wire names (`ask_for_office_acts`, `open_office_acts_proposals`, `accept_office_acts_proposal`, `set_aside_office_acts_proposal`).

`power-page.ts`: `Memory` gains `askedWork: NOTHING_ASKED`, `turnedProposed: []`, `changing: string` (the proposal whose form is open, `""` for none) and `decided: readonly Decided[]` (`{ held, how: "taken" | "changed" | "aside" }`). `Reads` gains `askedWork?` and `proposed?`. `stating` is parted into `statementFields(view, at, part, startsFrom | null)` and `statementGiven(view, given, at)`, which the change of a proposal uses too: no second form of the same fields.

`power.ts`: `opens: ["power"]`, and the comment at `power` in `contract.ts:52-59`, which says that the page opens no kind of thing and tells its acts, says this too. Always asked: `askedWork: askAsked({ kind: "power", id }, memory.askedWork)` and `proposed`. New file **`power-proposed.ts`, about 220 lines:**

1. **`askProposed(power, turned)`:** `named(look(OPS.openOfficeActsProposals, { request: null, after, limit: 10, of: power }), …)`, naming each proposal's event and document.
2. **`asking(view, power, uses)`,** opened by a button beside "State what a document says" of the acts' section (`ASK = "ask"`, one form at a time; not drawn for a withdrawn power or where no act is listed). Fields: the acts of this page of the list, none ticked, without those that can't be shown; `chooseSource` for the document, of which `passage.document` alone is sent; the project, by `projectsOf` of `calculation-asking.ts:33`, none chosen. The projects are read while the form is open, as `askFreezing` reads them. Under the form: `askedHere(view, ["office_acts"])`, drawn whether or not it is open.
3. **`proposedOn(view, power)`,** a section of its own above the acts, since the list of acts goes by pages and a proposal may be of an act on another. Nothing is drawn where none is open, none was decided here and no page was turned; where it couldn't be read, that is said. Never how many there are.
   Each, by `machineWork` where `machine`, else in a box with who proposed it: the act (its event, linked to the Timeline); the part, with the decision or the day; the words; whose document, and the passage; why, under its label. Then the acts, if not decided here:
   - **Take it up as proposed:** `{ proposal: id, taken: { uptake: "as_proposed" } }`.
   - **Change it first:** `statementFields` with what was proposed to begin with; the act and the part are told, not asked; the passage stays the one proposed until another is chosen. Sent as `{ uptake: "edited", content: { ...proposal, says, said, words, cites } }`, with `act`, `says.part` and `why` as they were; and as `as_proposed` where nothing was changed.
   - **Set it aside,** folded, with a reason if they wish: `{ proposal: id, reason: text || null }`.
   One decided here stays for its receipt, without its other acts (rule 7 of the package).

Keys, all `screen.power.*`:

| Key | Words |
|---|---|
| `ask` | Ask what a document says of these acts |
| `ask-says` | What you ask goes to your queue: do it yourself, or start the assistant on it if you have one. Before it starts, you see what it would take and say yes or no. It looks at the document and the acts that you choose. |
| `ask-acts` | Which acts? |
| `ask-acts-help` | Tick 20 at most, of those on this page. |
| `ask-acts-needed` | Tick at least one act. |
| `ask-document` | Which document should be read? |
| `ask-document-help` | It is read as a whole, whichever passage you choose. |
| `ask-document-needed` | Choose the document first. |
| `ask-project` | For which project? |
| `ask-project-help` | Choose one if the document or an act is limited to it. |
| `ask-project-none` | For none |
| `proposed` | What is proposed |
| `proposed-says` | None of this counts until a member takes it up. |
| `proposed-on` | Proposed on |
| `proposed-why` | Why these words were taken for that |
| `take-up` | Take it up as proposed |
| `take-up-changed` | Take it up with your changes |
| `change` / `change-means` | Change it first / Opens the form with what was proposed, for you to change. |
| `change-close` / `change-close-means` | Close the form / What you changed isn't kept. |
| `passage-stays` | The passage stays as proposed unless you choose another. |
| `aside` | Set it aside |
| `aside-why` / `aside-help` | Why you set it aside / You can leave this out. It is kept with the proposal, which can still be taken up later. |
| `proposal-decided` | You have decided on this proposal already. |

`CLAUDE.md` of the package, one rule: "What is proposed of an office's act waits on the page of its power (`power-proposed.ts`), whole; the act and the part of one can't be changed."

## 5. Cases: four, and one line in a fifth

1. **`office-acts/test/workers/asking.cases.ts`** (named in `test/workers.test.ts`; `support.ts` registers a member's route that keeps the requests, as `analysis-proposals/test/workers/world.ts` does, and has a way to leave it out). *A member asks what one document says of acts they name, and is refused alike what isn't there and what they can't see:* the request holds `{ document, acts }`, its subject is the project, its receiver `propose_to_office_acts`; `assistant_fenced` for the assistant; and by a table: no act (`arguments_malformed`), 21 and one twice (`too_many`), an unlinked event and an absent one (`act_unknown`), a project not seen, a document not held, held back, kept.
2. In the same file. *What is limited to a project is asked for in that project alone, and must still stand as it is handed over:* `out_of_reach` without the project, taken with it; `officeActsWorkStands` is true, then false once the document is kept, and once the event no longer uses the power.
3. **`app/plane/test/tools.test.ts`.** *What a document says of acts is proposed for those that were asked about alone:* `ofAsk` leaves one that was, empties `act` for another and `cites` for another document; the work's `only` are reads with no search among them; the judge hands it over only where `said` answers true.
4. **`ui/subjects/test/subjects.test.ts`.** *What a document says of acts is asked for by act and document, and what is proposed is taken up, changed or set aside:* what is sent, and what is missing first; an act that can't be shown isn't offered; one left as it was goes `as_proposed`; an edit keeps `act`, the part and `why`. Give `askedWork` and `proposed` in `powerWith`, or every case of that page lacks an answer.
5. `sight.cases.ts:119`: one line in the case that stands: `of` its power finds the open proposals, `of` another none.

Sizes, a guess: 430 lines of code, 40 of words, 190 of tests.

## 6. Before the pull request

- `pnpm check` for substrate/office-acts, app/plane, ui/feed, ui/subjects, edge/words; typecheck by folder. `app/plane`'s `names.test.ts` and ui/feed's own suites rest on the changed lists.
- Must act, on `docs/engineering/slices/port/owed/like-cases-screens.md`: `OFFICE_ACTS_WORK_KIND` has a type of what is asked (app/plane, done here); `openOfficeActsProposals` takes `of` and `AskedSays` has a new member (nobody besides). On that page point 5 becomes what is left of `nn913fa1k`; the notice stays open.
- For Arch to fold: `71c24g` Power, the acts "Ask what a document says of these acts" and "Take up, change or set aside what is proposed"; must show what is proposed apart from what is stated; never how many are proposed, nor that one was left out.

## Decisions, as rulings (a session's, under Bob's delegation of technical questions; none his words)

1. A request names one document and 20 acts at most. *Why:* `25zm7h`. *Cost:* two documents are two requests.
2. What was not asked about can't be proposed. *Cost:* what an AI notices of another act is lost.
3. A document with any text kept inside the team is refused at the asking, by its own code. *Why:* else the request would stand in the queue with no way to start the assistant and nothing that says why. *Cost:* a member reads such a document themselves.
4. What is proposed stands in one section of the power's page, not under each act. *Why:* the acts go by pages. *Cost:* the act is named again there.
5. A request for no project is in the asker's queue alone, and is told on the power's page to whoever may see all it names (`72p2gr`).
6. The reason a duty's occurrence was given can be asked for by the same act; its page has no button until it can hold a reason at all.
