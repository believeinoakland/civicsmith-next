// What is suggested to be a response, and what a member makes of it. An open suggestion is held until a member decides;
// how one stands is told by the table its row is in (`state.ts`).
import { documentFacts } from "@civicsmith/intake-capture";
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  judgeUptake,
  newDraftId,
  newProposalId,
  type OpenProposal,
  type Uptake,
} from "@civicsmith/kernel-work";
import { DOCKET_TEXT_MAX, type FilingStated, fileFor, foreseeFiling, judgeOutline } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { type ArgsOf, RESPONSE_WORK, type Result } from "./declare.ts";
import { actRefused, add, caseOf, keepSession, runIn, type State } from "./state.ts";
import { DECIDED, DECIDED_OVER, DECIDED_WORDS, EXPUNGED, SUGGESTION } from "./tables.ts";
import { accept, must, naming, refuse, textRefused, wrongField } from "./values.ts";

// ---- who sees one ----

/** What decides who sees a suggestion: its document, and the hidden project in whose run it was made, if any. */
type Seeable = { readonly document: Id<string>; readonly over: string | null };
/** The most documents `intake/capture` tells of at once. */
const FACTS = 200;
/** Those of at most 200 that the call may see: it sees the document, as that is limited now, and, of one made in a run
 *  over a hidden project, that project. One whose document is held no longer, as while a litigation hold keeps the
 *  suggestion, is seen as that document last was, so that whoever finds its words unlawful to hold can remove them. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
export function suggestionsSeen<S extends Seeable>(state: State, ctx: CallContext, all: readonly S[]): readonly S[] {
  const { projects, keptAway = [] } = ctx.sight;
  const inSight = (project: string) => projects === "all" || (projects as readonly string[]).includes(project);
  const facts = documentFacts(
    state.given.capturing,
    all.map(({ document }) => document),
  );
  return all.filter(({ document, over }, i) => {
    if (over !== null && !inSight(over)) return false;
    const held = facts[i];
    const limitedTo = held == null ? wholeRestriction(state.given.record, document) : held.limitedTo;
    return limitedTo === null || (limitedTo.some(inSight) && !limitedTo.some((one) => keptAway.includes(one)));
  });
}

// ---- one that is open ----

type Open = Seeable & { readonly at: Instant; readonly id: string; readonly proposal: C.ResponseSuggestion } & Pick<
    Row,
    "request" | "machine" | "by_actor"
  >;
const readOpen = (row: Row): Open => ({
  id: String(row.suggestion),
  at: String(row.at) as Instant,
  document: String(row.document) as Id<string>,
  over: row.over === null ? null : String(row.over),
  request: row.request ?? null,
  machine: row.machine ?? null,
  by_actor: row.by_actor ?? null,
  proposal: {
    case: String(row.case_id),
    edition: Number(row.edition),
    document: String(row.document),
    kind: String(row.kind) as C.ResponseSuggestion["kind"],
    from: JSON.parse(String(row.from_json)) as C.ResponseSuggestion["from"],
    why: String(row.why),
    summary: row.summary === null ? null : String(row.summary),
  },
});
/** Those of at most 200 open ones that the call may see. One that an AI made of a file of its document that gave way since,
 *  as a letter's does once a passage is taken out of it, may quote what went: from that moment nobody sees it, and the
 *  consumer removes it. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const openOnes = (state: State, ctx: CallContext, all: readonly Open[]): readonly Open[] =>
  suggestionsSeen(state, ctx, all).filter(
    ({ machine, document, at }) => machine !== 1 || !readBefore(state.given.record, document, at),
  );
/** An open suggestion the call may see; `null` for any other, all alike. */
const openSeen = (state: State, ctx: CallContext, suggestion: string): Open | null => {
  const rows = state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`).map(readOpen);
  return openOnes(state, ctx, rows)[0] ?? null;
};

const unknown = (suggestion: string) => refuse("suggestion_unknown", naming(suggestion));

// ---- asking, suggesting, reading ----

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.askForResponses>,
): Promise<Result<typeof C.askForResponses>> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const published = caseOf(state, args.case);
  if (published === null) return refuse("case_unknown");
  // A published case is no bundle of the record, so the request names it in what it asks and concerns none.
  const asked = await askForWork(state.given.work, ctx, RESPONSE_WORK, { case: published.case }, null);
  if (asked.ok) return accept({ request: asked.value.request });
  if (asked.code === "kind_not_asked") throw new TypeError("docket-inbox: the root did not bind RESPONSE_WORK");
  return refuse(asked.code as ForeignCode);
}

/** Why a suggestion is not held, of what the docket says against it. */
type Barred = Exclude<Extract<Result<typeof C.suggestResponse>, { readonly ok: false }>["code"], "arguments_malformed">;
const BARRED: Readonly<Record<Barred, true>> = {
  case_unknown: true,
  edition_unknown: true,
  document_unknown: true,
  not_named_in_case: true,
  no_standing: true,
  filed_already: true,
  copy_not_fitting: true,
  text_malformed: true,
};
const isBarred = (code: string): code is Barred => Object.hasOwn(BARRED, code);

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export async function suggestRun(
  state: State,
  ctx: CallContext,
  { request, proposal }: ArgsOf<typeof C.suggestResponse>,
): Promise<Result<typeof C.suggestResponse>> {
  const { case: of, edition, document, kind, from, why, summary } = proposal;
  const outline = judgeOutline(state.given.docket, ctx, { document, case: of, edition, kind, from });
  if (!outline.ok && isBarred(outline.code)) return { ...outline, code: outline.code };
  if (!outline.ok) throw new TypeError(`docket-inbox: a suggestion was refused for what none states (${outline.code})`);
  const malformed =
    textRefused("why", why, DOCKET_TEXT_MAX.reason, "prose") ??
    (summary === null ? null : textRefused("summary", summary, DOCKET_TEXT_MAX.summary, "prose"));
  if (malformed !== null) return malformed;
  const suggestion = newProposalId(state.given.work);
  state.transact(ctx, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${SUGGESTION} (suggestion, request, document, case_id, edition, kind, from_json, why, summary, machine, by_actor, at, over) VALUES (${suggestion}, ${request}, ${document}, ${of}, ${edition}, ${kind}, ${canonicalJson(from)}, ${why}, ${summary}, ${ctx.class === "assistant" ? 1 : 0}, ${ctx.caller}, ${state.instant()}, ${hiddenRun(state, ctx)})`,
    );
    return accept(true);
  });
  return accept({ proposal: suggestion });
}
/** The hidden project that the call's run is over; `null` for any other call. */
const hiddenRun = (state: State, ctx: CallContext): string | null => {
  const over = ctx.run?.context;
  if (over?.kind !== "project") return null;
  return state.given.hidden(over.item)?.hidden === false ? null : over.item;
};

