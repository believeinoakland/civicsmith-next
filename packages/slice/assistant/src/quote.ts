// What a run would take, shown to its member before anything is sent, and what they give back of it to start it. The
// quote is stored nowhere: what was shown goes along in `shown`, and is held against how things stand as it comes back.
import { BOUNDS, type Bounds } from "@civicsmith/fleet-agent";
import type { AiPart } from "@civicsmith/found-ai-gate";
import { compareDecimals, parseDecimal } from "@civicsmith/found-calc";
import type { ProjectId } from "@civicsmith/kernel-authority";
import { canonicalJson, type JsonValue, parseInstant } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type RefusalFact } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { AccountOwner } from "@civicsmith/slice-ai-accounts";
import type { Estimate, Recipient } from "@civicsmith/slice-ai-catalog";
import { type ActEstimate, myAi } from "@civicsmith/slice-ai-use";
import { PART_USES } from "@civicsmith/slice-run-kinds";
import type * as C from "../contract.ts";
import { boundsOf, type Judged, judged, type Refused } from "./asking.ts";
import { openRunsOf } from "./begin.ts";
import { type Choice, NOT_ESTIMATED, samePayer, toEstimate, tried, useAsked, type Weighed } from "./choosing.ts";
import { ASSISTANT_LIMITS, look } from "./declare.ts";
import { owner, parseAsked } from "./parsing.ts";
import { type Run, runAt, usesOf } from "./runs.ts";
import type { State } from "./state.ts";
import { RUN } from "./tables.ts";
import { isOffered, toolsOf } from "./tools.ts";
import { accept, type Check, fields, listOf, number, orNull, refuse, text, written } from "./values.ts";

const HOUR = 60 * 60_000;

/** The high end of an estimate, or `null` where there is none yet. */
type High = {
  readonly calls: number;
  readonly tokens: number | null;
  readonly money: readonly { readonly amount: string; readonly currency: string }[];
};
/** What was shown: of the account and the estimate, what could be told then. */
type Shown = {
  readonly name: string;
  readonly at: string;
  readonly asked: string;
  readonly part: AiPart;
  readonly bounds: Bounds;
  readonly leavesOut: number;
  readonly payer: AccountOwner | null;
  readonly recipient: Recipient | null;
  readonly high: High | null;
};
const isShown = fields({
  name: text,
  at: text,
  asked: text,
  part: text,
  bounds: fields(Object.fromEntries(BOUNDS.map((bound) => [bound, number]))),
  leavesOut: number,
  payer: orNull(owner),
  recipient: orNull(fields({ provider: text, host: text })),
  high: orNull(
    fields({
      calls: number,
      tokens: orNull(number),
      money: listOf(fields({ amount: text, currency: text })) satisfies Check,
    }),
  ),
});
/** Reads what was shown, or `null` for what no quote gave. */
export function shownFrom(given: string): Shown | null {
  let read: unknown;
  try {
    read = JSON.parse(given);
  } catch {
    return null;
  }
  return isShown(read) && parseInstant((read as Shown).at).ok ? (read as Shown) : null;
}

const highOf = (estimate: Estimate): High | null =>
  estimate.known
    ? {
        calls: estimate.calls.high,
        tokens: estimate.tokens?.high ?? null,
        money: estimate.money.map(({ high }) => ({ amount: high.amount, currency: high.currency })),
      }
    : null;
/** Whether an estimate goes past what was shown: in calls, in tokens or in the money of any currency, one that was not
 *  told of then among them. */
function isAbove(now: High | null, shown: High | null): boolean {
  if (now === null) return false;
  if (shown === null) return true;
  const more = (a: number | null, b: number | null) => a !== null && (b === null || a > b);
  return (
    more(now.calls, shown.calls) ||
    more(now.tokens, shown.tokens) ||
    now.money.some(({ amount, currency }) => {
      const was = parseDecimal(shown.money.find((one) => one.currency === currency)?.amount ?? "");
      const is = parseDecimal(amount);
      return was === null || is === null || compareDecimals(is, was) > 0;
    })
  );
}

