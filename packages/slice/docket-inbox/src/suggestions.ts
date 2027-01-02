// What is suggested to be a response, and what a member makes of it. An open suggestion is held until a member decides,
// and one set aside may be taken up later; how one stands is told by the table its row is in (`state.ts`).
import { documentFacts } from "@civicsmith/intake-capture";
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import { type CallContext, type ForeignCode, joinedOf } from "@civicsmith/kernel-ops";
import { readBefore } from "@civicsmith/kernel-passages";
import { wholeRestriction } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  judgeUptake,
  newDraftId,
  newProposalId,
  type OpenProposal,
  type SetAside,
  type Uptake,
  uptakeKept,
} from "@civicsmith/kernel-work";
import { DOCKET_TEXT_MAX, type FilingStated, fileFor, foreseeFiling, judgeOutline } from "@civicsmith/slice-docket";
import type * as C from "../contract.ts";
import { type ArgsOf, RESPONSE_WORK, type Result } from "./declare.ts";
import { howTaken, tellingTo, theirsIn } from "./free-words.ts";
import { actRefused, add, caseOf, keepSession, projectOf, runIn, type State } from "./state.ts";
import { DECIDED, DECIDED_OVER, DECIDED_WORDS, EXPUNGED, SUGGESTION, TAKEN, WENT } from "./tables.ts";
import { accept, must, naming, refuse, textRefused, wrongField } from "./values.ts";

// ---- who sees one ----

/** What decides who sees a suggestion: its document, and the hidden project in whose run it was made, if any. */
type Seeable = { readonly document: Id<string>; readonly over: string | null };
/** The most documents `intake/capture` tells of at once. */
const FACTS = 200;
/** Those of at most 200 that the call may see: it sees the document, as that is limited now, by a project that the caller
 *  has joined, and, of one made in a run over a hidden project, that project. One
 *  whose document is held no longer, as until the consumer takes the suggestion too, is seen as that document last was,
 *  so that whoever finds its words unlawful to hold can remove them. */
// canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
function suggestionsSeen<S extends Seeable>(state: State, ctx: CallContext, all: readonly S[]): readonly S[] {
  const { projects, keptAway = [] } = ctx.sight;
  const joined = joinedOf(ctx.sight);
  const inSight = (project: string) => projects === "all" || (projects as readonly string[]).includes(project);
  const isJoined = (project: Id<string>) => joined === "all" || joined.includes(project);
  const facts = documentFacts(
    state.given.capturing,
    all.map(({ document }) => document),
  );
  return all.filter(({ document, over }, i) => {
    if (over !== null && !inSight(over)) return false;
    const held = facts[i];
    const limitedTo = held == null ? wholeRestriction(state.given.record, document) : held.limitedTo;
    return limitedTo === null || (limitedTo.some(isJoined) && !limitedTo.some((one) => keptAway.includes(one)));
  });
}

// ---- one that is open, or set aside ----

/** One as it is held, or as a call is told it (`tellingTo`). `aside` is who set it aside, when and why; `taken` who took
 *  it up, and `how`: each `null` where nobody did. */