/** A read is filled past what the call may not see, so that its length tells nothing of that. */
export async function openRun(
  state: State,
  ctx: CallContext,
  { request, after, limit }: ArgsOf<typeof C.openSuggestedResponses>,
): Promise<Result<typeof C.openSuggestedResponses>> {
  const found: OpenProposal<C.ResponseSuggestion>[] = [];
  let from = after === null ? null : timeOf(state, after);
  // Reading from the start instead would tell again what was read, and not say so.
  if (after !== null && from === null) return refuse("arguments_malformed");
  for (;;) {
    const rows = state
      .rows(
        sql`SELECT * FROM ${SUGGESTION} WHERE (${request} IS NULL OR request = ${request}) AND (${from?.id ?? null} IS NULL OR (at, suggestion) > (${from?.at ?? null}, ${from?.id ?? null})) ORDER BY at, suggestion LIMIT ${FACTS}`,
      )
      .map(readOpen);
    for (const one of openOnes(state, ctx, rows)) {
      const { id, request: answers, proposal, by_actor: by, machine, at } = one;
      const shown = { id, request: answers, proposal, by, machine: machine === 1, at };
      found.push(shown as unknown as OpenProposal<C.ResponseSuggestion>);
      if (found.length === limit) return accept(found);
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < FACTS) return accept(found);
    from = last;
  }
}
/** Where the suggestion that a reader names as the last it read stands in the order, decided or expunged meanwhile or
 *  not; `null` for one that nothing here knows. */
const timeOf = (state: State, id: string): { readonly id: string; readonly at: string } | null => {
  const [row] = state.rows(
    sql`SELECT at FROM ${SUGGESTION} WHERE suggestion = ${id} UNION ALL SELECT at FROM ${DECIDED} WHERE suggestion = ${id} UNION ALL SELECT suggested_at FROM ${EXPUNGED} WHERE thing = ${id} AND what = 'suggestion'`,
  );
  return row === undefined ? null : { id, at: String(row.at) };
};

// ---- deciding ----

type Decision = {
  readonly decided: "taken_up" | "set_aside";
  readonly uptake: Uptake<C.ResponseSuggestion>["uptake"] | null;
  readonly filing: string | null;
  readonly reason: string | null;
};
/** Moves an open suggestion to the tables of those decided, with what was decided, by whom and when. */
const decide = (tx: Transaction, ctx: CallContext, one: Open, how: Decision, at: string): void => {
  const { id: suggestion, document, proposal, request, machine, by_actor, over } = one;
  const { from, why, summary, case: case_id, edition, kind } = proposal;
  const from_grant = from.who === "holder" ? from.grant : null;
  const { reason, ...decision } = how;
  add(tx, DECIDED, {
    ...{ suggestion, request, document, case_id, edition, kind, from_who: from.who, from_grant, machine, by_actor },
    ...{ at: one.at, ...decision, decided_by: ctx.caller, decided_at: at },
  });
  add(tx, DECIDED_WORDS, { suggestion, document, from_name: from.name, why, summary, reason });
  if (over !== null) add(tx, DECIDED_OVER, { suggestion, document, project: over });
  runIn(tx, sql`DELETE FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`);
  keepSession(tx, ctx, how.decided === "taken_up" ? "take_up_response" : "set_response_aside", suggestion);
};