/** The digest of what is asked, in one canonical text, with the bounds as they come out. */
export const digestOf = (
  state: State,
  { over, asked, remakes }: Pick<C.AssistantAsked, "over" | "asked" | "remakes">,
  bounds: Bounds,
): string => state.digest("asked", canonicalJson({ over, asked, remakes, bounds } as unknown as JsonValue));

/** How things stand for what is asked: who would serve it now, and what it is estimated to take. */
export type Offered = {
  readonly choice: Choice;
  readonly takes: ActEstimate;
  readonly high: High | null;
};
/** Asks what would serve a run's first step and what the whole would take. Nothing is held for it. */
// canon:qg3bg3 — An estimate is shown before an AI act and the actual cost after
export async function offered(
  state: State,
  ctx: CallContext,
  run: Weighed,
  bounds: Bounds,
  agreed: readonly AccountOwner[],
): Promise<Offered> {
  const at = { act: state.drawn(), present: true, agreed, instead: null, room: bounds };
  const choice = await tried(state, ctx, useAsked(run, at));
  const takes = await state.given.accounts.estimate(ctx, [toEstimate(run, at, bounds)]);
  return { choice, takes, high: highOf(takes.estimate) };
}
/** Why a run would not start by a choice. One whose provider is down starts all the same, and waits: its member is
 *  told so at once and is offered what else may serve it. */
// canon:236385 — A member waiting on a provider that is down is told at once and offered the choices
export const notServed = (choice: Choice): Extract<Choice, { readonly ok: false }> | null =>
  choice.ok || choice.code === "provider_down" ? null : choice;

/** What an act tells of a choice refused: the code, and from when the same may be asked again, where that is known. The
 *  rest is told by the quote. */
export const unserved = ({ code, detail: { until, leaves } }: Extract<Choice, { readonly ok: false }>) => {
  const from = until ?? leaves?.ends;
  return from === undefined ? refuse(code) : refuse(code, { askAgain: from });
};

const payerOf = (choice: Choice) => (choice.ok ? choice.chosen.payer : (choice.detail.payer ?? null));
const recipientOf = (choice: Choice) => (choice.ok ? choice.chosen.recipient : (choice.detail.recipient ?? null));

/** What of what was shown is another now, each by its code; none where it all still stands. */
export function changedSince(
  state: State,
  shown: Shown,
  asked: string,
  now: Pick<Judged, "part" | "bounds" | "leavesOut">,
  offer: Offered,
): readonly RefusalFact[] {
  const down = !offer.choice.ok;
  const payer = payerOf(offer.choice);
  const recipient = recipientOf(offer.choice);
  const sameRecipient =
    recipient === null
      ? down || shown.recipient === null
      : recipient.provider === shown.recipient?.provider && recipient.host === shown.recipient.host;
  const passed = state.now() - Date.parse(shown.at);
  const changed: readonly (readonly [string, boolean])[] = [
    ["asked", shown.asked !== asked],
    ["part", shown.part !== now.part],
    ["bounds", BOUNDS.some((bound) => shown.bounds[bound] !== now.bounds[bound])],
    ["turns_left_out", shown.leavesOut !== now.leavesOut],
    ["payer", !(down && payer === null) && !samePayer(payer, shown.payer)],
    ["recipient", !sameRecipient],
    ["estimate", isAbove(offer.high, shown.high)],
    ["hour_passed", passed > HOUR || passed < 0],
  ];
  return changed.filter(([, is]) => is).map(([code]) => ({ name: "changed", code }));
}

/** Whether this copy has a worker to run it. One that can't be reached now is no reason not to start. */
// canon:s185ka — Without the assistant's worker, the assistant says the capability is unavailable
export async function unavailable(state: State): Promise<Refused | null> {
  const version = await state.given.agent.version();
  return !version.ok && version.code === "worker_absent" ? { code: "assistant_unavailable" } : null;
}
/** Whether a member has as many runs open as they may. */
export const tooMany = (state: State, member: string): Refused | null =>
  openRunsOf(state, member) < ASSISTANT_LIMITS.open
    ? null
    : { code: "runs_over", facts: [{ name: "bound", value: ASSISTANT_LIMITS.open }] };

