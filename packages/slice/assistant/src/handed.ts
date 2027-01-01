// Runs for work that a package asks for: one a member hands over, which waits until they saw what it would take; and
// those that begin as a member records a reply, for options on each plan it reaches. Beside these no act starts one.
// canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
import type { Id, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, RunId } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { parseWorkRequestId, type WorkRequest, type WorkRequestId } from "@civicsmith/kernel-work";
import type { UseAsked } from "@civicsmith/slice-ai-use";
import { questionOf } from "@civicsmith/slice-inquiry";
import type { ReplyRuns } from "@civicsmith/slice-plan-replies";
import { gate } from "@civicsmith/slice-project-stances";
import type { RunOver, WorkTaken } from "@civicsmith/slice-run-kinds";
import type * as C from "../contract.ts";
import { boundsOf, overWrong, runMayRead } from "./asking.ts";
import { mayBeTold } from "./carried.ts";
import { toEstimate, tried, useAsked } from "./choosing.ts";
import { look } from "./declare.ts";
import { parseRequest } from "./parsing.ts";
import { tooMany, unavailable } from "./quote.ts";
import { type Run, runAt, runKept } from "./runs.ts";
import { opens } from "./starting.ts";
import { once, requestOf, State } from "./state.ts";
import { RUN, WORK } from "./tables.ts";
import { accept, isObject, type Json, orNothing, refuse } from "./values.ts";
import { wordsOf } from "./words.ts";

/** What opening a run for a request comes to, however it was asked for. */
type Started = Awaited<ReturnType<ReplyRuns["start"]>>;
const foreign = (code: string) => code as ForeignCode;
const takenAs = (state: State, kind: string): WorkTaken | null =>
  state.given.takes.find((one) => one.kind.name === kind) ?? null;

/** The run a request has: the latest of this member's, ended or not. One cut short as it was opened is none: it did
 *  nothing, and another takes it up. */
const keptFor = (state: State, ctx: CallContext, request: string): RunId | null =>
  orNothing(
    state.rows(
      sql`SELECT r.run FROM ${RUN} r LEFT JOIN ${WORK} w ON w.n = r.n WHERE r.request = ${request} AND r.member = ${ctx.caller} AND r.run IS NOT NULL AND r.cut_short = 0 AND coalesce(w.state, 'ended') != 'opening' ORDER BY r.n DESC LIMIT 1`,
    )[0]?.run,
    String,
  ) as RunId | null;
/** That run while it has not ended. */
const goesOn = (state: State, ctx: CallContext, request: string): Run | null => {
  const has = keptFor(state, ctx, request);
  const run = has === null ? null : runKept(state, has);
  return run === null || run.end !== null ? null : run;
};

/** What a request is worked on over: the question or the project it concerns, by itself or as the project whose work it
 *  is, and else the record. A question kept to projects is worked on over one of them, that the member has joined if
 *  there is one, since no run over it alone could read it. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
function overFor(state: State, ctx: CallContext, subject: Id<string> | null): RunOver {
  if (subject === null) return { kind: "record" };
  const { given } = state;
  const project = (item: Id<string>) => ({ kind: "project", item }) as RunOver;
  const question = questionOf(given.inquiries, ctx, subject);
  if (question.ok) {
    const limitedTo = question.value.limitedTo ?? [];
    const isJoined = (one: Id<string>) => ["joined", "owner"].includes(given.position(ctx, one) ?? "");
    const within = limitedTo.find(isJoined) ?? limitedTo[0];
    return within === undefined ? { kind: "question", item: question.value.id } : project(within);
  }
  const letIn = gate(given.stances, ctx, subject);
  if (letIn.ok) return project(letIn.value.project);
  const concerned = given.concerns(ctx, subject);
  return concerned === null || concerned.project === null ? { kind: "record" } : project(concerned.project);
}

type Judged = Pick<C.RequestJudged, "refused"> & { readonly work: WorkTaken | null; readonly over: RunOver };
/** Judges whether a run may be opened for a request, for the route and for whoever asks beforehand. It keeps nothing. */
async function judged(
  state: State,
  ctx: CallContext,
  request: C.RequestToJudge,
  worker: () => ReturnType<typeof unavailable>,
): Promise<Judged> {
  const work = takenAs(state, request.kind);
  if (work === null) return { work, over: { kind: "record" }, refused: "request_absent" };
  const over = overFor(state, ctx, request.subject);
  const is = (refused: C.RequestJudged["refused"]): Judged => ({ work, over, refused });
  // First, since what else is refused would tell of a project its member can't see.
  // canon:m8v6tg — A refusal never names a project the caller cannot see
  const wrong = overWrong(state, ctx, over);
  if (wrong !== null) return is(wrong.code);
  // Asked each time, before anything of the request is kept or told.
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  if ("id" in request && !(await state.given.mayHandOver(ctx, request, over.kind === "project" ? over.item : null)))
    return is("request_absent");
  // canon:hjk254 — The assistant never reads material under a keep-away limit
  if ("id" in request && !mayBeTold(state, ctx, over, work, request.ask as Json)) return is("request_absent");
  const kept = state.given.materialForAi(over.kind === "project" ? [over.item] : []);
  if (!kept.ok) return is(foreign(kept.code));
  // Else its AI would be paid for work on what it never sees.
  if (request.subject !== null && !runMayRead(state, ctx, over, request.subject)) return is("request_absent");
  return is(((await worker()) ?? tooMany(state, ctx.caller))?.code ?? null);
}
const isMembers = (ctx: CallContext) => ctx.class === "interface" && ctx.session !== null && !ctx.away;

