// What of a finding is to be looked at again, as members read it, and a member's record that they looked.
import { canonicalJson, type Id, type Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { arm } from "@civicsmith/kernel-scheduler";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { readFiling } from "@civicsmith/slice-docket";
import { type InquiryPage, type RestingLeg, restingOn, settleFlag } from "@civicsmith/slice-inquiry";
import { normOf } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { basesOf } from "./bearings.ts";
import { closedOn, closingId, isClosed } from "./causes.ts";
import { everyQuestion, isFinding, resting, standingOn, wait } from "./findings.ts";
import { keepLetters } from "./heard.ts";
import { type ActRefused, questionOpen } from "./hypotheses.ts";
import { newAct } from "./ids.ts";
import { SHOWN_MOST, TEXT_MAX, UNDERSTANDING_PAGE_MAX } from "./limits.ts";
import { looked } from "./noticed.ts";
import { type Answer, accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import { pageOf, readAfter } from "./positions.ts";
import { Eyes } from "./sight.ts";
import { actRefused, isSession, runIn, tell, UnderstandingState } from "./state.ts";
import { CLOSED, REEVALUATED } from "./tables.ts";
import { compared, json, limitOf, plain, textOrNull } from "./values.ts";
import { keepWords, wordingOf, written } from "./wording.ts";

// ---- what was closed ----

/** Whether the call may see what a cause was about. What is gone is seen by nobody, and that it went by whoever sees the
 *  leg that named it. */
function seesTarget(eyes: Eyes, question: string, { why, target }: C.Cause): boolean {
  if (eyes.target(target as LegTarget)) return true;
  const named = canonicalJson(plain(target));
  return (
    why === "gone" &&
    basesOf(eyes, question).some(({ legs }) =>
      legs.some((leg) => leg.seen && canonicalJson(plain(leg.target)) === named),
    )
  );
}
/** The norm that took the place of the one a cause is about, `null` for any other cause. No cause names it, and only
 *  whoever may see it is told of the cause. */
function laterOf({ state, ctx }: Eyes, { why, target }: C.Cause): string | null {
  if (why !== "norm_superseded" || target?.kind !== "standard") return null;
  const norm = normOf(state.given.norms, ctx, target.norm as Parameters<typeof normOf>[2]);
  return norm.ok ? norm.value.supersededBy : null;
}
/** Whether the call may still be told of a cause as it stood when a member closed it. */
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
async function seesClosed(eyes: Eyes, question: string, cause: C.Cause, later: string | null): Promise<boolean> {
  const { ctx, state } = eyes;
  if (cause.target !== null && !seesTarget(eyes, question, cause)) return false;
  switch (cause.why) {
    case "found_wrong":
    case "conflict_found":
      return heldAndVisible(state.given.record, ctx, cause.candidate).ok;
    case "found_wrong_unseen":
    case "conflict_found_unseen":
      return isSession(ctx) && eyes.takesPart(cause.project);
    case "contested":
      return (await looked(eyes, readFiling, { filing: cause.filing })) !== null;
    case "record_flagged":
      return eyes.held(cause.event.source);
    case "norm_superseded":
      return later !== null && eyes.thing(later);
    default:
      return true;
  }
}
/** A cause as it stood, with why a side was found wrong as that is still held. */
async function withReason(eyes: Eyes, cause: C.Cause): Promise<C.Cause> {
  if (cause.why !== "found_wrong") return cause;
  const resolved = (await looked(eyes, readCandidate, { candidate: cause.candidate }))?.resolved ?? null;
  return { ...cause, reason: resolved?.kind === "corrected" ? resolved.reason : null };
}
type Act = { readonly act: string; readonly by: Actor; readonly at: Instant; readonly causes: readonly C.Cause[] };
/** Every re-evaluation of a question that the call may see, the newest first. One that closed anything the call may not
 *  be told of is left out whole, since its note may speak of it. */
export async function closingsOn(eyes: Eyes, question: string): Promise<readonly Act[]> {
  const { state } = eyes;
  const all: Act[] = [];
  for (const row of state.rows(sql`SELECT * FROM ${REEVALUATED} WHERE question = ${question} ORDER BY n DESC`)) {
    const act = String(row.act);
    const closed = state
      .rows(sql`SELECT stood, later FROM ${CLOSED} WHERE act = ${act} ORDER BY cause`)
      .map(({ stood, later }) => ({ cause: json<C.Cause>(stood), later: textOrNull(later) }));
    const causes = closed.map(({ cause }) => cause);
    let isSeen = true;
    for (const { cause, later } of closed) isSeen = isSeen && (await seesClosed(eyes, question, cause, later));
    if (isSeen) all.push({ act, by: String(row.by_actor) as Actor, at: String(row.at) as Instant, causes });
  }
  return all;
}

// ---- the reads ----

// canon:d2jny2 — Re-evaluate findings when what they rest on changes
export async function ofRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly question: string },
): Answer<C.Reevaluation & { readonly closed: readonly C.CauseClosed[] }, "question_unknown" | "question_divided"> {
  const eyes = new Eyes(state, ctx);
  const question = questionOpen(eyes, args.question);
  if (!question.ok) return question;
  const standing = await standingOn(eyes, question.value as Id<"INQ">);
  if (standing === null) return refuse("question_unknown");
  const closed: C.CauseClosed[] = [];
  for (const { act, by, at, causes } of await closingsOn(eyes, question.value))
    for (const cause of causes.slice(0, SHOWN_MOST - closed.length))
      closed.push({ cause: await withReason(eyes, cause), by, at, note: written(state, act, "note") });
  return accept({ ...standing.shown, closed });
}