/** Which of what the member states is not of what was suggested. */
const otherThan = (
  { proposal }: Open,
  { taken, states }: ArgsOf<typeof C.takeUpResponse>,
): "case" | "edition" | "document" | null => {
  for (const field of ["case", "edition"] as const) if (states[field] !== proposal[field]) return field;
  if (taken.uptake === "as_proposed") return null;
  return (["case", "edition", "document"] as const).find((field) => taken.content[field] !== proposal[field]) ?? null;
};

/** The filing as stated, a summary that began as the machine's marked as that, and as edited where its words differ from
 *  what was proposed, however the call marks it. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
const marked = (
  state: State,
  { proposal, machine }: Open,
  states: FilingStated,
  uptake: Uptake<C.ResponseSuggestion>["uptake"],
): FilingStated => {
  if (machine !== 1 || proposal.summary === null) return states;
  if (states.kind !== "reaction" || states.summary === null) return states;
  const { words, drafted } = states.summary;
  const edited = words !== proposal.summary;
  if (edited && drafted === null && uptake === "own_words") return states;
  const draft = drafted?.draft ?? newDraftId(state.given.randomness);
  return { ...states, summary: { words, drafted: { draft, edited } } };
};

/** How it was taken up, as the record keeps it: what is filed as another kind, from another or with another summary than
 *  was proposed was not taken up as proposed, whatever the call says. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const uptakeOf = (
  { proposal }: Open,
  states: FilingStated,
  { uptake }: Uptake<C.ResponseSuggestion>,
): Uptake<C.ResponseSuggestion>["uptake"] => {
  if (uptake !== "as_proposed") return uptake;
  const from = "from" in states ? canonicalJson(states.from) : null;
  const summary = states.kind === "reaction" ? (states.summary?.words ?? null) : null;
  const same = states.kind === proposal.kind && from === canonicalJson(proposal.from) && summary === proposal.summary;
  return same ? uptake : "edited";
};

// canon:3r4djs — How responses are found and placed after publication
export async function takeUpRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.takeUpResponse>,
): Promise<Result<typeof C.takeUpResponse>> {
  const { docket } = state.given;
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  const open = openSeen(state, ctx, args.proposal);
  if (open === null) return unknown(args.proposal);
  const other = otherThan(open, args);
  if (other !== null) return refuse("suggestion_other", { ...naming(open.id), facts: [wrongField(other)] });
  const taken = must(judgeUptake(RESPONSE_WORK, args.taken), "taking up what vouches for nothing");
  // Every id among them was checked for its form alone; the docket judges whether it names anything.
  const states = marked(state, open, args.states as FilingStated, taken.uptake);
  const foreseen = await foreseeFiling(docket, ctx, {
    states,
    rests: { document: open.document, came: args.came },
    found: { by: open.machine === 1 ? "assistant" : "member" },
  });
  // Another member who took it up meanwhile may be all that this call is refused for.
  if (!foreseen.ok) return openSeen(state, ctx, open.id) === null ? unknown(open.id) : foreseen;
  return state.transact(ctx, (tx): Result<typeof C.takeUpResponse> => {
    // Another member may have decided on it, or it may have gone out of sight, while this call waited.
    const still = openSeen(state, ctx, open.id);
    if (still === null) return unknown(open.id);
    const filed = fileFor(docket, tx, ctx, foreseen.value);
    if (!filed.ok) return filed;
    const uptake = uptakeOf(still, states, taken);
    decide(tx, ctx, still, { decided: "taken_up", uptake, filing: filed.value.filing, reason: null }, state.instant());
    return accept({ filing: filed.value.filing, stands: filed.value.stands });
  });
}

export async function setSuggestionAsideRun(
  state: State,
  ctx: CallContext,
  { proposal, reason }: ArgsOf<typeof C.setResponseAside>,
): Promise<Result<typeof C.setResponseAside>> {
  const barred = actRefused(state, ctx);
  if (barred !== null) return refuse(barred);
  return state.transact(ctx, (tx): Result<typeof C.setResponseAside> => {
    const open = openSeen(state, ctx, proposal);
    if (open === null) return unknown(proposal);
    const malformed = reason === null ? null : textRefused("reason", reason, DOCKET_TEXT_MAX.reason, "prose");
    if (malformed !== null) return malformed;
    const at = state.instant();
    decide(tx, ctx, open, { decided: "set_aside", uptake: null, filing: null, reason }, at);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}