export const assistantRoute: typeof C.assistantRoute = (assistant) => {
  const state = State.of(assistant);
  return {
    route: "assistant",
    take: async (ctx, request) => {
      if (!isMembers(ctx)) return refuse(foreign("not_a_session"));
      const run = await once<Started>(state, requestOf(ctx.caller, request.id), async () => {
        // One that has ended stays as it is, with what it proposed, and this press opens another.
        const has = goesOn(state, ctx, request.id)?.run ?? null;
        if (has !== null) return accept(has);
        const { work, over, refused } = await judged(state, ctx, request, () => unavailable(state));
        if (work === null || refused !== null) return refuse(foreign(refused ?? "request_absent"));
        const opened = await opens(state, ctx, {
          openedBy: "request",
          part: work.part,
          over,
          bounds: boundsOf(work.part, null).bounds,
          step: null,
          agreed: [],
          replyIn: null,
          words: { asked: { is: "request", request: request.id }, given: request as unknown as JsonValue },
          job: null,
          shown: null,
          request: request.id,
          work,
          remakes: null,
          then: "handed_over",
        });
        return opened.ok ? opened : refuse(foreign(opened.code));
      });
      return run.ok ? accept(true) : refuse(foreign(run.code));
    },
  };
};

export const requestJudge: typeof C.requestJudge = (assistant) => {
  const state = State.of(assistant);
  return (ctx) => {
    let worker: ReturnType<typeof unavailable> | null = null;
    return async (request) => {
      if (!isMembers(ctx)) return { part: null, project: null, refused: foreign("not_a_session") };
      const has = "id" in request ? goesOn(state, ctx, request.id) : null;
      if (has !== null) return { part: has.part, project: has.project, refused: null };
      const { work, over, refused } = await judged(state, ctx, request, () => {
        worker ??= unavailable(state);
        return worker;
      });
      const seen = over.kind === "project" && refused !== "subject_absent" ? over.item : null;
      return { part: work?.part ?? null, project: seen, refused };
    };
  };
};

export const runOfRequest: typeof C.runOfRequest = look("run_of_request", parseRequest);
export async function ofRequest(state: State, ctx: CallContext, { request }: { readonly request: string }) {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  const named = parseWorkRequestId(request);
  if (!named.ok) return refuse("request_absent");
  return accept({ run: keptFor(state, ctx, named.value), request: named.value });
}

// ---- as a reply is recorded ----

/** Whether a run for options for a plan has begun, whoever started it and however, and has not ended: one that still
 *  waits for its member to accept what it would take has not, nor one that a stop cut short as it was opened. The plan
 *  is named by what the run was asked, which is held as long as the run goes on. */
function isGoing(state: State, plan: string): boolean {
  const { replies } = state.given;
  if (replies === null) return false;
  return state
    .rows(sql`SELECT r.n FROM ${RUN} r JOIN ${WORK} w ON w.n = r.n WHERE r.work_kind = ${replies.name}`)
    .some(({ n }) => {
      const run = runAt(state, Number(n));
      const work = run?.work ?? null;
      if (run === null || work === null || work.wait?.for === "estimate") return false;
      if (work.state === "opening" && (work.replyIn === null || !state.opening.has(run.n))) return false;
      const given = wordsOf(state, run, 1, "asked")?.given ?? null;
      const ask = isObject(given) ? given.ask : null;
      return isObject(ask) && ask.plan === plan;
    });
}

