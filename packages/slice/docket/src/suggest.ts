// Responses the assistant is asked to look for and suggests, until a member decides; and who has standing. A suggestion
// is material held apart: it is told to nobody who may not see its document or, made in a run over a hidden project,
// that project.
import { heldDocuments, type InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  type DraftId,
  judgeUptake,
  newDraftId,
  newProposalId,
  type OpenProposal,
  type Uptake,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { RESPONSE_WORK } from "./declare.ts";
import { arrivalFor } from "./entering.ts";
import { filedAlready, filedAs, fileIn, isUnfitCopy, partyRefused, statedJudged } from "./filing.ts";
import { DOCKET_PAGE_MAX } from "./limits.ts";
import { caseOf, standingGiven, subjectsNamed } from "./record.ts";
import { actRefused, addTo, maybe, orderAfter, positionAt, type Run, type State } from "./state.ts";
import { DECIDED, DECIDED_WORDS, SUGGESTED, SUGGESTED_PLACE } from "./tables.ts";
import { accept, digestOf, limitOf, must, plain, refuse } from "./values.ts";

type Suggestion = C.ResponseSuggestion;

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export const askForResponsesRun: Run<typeof C.askForResponses> = async (state, ctx, args) => {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const of = caseOf(state, args.case);
  if (of === null) return refuse("case_unknown");
  const asked = await askForWork(state.given.work, ctx, RESPONSE_WORK, { case: of.case }, null);
  return asked.ok ? accept({ request: asked.value.request }) : (asked as never);
};

// ---- held until a member decides ----

/** Whether the parts of a suggestion fit its kind: whom each is from, and that a reaction alone has a summary. */
const isFitting = ({ kind, from, summary }: Suggestion): boolean =>
  (kind === "response" || (kind === "statement") === (from.who !== "other")) &&
  (kind === "reaction" || summary === null);

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export const suggestResponseRun: Run<typeof C.suggestResponse> = async (state, ctx, { request, proposal: sent }) =>
  state.transact(ctx, (tx) => {
    const { case: of, edition, document, from, why, summary } = sent;
    if (!isFitting(sent)) return refuse("arguments_malformed");
    const about = caseOf(state, of);
    if (about === null) return refuse("case_unknown");
    if (!about.editions.some((one) => one.edition === edition)) return refuse("edition_unknown");
    const id = document as InformationId;
    if (heldDocuments(state.given.capturing, ctx, [id])[0] === null) return refuse("document_unknown");
    const refused = partyRefused(state, { case: about.case, edition }, from, null);
    if (refused !== null) return refuse(refused);
    const on = { document: id, own: null };
    const already = filedAlready(state, ctx, sent as unknown as C.FilingStated, on, "not_asked");
    if (already !== null) return refuse("filed_already", { items: [already] });
    const isWritten =
      state.words(from.name, "name") !== null &&
      state.words(why, "reason") !== null &&
      (summary === null || state.words(summary, "summary") !== null);
    if (!isWritten) return refuse("text_malformed");

    const machine = ctx.class === "assistant";
    const run = ctx.run?.context;
    const project = run?.kind === "project" ? run.item : null;
    const proposal = newProposalId(state.given.work);
    addTo(tx, SUGGESTED, {
      proposal,
      request,
      body: JSON.stringify(sent),
      draft: machine && summary !== null ? newDraftId(state.given.randomness) : null,
      by_actor: ctx.caller,
      machine: machine ? 1 : 0,
      project,
      hidden: isHidden(state, project) ? 1 : 0,
      case_id: about.case,
      document,
      at: state.instant(),
    });
    addTo(tx, SUGGESTED_PLACE, { proposal });
    return accept({ proposal });
  });
const isHidden = (state: State, project: Id<string> | null): boolean =>
  project !== null && (state.given.hidden(project)?.hidden ?? true);

type Open = {
  readonly n: number;
  readonly proposal: WorkProposalId;
  readonly request: WorkRequestId | null;
  readonly sent: Suggestion;
  /** The mark of the summary, where a machine wrote one. */
  readonly draft: DraftId | null;
  readonly by: Actor;
  readonly machine: boolean;
  readonly at: Instant;
};
/** Of the rows given, those the call may see. What a run over a hidden project brought stays that project's, though the
 *  project be opened later, until a member's act files it. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
function openOf(state: State, ctx: CallContext, rows: readonly Row[]): readonly Open[] {
  const { projects } = ctx.sight;
  const held = heldDocuments(
    state.given.capturing,
    ctx,
    rows.map(({ document }) => String(document) as InformationId),
  );
  return rows.flatMap((row, i) => {
    const project = maybe(row.project) as Id<string> | null;
    const isTheirs = project === null || projects === "all" || projects.includes(project);
    if (held[i] === null || (!isTheirs && (Number(row.hidden) === 1 || isHidden(state, project)))) return [];
    return [
      {
        n: Number(row.write_order),
        proposal: String(row.proposal) as WorkProposalId,
        request: maybe(row.request) as WorkRequestId | null,
        sent: JSON.parse(String(row.body)) as Suggestion,
        draft: maybe(row.draft) as DraftId | null,
        by: row.by_actor as Actor,
        machine: Number(row.machine) === 1,
        at: row.at as Instant,
      },
    ];
  });
}
/** A suggestion no member has decided on, or `null` for `suggestion_unknown`. */
function openSeen(state: State, ctx: CallContext, proposal: string): Open | null {
  const rows = state.rows(
    sql`SELECT * FROM ${SUGGESTED} WHERE proposal = ${proposal} AND proposal NOT IN (SELECT proposal FROM ${DECIDED})`,
  );
  return openOf(state, ctx, rows)[0] ?? null;
}

export const openSuggestedResponsesRun: Run<typeof C.openSuggestedResponses> = async (
  state,
  ctx,
  { request, after, limit },
) => {
  const BATCH = 50;
  // The last one held of those suggested no later than `after`, which may be expunged since.
  const [last] = state.rows(
    sql`SELECT MAX(write_order) AS place FROM ${SUGGESTED} WHERE proposal IN (SELECT proposal FROM ${SUGGESTED_PLACE} WHERE write_order <= (SELECT write_order FROM ${SUGGESTED_PLACE} WHERE proposal = ${after}))`,
  );
  const items: OpenProposal<Suggestion>[] = [];
  for (let from = Number(last?.place ?? 0); ; ) {
    const asked: Statement = sql`SELECT * FROM ${SUGGESTED} WHERE write_order > ${from} AND (${request} IS NULL OR request = ${request}) AND proposal NOT IN (SELECT proposal FROM ${DECIDED}) ORDER BY write_order LIMIT ${BATCH}`;
    const rows = state.rows(asked);
    for (const { proposal: id, request: answers, sent, by, machine, at } of openOf(state, ctx, rows)) {
      items.push({ id, request: answers, proposal: sent, by, machine, at });
      if (items.length === limit) return accept(items);
    }
    if (rows.length < BATCH) return accept(items);
    from = Number(rows.at(-1)?.write_order);
  }
};

// ---- a member decides ----

/** Closes a suggestion for good, in the open transaction, and keeps what was proposed. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
function decide(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  { proposal, sent }: Open,
  as: {
    readonly uptake: Uptake<Suggestion>["uptake"] | "set_aside";
    readonly filing?: string;
    readonly reason?: string;
  },
): Instant {
  const at = state.instant();
  const { uptake, filing = null, reason = null } = as;
  addTo(tx, DECIDED, { proposal, uptake, filing, by_actor: ctx.caller, at });
  addTo(tx, DECIDED_WORDS, { proposal, document: sent.document, proposed: JSON.stringify(sent), reason });
  return at;
}

/** The member's statement with the mark of the machine's summary, whatever they said of it: words the machine wrote are
 *  never kept as the member's own. */
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function marked(states: C.FilingStated, { draft, sent }: Open, uptake: Uptake<Suggestion>["uptake"]): C.FilingStated {
  if (states.kind !== "reaction" || states.summary === null || draft === null || sent.summary === null) return states;
  const { words } = states.summary;
  if (uptake === "own_words" && plain(words) !== plain(sent.summary)) return states;
  return { ...states, summary: { words, drafted: { draft, edited: words.trim() !== sent.summary.trim() } } };
}
/** Whether what is filed is what was proposed, so that the record never says so of what a member changed. */
const isAsProposed = (states: C.FilingStated, { kind, from, summary }: Suggestion): boolean =>
  states.kind === kind &&
  "from" in states &&
  digestOf(states.from) === digestOf({ ...from, name: from.name.trim() }) &&
  (states.kind !== "reaction" || (states.summary?.words ?? null) === (summary?.trim() ?? null));

export const takeUpResponseRun: Run<typeof C.takeUpResponse> = async (
  state,
  ctx,
  { proposal, taken, came: named, ...stated },
) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const open = openSeen(state, ctx, proposal);
    if (open === null) return refuse("suggestion_unknown");
    const { sent } = open;
    const states = stated.states as unknown as C.FilingStated;
    const isOfIt = (one: { readonly case: string; readonly edition: number }) =>
      one.case === sent.case && one.edition === sent.edition;
    const how = must(judgeUptake(RESPONSE_WORK, taken), "how a suggestion is taken up");
    const isSame =
      isOfIt(states) &&
      (how.uptake === "as_proposed" || (isOfIt(how.content) && how.content.document === sent.document));
    if (!isSame) return refuse("suggestion_other");

    const on = { document: sent.document as InformationId, own: null };
    const judged = statedJudged(state, ctx, marked(states, open, how.uptake), on);
    if (!judged.ok) return judged;
    const came = arrivalFor(state, ctx, judged.value.states, on.document, named);
    if (!came.ok) return came;
    if (isUnfitCopy(state, ctx, judged.value.states.kind, on.document, came.value)) return refuse("copy_not_fitting");
    const already = filedAlready(state, ctx, judged.value.states, on, came.value);
    if (already !== null) return refuse("filed_already", { items: [already] });
    const filing = fileIn(state, tx, ctx, {
      ...judged.value,
      document: on.document,
      item: null,
      came: came.value,
      suggestion: open.proposal,
      found: open.machine ? "assistant" : "member",
    });
    const isChanged = how.uptake === "as_proposed" && !isAsProposed(judged.value.states, sent);
    decide(state, tx, ctx, open, { uptake: isChanged ? "edited" : how.uptake, filing });
    return accept(filedAs(state, ctx, filing));
  });