export async function causesOn(
  understanding: C.Understanding,
  ctx: CallContext,
  id: Id<string>,
  version: string | null,
): Promise<Judged<C.Reevaluation, "question_unknown" | "question_divided">> {
  const eyes = new Eyes(UnderstandingState.of(understanding), ctx);
  const question = questionOpen(eyes, id);
  if (!question.ok) return question;
  const standing = await standingOn(eyes, question.value as Id<"INQ">, { version });
  return standing === null ? refuse("question_unknown") : accept(standing.shown);
}

type Order = readonly [string | null, string];
/** The newest move first, a finding with a cause of no known date, or with something unread alone, before all. */
const orderOf = ({ question, causes }: C.Reevaluation): Order => [causes[0]?.since ?? null, question];
const inOrder = ([a, x]: Order, [b, y]: Order): number => {
  if (a === null || b === null) return compared(a === null ? 0 : 1, b === null ? 0 : 1) || compared(x, y);
  return Date.parse(b) - Date.parse(a) || compared(x, y);
};

// canon:aqdamk — A dependent the viewer may not see is withheld whole and not counted
export async function listRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly project: string | null; readonly after: string | null; readonly limit: number },
): Answer<C.UnderstandingPage<C.Reevaluation>, "project_absent" | C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const { project } = args;
  if (project !== null && !eyes.learnsOf(project)) return refuse("project_absent");
  const list = ["reevaluations", project];
  const from = readAfter<Order>(state, list, args.after);
  if (!from.ok) return from;
  const all: C.Reevaluation[] = [];
  for (const id of everyQuestion(state)) {
    const question = eyes.question(id);
    if (question === null || question.state === "divided" || !isFinding(eyes, question)) continue;
    if (project !== null && !eyes.drawings(id).some((one) => one.project === project)) continue;
    const shown = (await standingOn(eyes, question.id))?.shown;
    if (shown !== undefined && shown.causes.length + shown.unread.length > 0) all.push(shown);
  }
  const rest = all
    .filter((one) => from.value === null || inOrder(orderOf(one), from.value) > 0)
    .sort((a, b) => inOrder(orderOf(a), orderOf(b)));
  const most = limitOf(args.limit, UNDERSTANDING_PAGE_MAX);
  return accept(
    await pageOf(
      state,
      list,
      rest,
      most,
      (one) => plain(orderOf(one)),
      (one) => one,
    ),
  );
}

/** The ids by which what a leg names is asked for. */
export function idsOf(target: LegTarget): readonly string[] {
  switch (target.kind) {
    case "content":
      return [target.document];
    case "inquiry":
      return [target.inquiry];
    case "published_case":
      return [target.case, target.finding];
    case "imported_finding":
      return [target.imported, target.finding];
    case "standard":
      return [target.norm];
    case "calculation":
      return [target.calculation];
    case "occurrence":
      return [target.obligation];
    case "derived_connection":
      return [target.id, target.from, target.to];
  }
}
export async function reachedRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly target: string; readonly after: string | null; readonly limit: number },
): Answer<C.UnderstandingPage<C.Reevaluation>, C.PositionMalformed> {
  const eyes = new Eyes(state, ctx);
  const list = ["reached", args.target];
  const from = readAfter<string>(state, list, args.after);
  if (!from.ok) return from;
  const legs: RestingLeg[] = [];
  for (let after: string | null = null; ; ) {
    const page: InquiryPage<RestingLeg> | null = await looked(eyes, restingOn, { on: args.target, after, limit: 200 });
    if (page === null) break;
    legs.push(...page.items);
    after = page.next;
    if (after === null) break;
  }
  const questions = [...new Set(legs.filter(({ live }) => live).map(({ question }) => question))].sort();
  const page = await pageOf(
    state,
    list,
    questions.filter((question) => question > (from.value ?? "")),
    limitOf(args.limit, UNDERSTANDING_PAGE_MAX),
    (question) => question,
    async (id) => {
      const question = eyes.question(id);
      if (question === null || question.state === "divided") return null;
      const shown = (await standingOn(eyes, question.id))?.shown;
      if (shown === undefined) return null;
      const isOf = (target: unknown) => target !== null && idsOf(target as LegTarget).includes(args.target);
      return {
        question: shown.question,
        causes: shown.causes.filter(({ target }) => isOf(target)),
        unread: shown.unread.filter(({ target }) => isOf(target)),
      };
    },
  );
  return accept(page);
}