export type Held = Seeable & { readonly aside: SetAside | null; readonly taken: Omit<SetAside, "reason"> | null } & {
  readonly at: Instant;
  readonly id: string;
  readonly proposal: C.ResponseSuggestion;
  readonly how: Uptake<JsonValue> | null;
} & Pick<Row, "request" | "machine" | "by_actor">;
const readOpen = (row: Row): Held => ({
  id: String(row.suggestion),
  at: String(row.at) as Instant,
  document: String(row.document) as Id<string>,
  over: row.over === null ? null : String(row.over),
  request: row.request ?? null,
  machine: row.machine ?? null,
  by_actor: row.by_actor ?? null,
  aside: null,
  taken: null,
  how: null,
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
/** One that a member set aside, or took up, from the tables of those decided. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const readDecided = (row: Row): Held => {
  const [who, name] = [String(row.from_who), String(row.from_name)];
  const from = who === "holder" ? { who, grant: Number(row.from_grant), name } : { who, name };
  const by = (one: Row[string] | undefined) => String(one) as SetAside["by"];
  const held = readOpen({ ...row, from_json: canonicalJson(from) });
  const decided = { by: by(row.decided_by), at: String(row.decided_at) as Instant };
  if (row.decided === "taken_up")
    return { ...held, taken: decided, how: howTaken(held.proposal, row.uptake, row.theirs) };
  return {
    ...held,
    aside: { ...decided, reason: row.reason === null ? null : String(row.reason) },
    taken: row.taken_by === null ? null : { by: by(row.taken_by), at: String(row.taken_at) as Instant },
    how: howTaken(held.proposal, row.taken_as, row.taken_theirs),
  };
};
type Asked = { readonly suggestion?: string | null; readonly request?: string | null; readonly from?: Place | null };
type Place = { readonly id: string; readonly at: string };
/** At most 200 of those set aside whose words are held, oldest first: the one named, or those that answer a request, or
 *  all, after a place. */
const asideAfter = (state: State, { suggestion = null, request = null, from = null }: Asked) =>
  state
    .rows(
      sql`SELECT d.*, w.from_name, w.why, w.summary, w.reason, o.project AS over, t.taken_by, t.taken_at, t.uptake AS taken_as, t.theirs AS taken_theirs FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion AND w.from_name <> ${WENT} LEFT JOIN ${DECIDED_OVER} o ON o.suggestion = d.suggestion LEFT JOIN ${TAKEN} t ON t.suggestion = d.suggestion WHERE d.decided = 'set_aside' AND (${suggestion} IS NULL OR d.suggestion = ${suggestion}) AND (${request} IS NULL OR d.request = ${request}) AND (${from?.id ?? null} IS NULL OR (d.at, d.suggestion) > (${from?.at ?? null}, ${from?.id ?? null})) ORDER BY d.at, d.suggestion LIMIT ${FACTS}`,
    )
    .map(readDecided);
/** Those of at most 200 that the call may see. One that an AI made of a file of its document that gave way since,
 *  as a letter's does once a passage is taken out of it, may quote what went: from that moment nobody sees it, and the
 *  consumer removes it. Nor one whose name went as somebody expunged it, though what the AI wrote beneath is still to
 *  go. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
const openOnes = (state: State, ctx: CallContext, all: readonly Held[]): readonly Held[] =>
  suggestionsSeen(state, ctx, all).filter(
    ({ machine, document, at, proposal }) =>
      machine !== 1 || (proposal.from.name !== WENT && !readBefore(state.given.record, document, at)),
  );
const openAs = (state: State, suggestion: string): readonly Held[] =>
  state.rows(sql`SELECT * FROM ${SUGGESTION} WHERE suggestion = ${suggestion}`).map(readOpen);
type Untaken = { readonly held: Held; readonly told: Held };
/** A suggestion that the call may see and take up, open or set aside, as it is held and as the call is told it; `null`
 *  for any other, all alike. */
const untakenSeen = (state: State, ctx: CallContext, suggestion: string): Untaken | null => {
  const aside = asideAfter(state, { suggestion });
  const all = [...openAs(state, suggestion), ...aside.filter(({ taken }) => taken === null)];
  const [held] = openOnes(state, ctx, all);
  const told = held === undefined ? null : tellingTo(state, ctx)(held);
  return held === undefined || told === null ? null : { held, told };
};
/** Of some ids those decided, whichever way, of which any word is held. */
const decidedOf = (state: State, ids: readonly string[]): readonly Held[] =>
  state
    .rows(
      sql`SELECT d.*, w.from_name, w.why, w.summary, w.reason, o.project AS over, t.taken_by, t.taken_at, t.uptake AS taken_as, t.theirs AS taken_theirs FROM ${DECIDED} d JOIN ${DECIDED_WORDS} w ON w.suggestion = d.suggestion LEFT JOIN ${DECIDED_OVER} o ON o.suggestion = d.suggestion LEFT JOIN ${TAKEN} t ON t.suggestion = d.suggestion WHERE d.suggestion IN (SELECT value FROM json_each(${JSON.stringify(ids)})) ORDER BY d.at, d.suggestion`,
    )
    .map(readDecided);
/** Whether a call may be told of the suggestion of an id: it sees what that names, and what an AI's own words in it rest
 *  on. One of which no word is held any more is known by nothing but its id, and tells nothing. */
export const isTold = (state: State, ctx: CallContext, suggestion: string): boolean =>
  toldOf(state, ctx, suggestion) !== null;
/** Whether any word that is held of it is told the call: of one whose name went, what is held still of the rest. */
export function isWordTold(state: State, ctx: CallContext, suggestion: string): boolean {
  const told = toldOf(state, ctx, suggestion);
  if (told == null) return false;
  const { from, why, summary } = told.proposal;
  return from.name !== WENT || why !== WENT || summary !== null || (told.aside?.reason ?? null) !== null;
}
/** A suggestion as it is held, whoever may see it; `undefined` where no word of it is. */
export const heldOf = (state: State, suggestion: string): Held | undefined =>
  [...openAs(state, suggestion), ...decidedOf(state, [suggestion])][0];
/** The suggestion of an id as the call is told it; `null` where it isn't, `undefined` where no word of it is held. */
function toldOf(state: State, ctx: CallContext, suggestion: string): Held | null | undefined {
  const one = heldOf(state, suggestion);
  if (one === undefined) return undefined;
  return suggestionsSeen(state, ctx, [one]).length === 0 ? null : tellingTo(state, ctx)(one);
}
/** What one run suggested from an instant on and is held still, whoever may see it. */
export function suggestedBy(state: State, by: string, from: Instant) {
  const open = state.rows(
    sql`SELECT * FROM ${SUGGESTION} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from} ORDER BY at, suggestion`,
  );
  const decided = state.rows(
    sql`SELECT suggestion FROM ${DECIDED} WHERE machine = 1 AND by_actor = ${by} AND at >= ${from}`,
  );
  const ids = decided.map((row) => String(row.suggestion));
  return { open: open.map(readOpen), decided: decidedOf(state, ids) };
}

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
  edition_names_nobody: true,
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
  const { case: of, edition, document, kind, from, why } = proposal;
  // An AI may give no reason, and a summary that says nothing is none.
  const isMachine = ctx.class === "assistant";
  const summary = isMachine && proposal.summary === "" ? null : proposal.summary;
  const outline = judgeOutline(state.given.docket, ctx, { document, case: of, edition, kind, from });
  if (!outline.ok && isBarred(outline.code)) return { ...outline, code: outline.code };
  if (!outline.ok) throw new TypeError(`docket-inbox: a suggestion was refused for what none states (${outline.code})`);
  const malformed =
    (isMachine && why === "" ? null : textRefused("why", why, DOCKET_TEXT_MAX.reason, "prose")) ??
    (summary === null ? null : textRefused("summary", summary, DOCKET_TEXT_MAX.summary, "prose"));
  if (malformed !== null) return malformed;
  const suggestion = newProposalId(state.given.work);
  state.transact(ctx, (tx) => {
    holdOpen(tx, {
      ...{ suggestion, request, document, case_id: of, edition, kind, from_json: canonicalJson(from), why, summary },
      ...{ machine: isMachine ? 1 : 0, by_actor: ctx.caller, at: state.instant(), over: hiddenRun(state, ctx) },
    });
    return accept(true);
  });
  return accept({ proposal: suggestion });
}
/** Holds an open one, as its row says. */
export const holdOpen = (tx: Transaction, row: Row): void => {
  const { suggestion = null, request = null, document = null, case_id = null, edition = null, kind = null } = row;
  const { from_json = null, why = null, summary = null, machine = null, by_actor = null, at = null, over = null } = row;
  runIn(
    tx,
    sql`INSERT INTO ${SUGGESTION} (suggestion, request, document, case_id, edition, kind, from_json, why, summary, machine, by_actor, at, over) VALUES (${suggestion}, ${request}, ${document}, ${case_id}, ${edition}, ${kind}, ${from_json}, ${why}, ${summary}, ${machine}, ${by_actor}, ${at}, ${over})`,
  );
};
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
  { request, after, limit, aside = false, about = null }: ArgsOf<typeof C.openSuggestedResponses>,
): Promise<Result<typeof C.openSuggestedResponses>> {
  const found: OpenProposal<C.ResponseSuggestion>[] = [];
  let from = after === null ? null : placeOf(state, ctx, after);
  // Reading from the start instead would tell again what was read, and not say so.
  if (after !== null && from === null) return refuse("arguments_malformed");
  const { projects } = ctx.sight;
  const named = about?.filter((id) => projects === "all" || (projects as readonly string[]).includes(id)) ?? null;
  const isAbout = ({ over, proposal }: Held): boolean => {
    if (named === null) return true;
    const of = named.length === 0 ? null : caseOf(state, proposal.case);
    return [over, of === null ? null : projectOf(state, of.case)].some((one) => one !== null && named.includes(one));
  };
  const tells = tellingTo(state, ctx);
  for (;;) {
    const [id, at] = [from?.id ?? null, from?.at ?? null];
    const rows = aside
      ? asideAfter(state, { request, from })
      : state
          .rows(
            sql`SELECT * FROM ${SUGGESTION} WHERE (${request} IS NULL OR request = ${request}) AND (${id} IS NULL OR (at, suggestion) > (${at}, ${id})) ORDER BY at, suggestion LIMIT ${FACTS}`,
          )
          .map(readOpen);
    for (const held of openOnes(state, ctx, rows)) {
      const one = isAbout(held) ? tells(held) : null;
      if (one === null) continue;
      const { id, request: answers, proposal, by_actor: by, machine, at, aside: set, taken } = one;
      const became = { ...(set === null ? {} : { aside: set }), ...(taken === null ? {} : { taken }) };
      const shown = { id, request: answers, proposal, by, machine: machine === 1, at, ...became };
      found.push(shown as unknown as OpenProposal<C.ResponseSuggestion>);
      if (found.length === limit) return accept(found);
    }
    const last = rows.at(-1);
    if (last === undefined || rows.length < FACTS) return accept(found);
    from = last;
  }
}
/** Where the suggestion that a reader names as the last it read stands in the order, decided or expunged meanwhile or
 *  not; `null` for one that nothing here knows, and for one that the call isn't told of. */