export const setResponseAsideRun: Run<typeof C.setResponseAside> = async (state, ctx, { proposal, reason }) =>
  state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const open = openSeen(state, ctx, proposal);
    if (open === null) return refuse("suggestion_unknown");
    const words = reason === null ? null : state.words(reason, "reason");
    if (words === null && reason !== null) return refuse("text_malformed");
    const at = decide(state, tx, ctx, open, { uptake: "set_aside", ...(words === null ? {} : { reason: words }) });
    return accept({ proposal: open.proposal, by: ctx.caller, at, reason: words });
  });

// ---- who has standing ----

export const subjectsOfRun: Run<typeof C.subjectsOf> = async (state, _ctx, args) => {
  const of = caseOf(state, args.case);
  if (of === null) return refuse("case_unknown");
  if (!of.editions.some((one) => one.edition === args.edition)) return refuse("edition_unknown");
  return accept({ subjects: subjectsNamed(state, { case: of.case, edition: args.edition }) });
};

// canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
export const standingOfRun: Run<typeof C.standingOf> = async (state, _ctx, { case: asked, after, limit }) => {
  const of = caseOf(state, asked);
  if (of === null) return refuse("case_unknown");
  const list = `standing\n${of.case}`;
  const from = orderAfter(state, list, after, 0);
  if (!from.ok) return from;
  const left = standingGiven(state, of.case).filter(({ grant }) => grant > from.value);
  const items = left.slice(0, limitOf(limit, DOCKET_PAGE_MAX));
  const last = items.at(-1);
  return accept({
    items,
    next: last !== undefined && left.length > items.length ? positionAt(state, list, last.grant) : null,
  });
};