// ---- recording that somebody looked ----

// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
// canon:a7tmjt — The flag is cleared only by a recorded re-evaluation
// canon:rmtb4v — Silence is earned, and only a member re-points a reference
export async function recordRun(
  state: UnderstandingState,
  ctx: CallContext,
  args: { readonly question: string; readonly causes: readonly string[]; readonly note: C.Wording },
): Answer<
  { readonly closed: readonly C.CauseId[] },
  ActRefused | "question_unknown" | "question_divided" | C.CauseUnknown | C.TextMalformed
> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const eyes = new Eyes(state, ctx);
  const question = questionOpen(eyes, args.question);
  if (!question.ok) return question;
  const id = question.value as Id<"INQ">;
  const standing = await standingOn(eyes, id);
  const open = new Map(standing?.shown.causes.map((one): [string, C.Cause] => [one.cause, one]));
  const named = [...new Set(args.causes)];
  const unknown = named.filter((cause) => !open.has(cause));
  if (unknown.length > 0) return refuseOf("cause_unknown", unknown);
  const note = wordingOf(args.note, TEXT_MAX.reason);
  if (note === null) return refuse("text_malformed");
  // The record's flag is judged as the whole record has it, since an event this member may not see still holds it.
  const whole = await standingOn(eyes.whole, id);
  const done = state.transact(ctx, (tx): Awaited<ReturnType<typeof recordRun>> => {
    const again = questionOpen(new Eyes(state, ctx), id);
    if (!again.ok) return again;
    const now = closedOn(eyes, id);
    const since = named.filter((cause) => standing !== null && isClosed(standing.looked, now, cause));
    if (since.length > 0) return refuseOf("cause_unknown", since);
    const act = newAct(state);
    runIn(
      tx,
      sql`INSERT INTO ${REEVALUATED} (act, question, by_actor, at) VALUES (${act}, ${id}, ${ctx.caller}, ${state.instant()})`,
    );
    for (const name of named) {
      const cause = open.get(name) as C.Cause;
      const closing = standing === null ? name : closingId(standing.looked, name);
      const target = cause.target as LegTarget | null;
      // Why a side was found wrong is another package's to keep, and to expunge, so it is not copied here.
      const stood = cause.why === "found_wrong" ? { ...cause, reason: null } : cause;
      const document = target?.kind === "content" ? target.document : null;
      runIn(
        tx,
        sql`INSERT INTO ${CLOSED} (act, question, cause, document, later, stood) VALUES (${act}, ${id}, ${closing}, ${document}, ${laterOf(eyes, cause)}, ${canonicalJson(plain(stood))})`,
      );
    }
    keepLetters(tx, standing?.looked.letters ?? []);
    keepWords(tx, { act, field: "note", kind: "reevaluation", thing: id, bundle: id }, note);
    tell(state, tx, { did: "reevaluated", by: ctx.caller, question: id });
    const flag = whole?.looked.flag ?? null;
    const closed = closedOn(eyes, id);
    const isAnswered = (causes: readonly string[]) =>
      causes.length > 0 && causes.every((cause) => whole !== null && isClosed(whole.looked, closed, cause));
    if (flag?.answeredBy.every(isAnswered)) {
      const settled = settleFlag(state.given.inquiries, tx, ctx, id, flag.stamp, act);
      // Another event came under the flag meanwhile: it stands, and is answered with that one.
      if (!settled.ok && settled.code !== "flag_moved")
        throw new TypeError(`understanding: a flag could not be settled (${settled.code})`);
    }
    // Somebody has acted on this question now, so what rests on it is told where it reads weaker.
    wait(state, tx, resting(tx, id));
    return accept({ closed: named as readonly string[] as readonly C.CauseId[] });
  });
  if (done.ok) await arm(state.given.scheduler);
  return done;
}