// canon:m3nb22 — A count is a disclosure
const placeOf = (state: State, ctx: CallContext, id: string): Place | null => {
  if (!isTold(state, ctx, id)) return null;
  const [row] = state.rows(
    sql`SELECT at FROM ${SUGGESTION} WHERE suggestion = ${id} UNION ALL SELECT at FROM ${DECIDED} WHERE suggestion = ${id} UNION ALL SELECT suggested_at FROM ${EXPUNGED} WHERE thing = ${id} AND what = 'suggestion'`,
  );
  return row === undefined ? null : { id, at: String(row.at) };
};

// ---- deciding ----

type Decision = {
  readonly decided: "taken_up" | "set_aside";
  readonly theirs: string | null;
  readonly uptake: Uptake<C.ResponseSuggestion>["uptake"] | null;
  readonly filing: string | null;
  readonly reason: string | null;
};
/** Moves an open suggestion to the tables of those decided, with what was decided, by whom and when; or keeps of one
 *  set aside that it is taken up. */
const decide = (tx: Transaction, ctx: CallContext, one: Held, how: Decision, at: string): void => {
  if (one.aside !== null) {
    const { filing, uptake, theirs } = how;
    const taken = { suggestion: one.id, document: one.document, uptake, filing, theirs };
    add(tx, TAKEN, { ...taken, taken_by: ctx.caller, taken_at: at });
    keepSession(tx, ctx, "take_up_response", one.id);
    return;
  }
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
  { proposal }: Held,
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
  { proposal, machine }: Held,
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

/** How it was taken up, as the record keeps it, by what the member was told: what is filed as another kind, from another
 *  or with another summary than was proposed was not taken up as proposed, whatever the call says; nor was one of which
 *  they weren't told every word. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
const uptakeOf = (
  { held, told: { proposal } }: Untaken,
  states: FilingStated,
  taken: Uptake<C.ResponseSuggestion>,
): Pick<Decision, "uptake" | "theirs"> => {
  const from = "from" in states ? states.from : proposal.from;
  const summary = states.kind === "reaction" ? (states.summary?.words ?? null) : null;
  const why = taken.uptake === "as_proposed" ? proposal.why : taken.content.why;
  const same =
    states.kind === proposal.kind &&
    canonicalJson(from) === canonicalJson(proposal.from) &&
    summary === proposal.summary;
  const uptake = taken.uptake === "as_proposed" && !same ? "edited" : taken.uptake;
  const made = uptake === "as_proposed" ? { uptake } : { uptake, content: { ...proposal, from, why, summary } };
  const kept = uptakeKept(held.proposal, proposal, made);
  return { uptake: kept.uptake, theirs: theirsIn(held.proposal, kept) };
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
  const open = untakenSeen(state, ctx, args.proposal);
  if (open === null) return unknown(args.proposal);
  const { held, told } = open;
  const other = otherThan(told, args);
  if (other !== null) return refuse("suggestion_other", { ...naming(held.id), facts: [wrongField(other)] });
  const taken = must(judgeUptake(RESPONSE_WORK, args.taken), "taking up what vouches for nothing");
  // Every id among them was checked for its form alone; the docket judges whether it names anything.
  const states = marked(state, told, args.states as FilingStated, taken.uptake);
  const foreseen = await foreseeFiling(docket, ctx, {
    states,
    rests: { document: held.document, came: args.came },
    found: { by: held.machine === 1 ? "assistant" : "member" },
  });
  // Another member who took it up meanwhile may be all that this call is refused for.
  if (!foreseen.ok) return untakenSeen(state, ctx, held.id) === null ? unknown(held.id) : foreseen;
  return state.transact(ctx, (tx): Result<typeof C.takeUpResponse> => {
    // Another member may have decided on it, or it may have gone out of sight, while this call waited.
    const still = untakenSeen(state, ctx, held.id);
    if (still === null) return unknown(held.id);
    const filed = fileFor(docket, tx, ctx, foreseen.value);
    if (!filed.ok) return filed;
    // What the member was told as they wrote is what they took, though more of it may be told by now.
    const how = { ...uptakeOf({ held: still.held, told }, states, taken), filing: filed.value.filing, reason: null };
    decide(tx, ctx, still.held, { decided: "taken_up", ...how }, state.instant());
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
    const open = untakenSeen(state, ctx, proposal);
    if (open === null || open.held.aside !== null) return unknown(proposal);
    const malformed = reason === null ? null : textRefused("reason", reason, DOCKET_TEXT_MAX.reason, "prose");
    if (malformed !== null) return malformed;
    const at = state.instant();
    decide(tx, ctx, open.held, { decided: "set_aside", uptake: null, theirs: null, filing: null, reason }, at);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}