/** The caller's own run of a request, that waits for them to see what it would take. */
export function handedOver(state: State, ctx: CallContext, request: string): Run | null {
  const [row] = state.rows(
    sql`SELECT n FROM ${RUN} WHERE request = ${request} AND member = ${ctx.caller} AND ended_at IS NULL ORDER BY n DESC LIMIT 1`,
  );
  const run = row === undefined ? null : runAt(state, Number(row.n));
  return run?.work?.state === "waiting" && run.work.wait?.for === "estimate" ? run : null;
}

/** What is asked for of a request that was handed over: its run is there already, and says what it is. */
function judgedRequest(state: State, ctx: CallContext, asked: C.AssistantAsked, request: string): [Judged, Run | null] {
  const run = handedOver(state, ctx, request);
  const part = run?.part ?? "ask";
  const { bounds, refused } = boundsOf(part, asked.bounds);
  const elsewhere =
    run !== null &&
    (asked.remakes !== null ||
      asked.over.kind !== run.over.kind ||
      asked.over.item !== (run.over.kind === "record" ? null : run.over.item));
  return [
    {
      openedBy: "request",
      part,
      uses: run === null ? PART_USES[part] : usesOf(state, run),
      over: run?.over ?? { kind: "record" },
      bounds,
      asked: asked.asked,
      job: null,
      leavesOut: 0,
      step: null,
      refused: run === null ? { code: "request_absent" } : elsewhere ? { code: "asked_elsewhere" } : refused,
    },
    run,
  ];
}

export const quoteRun: typeof C.quoteRun = look("quote_run", parseAsked);
export async function quoted(state: State, ctx: CallContext, args: C.AssistantAsked) {
  if (ctx.session === null || ctx.away) return refuse("not_a_session");
  const { asked } = args;
  const [is, waiting] =
    asked.is === "request"
      ? judgedRequest(state, ctx, args, asked.request)
      : ([judged(state, ctx, { ...args, asked }), null] as const);
  const project = is.over.kind === "project" ? is.over.item : null;
  // What can't be asked for is asked of no account, since nobody could say what it would take.
  const offer: Offered =
    is.refused !== null
      ? { choice: { ok: false, code: "no_account", detail: {} }, takes: NOT_ESTIMATED, high: null }
      : await offered(state, ctx, { ...is, member: ctx.caller, project, replyIn: null }, is.bounds, args.agreed);
  const { choice } = offer;
  const refusal = notServed(choice);
  const why = is.refused ?? (await unavailable(state)) ?? (waiting === null ? tooMany(state, ctx.caller) : null);
  const cannot: C.RunQuoted["cannot"] =
    why !== null
      ? { code: why.code, detail: null }
      : refusal === null
        ? null
        : { code: refusal.code, detail: refusal.detail };
  let serves: C.RunQuoted["serves"] = null;
  if (is.refused === null && choice.ok) {
    const page = await call(state.given.ops, ctx, myAi, { project: project as ProjectId | null });
    const account = page.ok ? page.value.paying.find((one) => one.account === choice.chosen.account) : undefined;
    if (account !== undefined) serves = { account, ai: choice.chosen.ai };
  }
  const shown: Shown = {
    name: state.drawn(),
    at: state.instant(),
    asked: digestOf(state, args, is.bounds),
    part: is.part,
    bounds: is.bounds,
    leavesOut: is.leavesOut,
    payer: is.refused === null ? payerOf(choice) : null,
    recipient: is.refused === null ? recipientOf(choice) : null,
    high: offer.high,
  };
  // A use that no tool serves here is nothing that the run may do; one handed over has what its work needs besides.
  const given = waiting === null ? state.given.tools.filter(isOffered(is.part)) : toolsOf(state, waiting);
  const served = new Set(given.map((tool) => tool.use));
  const { code, detail } = choice.ok ? { code: null, detail: null } : choice;
  return accept({
    part: is.part,
    uses: waiting === null ? is.uses.filter((use) => served.has(use)) : [...served],
    bounds: is.bounds,
    serves,
    takes: offer.takes,
    // No run asks a stronger AI yet: this is told with the first that does (`AssistantStart.stronger`).
    most: null,
    recipientToTell: code === "recipient_not_told" ? (detail?.recipient ?? null) : null,
    leavesOut: is.leavesOut,
    cannot,
    shown: written(shown) as C.QuoteShown,
  });
}
