// The comparison before a determination: asked for, sent and held apart, listed, drawn on by a determination that names
// it, or set aside; and what a question opened from a conflict gives one to start from. It has no place for an outcome.
import { canonicalJson, type Id, type Instant, type JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  askForWork,
  newProposalId,
  type OpenProposal,
  type OpenProposalsAsked,
  type ProposalHeld,
  type ProposalSetAside,
  type Proposed,
  type SettingAside,
  type WorkProposalId,
  type WorkRequestId,
} from "@civicsmith/kernel-work";
import type { PieceNamed } from "@civicsmith/slice-content";
import { contradictionOf, type SideName, type SideShown } from "@civicsmith/slice-contradiction";
import type { NormId } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { barredFrom } from "./acting.ts";
import { COMPARISON_WORK } from "./declare.ts";
import type { SaysDetermination } from "./held.ts";
import { type ActJudged, askedByDetermination, judgeAct, judgeNorm, judgeRows } from "./judging.ts";
import { DETERMINATIONS_MAX, DETERMINATIONS_PAGE_MAX, DETERMINATIONS_TEXT_MAX } from "./limits.ts";
import { type Answer, accept, each, type Judged, refuse, refuseOf } from "./outcome.ts";
import { Penned } from "./penned.ts";
import { Eyes } from "./sight.ts";
import { normAnswers } from "./standing.ts";
import { actRefused, type DeterminationsState, positionRefused, runIn, seesProject } from "./state.ts";
import { COMPARISON, COMPARISON_WORDS } from "./tables.ts";
import { bit, json, limitOf, plain, textOf, textOrNull } from "./values.ts";
import { newAct } from "./write.ts";

type Named = "event_unknown" | "entity_unknown" | C.NotAnOffice | "norm_unknown" | "portion_unknown" | C.TooMany;

/** The norms a comparison names, each as the record holds it, or why it names none. The same one twice is no list. */
function judgeNorms(
  eyes: Eyes,
  norms: readonly { readonly norm: string; readonly portion: string | null }[],
): Judged<readonly { readonly norm: string; readonly portion: string | null }[], Named | "arguments_malformed"> {
  if (norms.length === 0) return refuse("arguments_malformed");
  if (norms.length > DETERMINATIONS_MAX.norms) return refuseOf("too_many", ["norms"]);
  const read = each(norms, (one) => judgeNorm(eyes, one));
  if (!read.ok) return read;
  const keys = new Set(read.value.map((one) => canonicalJson(plain<JsonValue>(one))));
  return keys.size === norms.length ? read : refuse("arguments_malformed");
}

// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
export async function askRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: Pick<C.ComparisonProposal, "project" | "event" | "office"> & {
    readonly norms: readonly { readonly norm: string; readonly portion: string | null }[];
  },
): Answer<
  { readonly request: string },
  | "arguments_malformed"
  | "not_a_session"
  | "capability_missing"
  | "project_absent"
  | "not_a_participant"
  | "not_joined"
  | "not_an_owner"
  | Named
  | ForeignCode
> {
  const eyes = new Eyes(state, ctx);
  const barred = barredFrom(eyes, args.project);
  if (barred !== null) return refuse(barred);
  const act = judgeAct(eyes, args);
  if (!act.ok) return act;
  const norms = judgeNorms(eyes, args.norms);
  if (!norms.ok) return norms;
  const ask = { project: args.project, event: act.value.event.id, office: act.value.office, norms: norms.value };
  const asked = await askForWork(state.given.work, ctx, COMPARISON_WORK, ask, args.project as Id<string>);
  return asked.ok ? accept({ request: asked.value.request }) : refuse(asked.code as ForeignCode);
}

/** A row with its note as a determination would keep it, so that the same words are found in both. */
const asKept = (row: C.RowAsked): C.RowAsked =>
  row.note === null ? row : { ...row, note: { ...row.note, words: row.note.words.trim() } };

// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
// canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
export async function proposeRun(
  state: DeterminationsState,
  ctx: CallContext,
  { request, proposal: sent }: Proposed<C.ComparisonProposal>,
): Answer<
  ProposalHeld,
  | "arguments_malformed"
  | "project_absent"
  | "not_a_participant"
  | "not_joined"
  | "not_an_owner"
  | Named
  | C.EvidenceRefused
  | "calculation_unknown"
  | C.DenominatorMissing
  | C.TextMalformed
> {
  const { project } = sent;
  const position = positionRefused(state, ctx, project);
  if (position !== null) return refuse(position);
  const { rows, questions } = DETERMINATIONS_MAX;
  if (sent.norms.reduce((sum, one) => sum + one.rows.length, 0) > rows) return refuseOf("too_many", ["rows"]);
  if (sent.unanswered.length > questions) return refuseOf("too_many", ["questions"]);
  const norms = sent.norms.map((one) => ({ ...one, outcome: "unclear" as const, questions: [] }));
  const asked = await askedByDetermination(state, ctx, { act: { ...sent, shownBy: [] }, norms, cause: null });
  return state.transact(ctx, (tx) => {
    const eyes = new Eyes(state, ctx);
    const act = judgeAct(eyes, sent);
    if (!act.ok) return act;
    const named = judgeNorms(eyes, sent.norms);
    if (!named.ok) return named;
    // The words are kept with the comparison, which is held apart whole, and not by an act.
    const penned = new Penned(newAct(state));
    const judged = each(sent.norms, (one, place) => judgeRows(eyes, asked, one.rows, penned, place));
    if (!judged.ok) return judged;
    const unanswered = sent.unanswered.map((words) => textOf(words, DETERMINATIONS_TEXT_MAX.note));
    if (unanswered.includes(null)) return refuse("text_malformed");
    const held = {
      project,
      event: act.value.event.id,
      office: act.value.office,
      norms: sent.norms.map((one, place) => ({ ...one, ...named.value[place], rows: one.rows.map(asKept) })),
      unanswered,
    };
    const proposal = newProposalId(state.given.work);
    const machine = ctx.class === "interface" ? 0 : 1;
    runIn(
      tx,
      sql`INSERT INTO ${COMPARISON} (proposal, project, request, by_actor, machine, at, gone) VALUES (${proposal}, ${project}, ${request}, ${ctx.caller}, ${machine}, ${state.instant()}, 0)`,
    );
    runIn(
      tx,
      sql`INSERT INTO ${COMPARISON_WORDS} (proposal, project, comparison) VALUES (${proposal}, ${project}, ${canonicalJson(plain<JsonValue>(held))})`,
    );
    return accept({ proposal });
  });
}

// ---- what is held ----

/** A comparison that no member set aside and whose every name the call may see, drawn on or not; `null` otherwise. */
export function comparisonSeen(
  eyes: Eyes,
  proposal: string,
): { readonly row: Row; readonly held: C.ComparisonProposal } | null {
  const row = eyes.state.row(
    sql`SELECT c.*, w.comparison FROM ${COMPARISON} c JOIN ${COMPARISON_WORDS} w ON w.proposal = c.proposal WHERE c.proposal = ${proposal} AND c.gone = 0 AND c.aside_at IS NULL`,
  );
  if (row === null || !seesProject(eyes.ctx, String(row.project))) return null;
  const held = json<C.ComparisonProposal>(row.comparison);
  const rows = held.norms.flatMap((one) => one.rows);
  const seesAll =
    eyes.event(held.event) !== null &&
    held.norms.every(({ norm }) => eyes.thing(norm)) &&
    rows.every(({ requires, did }) => {
      const done =
        did === null || ("piece" in did ? eyes.piece(did.piece as PieceNamed) !== null : eyes.thing(did.calculation));
      return done && eyes.piece(requires as PieceNamed) !== null;
    });
  return seesAll ? { row, held } : null;
}

/** The comparison a determination of the project says it drew on, `null` where it is of another act or is not one the
 *  member may name. */
// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
export function comparisonDrawn(
  eyes: Eyes,
  project: string,
  named: string,
  { event, office }: ActJudged,
): SaysDetermination["comparison"] {
  const read = comparisonSeen(eyes, named);
  if (read === null) return null;
  const { row, held } = read;
  if (held.project !== project || held.event !== event.id || held.office !== office) return null;
  return { proposal: String(row.proposal) as WorkProposalId, machine: bit(row.machine) };
}
export const drawOn = (tx: Transaction, proposal: string, determination: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${COMPARISON} SET drawn_by = coalesce(drawn_by, ${determination}) WHERE proposal = ${proposal}`,
  );

/** The norms of a comparison, a row that diverges from one that does not bind the office reading as below it. */
// canon:rq3rct — Measuring conduct against a norm
function normsShown(eyes: Eyes, held: C.ComparisonProposal): C.ComparisonShown["norms"] {
  const event = eyes.event(held.event);
  return held.norms.map((one) => {
    const named = { norm: one.norm as NormId, portion: one.portion as never };
    const read = event === null ? null : normAnswers(eyes, named, event, held.office as ActJudged["office"]);
    const isBenchmark = read?.binds.answer === "benchmark";
    const rows = one.rows.map((row) =>
      isBenchmark && row.reading === "diverges" ? { ...row, reading: "below_benchmark" as const } : row,
    );
    return { ...one, rows };
  });
}

export async function openRun(
  state: DeterminationsState,
  ctx: CallContext,
  args: OpenProposalsAsked,
): Answer<readonly OpenProposal<C.ComparisonShown>[], never> {
  const eyes = new Eyes(state, ctx);
  const after = args.after === null ? null : state.row(sql`SELECT n FROM ${COMPARISON} WHERE proposal = ${args.after}`);
  const most = limitOf(args.limit, DETERMINATIONS_PAGE_MAX);
  const found: OpenProposal<C.ComparisonShown>[] = [];
  const rows = state.rows(
    sql`SELECT proposal FROM ${COMPARISON} WHERE drawn_by IS NULL AND aside_at IS NULL AND gone = 0 AND n > ${Number(after?.n ?? 0)} AND (${args.request} IS NULL OR request = ${args.request}) ORDER BY n`,
  );
  for (const { proposal } of rows) {
    if (found.length === most) break;
    const read = comparisonSeen(eyes, String(proposal));
    if (read === null) continue;
    const { row, held } = read;
    found.push({
      id: String(row.proposal) as WorkProposalId,
      request: textOrNull<WorkRequestId>(row.request),
      proposal: { ...held, norms: normsShown(eyes, held) },
      by: String(row.by_actor) as Actor,
      machine: bit(row.machine),
      at: String(row.at) as Instant,
    });
  }
  return accept(found);
}

export async function asideRun(
  state: DeterminationsState,
  ctx: CallContext,
  { proposal, reason: given }: SettingAside,
): Answer<ProposalSetAside, "not_a_session" | "capability_missing" | C.ComparisonUnknown> {
  const reason = given?.trim() ?? null;
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const read = comparisonSeen(new Eyes(state, ctx), proposal);
    // One already drawn on is a determination's own, and one of a project they did not join is not theirs to decide.
    if (read === null || read.row.drawn_by !== null || positionRefused(state, ctx, read.held.project) !== null)
      return refuse("comparison_unknown");
    const at = state.instant();
    runIn(tx, sql`UPDATE ${COMPARISON} SET aside_by = ${ctx.caller}, aside_at = ${at} WHERE proposal = ${proposal}`);
    runIn(tx, sql`UPDATE ${COMPARISON_WORDS} SET reason = ${reason} WHERE proposal = ${proposal}`);
    return accept({ proposal, by: ctx.caller, at, reason });
  });
}

// ---- what a conflict gives one to start from ----

// canon:537qee — Obligation against act is routed to the determination
// canon:nh6ewp — The published form of an obligation-against-act finding
export async function fromRun(
  state: DeterminationsState,
  ctx: CallContext,
  { question, standard }: { readonly question: string; readonly standard: SideName },
): Answer<{ readonly requires: SideShown; readonly did: SideShown }, C.NotAContradiction> {
  const conflict = await contradictionOf(state.given.contradictions, ctx, question as Id<string>);
  if (conflict === null) return refuse("not_a_contradiction");
  return accept({ requires: conflict[standard], did: conflict[standard === "a" ? "b" : "a"] });
}