/** What a run for options is asked for as: work of its kind, paid for by the account of the action's project. */
// canon:gnxwr1 — Only a joined member starts a planning run, for one plan at a time, and it never starts on its own
// canon:g9q390 — When a response arrives: a deterministic re-examination, with the assistant's proposals labeled
function replying(state: State, ctx: CallContext, project: Id<string> | null) {
  const { replies } = state.given;
  const work = replies === null ? null : takenAs(state, replies.name);
  if (work === null) return null;
  const { bounds } = boundsOf(work.part, null);
  const run = {
    openedBy: "request",
    part: work.part,
    member: ctx.caller,
    project: null,
    replyIn: { project },
    job: null,
  } as const;
  const at = { act: state.drawn(), present: true, agreed: [], instead: null, room: bounds } as const;
  const first: UseAsked = useAsked(run, at);
  return { work, bounds, first, whole: toEstimate(run, at, bounds) };
}

export const replyRuns: typeof C.replyRuns = (assistant) => {
  const state = State.of(assistant);
  const { given } = state;
  const on: ReplyRuns["on"] = async (ctx, project) => {
    const asked = isMembers(ctx) ? replying(state, ctx, project) : null;
    if (asked === null) return false;
    const { notServed } = await given.accounts.estimate(ctx, [asked.whole]);
    // With no account there is no owner who switched them on.
    return !notServed.some(({ code }) => code === "use_switched_off" || code === "no_account");
  };
  const stands: ReplyRuns["stands"] = async (ctx, plan) => {
    if (!isMembers(ctx)) return foreign("not_a_session");
    if (isGoing(state, plan)) return "run_going";
    const concerned = given.concerns(ctx, plan);
    if (concerned === null) return foreign("subject_absent");
    const kept = given.materialForAi([
      ...(concerned.project === null ? [] : [concerned.project]),
      ...concerned.limitedTo,
    ]);
    return kept.ok ? "ready" : foreign(kept.code);
  };
  return {
    on,
    stands,
    takes: async (ctx, project, plans) => {
      if (!isMembers(ctx)) return refuse(foreign("not_a_session"));
      const asked = replying(state, ctx, project);
      if (asked === null) return refuse(foreign("request_absent"));
      return accept(
        await given.accounts.estimate(
          ctx,
          plans.map(() => asked.whole),
        ),
      );
    },
    start: async (ctx, project, request) => {
      if (!isMembers(ctx)) return refuse(foreign("not_a_session"));
      return once<Started>(state, requestOf(ctx.caller, request.id), async () => {
        // A reply starts one run for its request, once: another, when that has ended, is the member's to start.
        const kept = keptFor(state, ctx, request.id);
        if (kept !== null) return accept(kept);
        const asked = replying(state, ctx, project);
        if (asked === null) return refuse(foreign("request_absent"));
        if (!(await on(ctx, project))) return refuse("reply_runs_off");
        const { plan } = request.ask;
        const ready = await stands(ctx, plan as Id<"PLAN">);
        if (ready !== "ready") return refuse(ready);
        const absent = await unavailable(state);
        if (absent !== null) return refuse(foreign(absent.code));
        const choice = await tried(state, ctx, asked.first);
        if (!choice.ok) return refuse(foreign(choice.code));
        const concerned = given.concerns(ctx, plan as Id<string>);
        if (concerned === null) return refuse(foreign("subject_absent"));
        const over: RunOver =
          concerned.project === null ? { kind: "record" } : { kind: "project", item: concerned.project };
        if (!mayBeTold(state, ctx, over, asked.work, request.ask as Json)) return refuse(foreign("request_absent"));
        const { kind } = asked.work;
        const whole: WorkRequest = {
          id: request.id as WorkRequestId,
          kind: kind.name,
          receiver: kind.receiver.name,
          ask: request.ask,
          subject: plan as Id<string>,
        };
        const opened = await opens(state, ctx, {
          openedBy: "request",
          part: asked.work.part,
          over,
          bounds: asked.bounds,
          step: null,
          agreed: [],
          replyIn: { project },
          words: { asked: { is: "request", request: request.id }, given: whole as unknown as JsonValue },
          job: null,
          shown: null,
          request: request.id,
          work: asked.work,
          remakes: null,
          then: "opened",
          // Of two replies at one moment one opens the run.
          unless: () => (isGoing(state, plan) ? foreign("run_going") : null),
        });
        return opened.ok ? opened : refuse(foreign(opened.code));
      });
    },
  };
};
