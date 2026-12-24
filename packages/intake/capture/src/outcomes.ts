// What a capture of an address came to, as its caller is told and as the log of looks records it.
import type { FetchRefusal, NextStep, Tried } from "@civicsmith/intake-fetch";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import {
  appendLook,
  carryLook,
  type LookAuthority,
  type LookChange,
  type LookedBy,
  type LookGiven,
  type LookRefused,
  type UnderLead,
} from "@civicsmith/slice-looks";
import type * as C from "../contract.ts";
import { CAPTURE_PACKAGE } from "./declare.ts";
import { told } from "./filing.ts";
import { arrivalsAt } from "./held.ts";
import { insert, remove, rowOf } from "./rows.ts";
import { cameBy, docRow, limitsOf } from "./sight.ts";
import { nextNumber, type State } from "./state.ts";
import { type ArrivalRow, LOOK_OWED, REQUEST, type RequestRow, type ServedKept, type UntoldLook } from "./tables.ts";
import { accept, must } from "./values.ts";

// ---- why nothing came ----

type Said = Omit<C.NotCaptured, "outcome" | "why">;
const NOTHING_SAID: Said = {
  reason: null,
  status: null,
  until: null,
  statedBytes: null,
  limitBytes: null,
  format: null,
  target: null,
  unprotected: null,
  tried: [],
  next: [],
};
/** Why nothing was captured, with what goes with that code, each thing that doesn't being `null`. */
export const notCaptured = (why: C.NotCaptured["why"], said: Partial<Said> = {}): C.NotCaptured => ({
  outcome: "not_captured",
  why,
  ...NOTHING_SAID,
  ...said,
});
/** The one route by which something came that is not taken after all, for what this package judges and fetch did not. A
 *  code that fetch has no word like is not told as another's: then no route is listed. */
export const triedOf = (
  served: Extract<ServedKept, { readonly answer: "served" }>,
  outcome: FetchRefusal["code"],
): readonly Tried[] => [{ route: served.through.route, outcome, at: served.observed.at }];
/** What helps where the source shows its page to a member and not to the system, the lightest first. */
// canon:sm9h8n — A refused source is explained in plain words, with what was tried and the one next step a member can take
export const BY_HAND: readonly NextStep[] = [{ step: "own_browser" }, { step: "upload" }];
export const BY_LOGIN: readonly NextStep[] = [{ step: "sign_in" }, ...BY_HAND];

// ---- what the caller is told ----

const DOING: Readonly<Record<RequestRow["step"], C.GoingOn["doing"]>> = {
  fetch: "fetching",
  keep: "keeping",
  render: "rendering",
  file: "keeping",
  parts: "fetching",
};
/** What a request came to so far that this call filed nothing for, as its own caller is answered. */
export function outcomeOf(state: State, ctx: CallContext, row: RequestRow): C.CaptureOutcome {
  if (row.document !== null) {
    const held = docRow(state, row.document);
    if (held !== null && held.capture !== null) {
      const { document, capture } = held;
      // Another call may have landed it, as the alarm does: the arrival is still the one this request made.
      const came = cameBy(state, document, row.request);
      if (came === null) throw new TypeError("capture: a request that brought a document has no arrival");
      const { arrival, at, receipt_at, confirmed } = came;
      return told(state, ctx, { document, arrival, capture, at, receipt: receipt_at !== null, confirmed });
    }
  }
  if (row.state === "refused" && row.refusal !== null && typeof row.refusal !== "string") return row.refusal;
  const waits = row.until_at !== null && Date.parse(row.until_at) > state.now();
  const doing = row.state === "needs_login" ? "needs_login" : waits ? "waiting" : DOING[row.step];
  const until = doing === "waiting" ? row.until_at : null;
  return { outcome: "going_on", request: row.request, doing, until, browser: row.browser };
}

// ---- the look ----

/** What was held at an address before a look: whether anything was, and the document last fetched from it. */
type HeldBefore = { readonly held: boolean; readonly latest: C.InformationId | null };
/** What the look recorded of a request found: the document and how it stands to what was held, or why there is none. */
type LookedAt =
  | { readonly found: C.InformationId; readonly change: LookChange }
  | { readonly found: null; readonly refusal: C.NotCaptured; readonly before: HeldBefore };

/** What the team holds at a request's address, asked before anything of this capture is written: whether it holds
 *  anything there, and the document last fetched from it in the same way. A copy that a member said was published there
 *  shows nothing of what the address served, and a limited one is told to nobody. */
export function heldThere(state: State, row: RequestRow, signedIn: boolean): HeldBefore {
  const open = [...arrivalsAt(state, row.address_norm), ...fromArchiveAt(state, row.address_norm)]
    .filter((one) => (docRow(state, one.document)?.capture ?? null) !== null && limitsOf(state, one.document) === null)
    .sort((a, b) => a.n - b.n);
  const latest = open.findLast((one) => one.came === "fetched" && one.signed_in === signedIn);
  return { held: open.length > 0, latest: latest?.document ?? null };
}
/** What came by the address of an archive's own copy. Such an arrival stands at the address the copy is of, among what
 *  that served itself and what other copies of it did, so the requests alone tell which came by this one. */
const fromArchiveAt = (state: State, norm: string): readonly ArrivalRow[] =>
  state
    .rows(sql`SELECT * FROM ${REQUEST} WHERE address_norm = ${norm} AND cut = 0 AND document IS NOT NULL`)
    .map((row) => rowOf(REQUEST, row))
    .flatMap((one) => (one.document === null ? [] : (cameBy(state, one.document, one.request) ?? [])))
    .filter((one) => one.route === "archive" && !one.cut && one.address_norm !== norm);

type Found = Pick<LookGiven, "state" | "governed" | "condition" | "change" | "result">;
const TEAMS_OWN: ReadonlySet<C.NotCaptured["why"]> = new Set(["host_held"]);
const code = (word: string): ForeignCode => word as ForeignCode;
/** What a refusal says of the address: that nothing is there, or that this look could not tell. */
// canon:cx8aw6 — The gap to Grade A is recorded, and a failed capture is recorded as attempted and unavailable
// canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
// canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
function foundNothing({ why, reason }: C.NotCaptured, before: HeldBefore): Found {
  if (why === "source_refused" && reason === "not_found")
    return {
      state: "looked_absent",
      governed: false,
      condition: null,
      change: before.latest === null ? null : "gone",
      result: null,
    };
  const condition =
    why === "source_failed"
      ? "source_unreachable"
      : why === "application_shell"
        ? "application_shell"
        : code(why === "source_refused" ? (reason ?? why) : why);
  return { state: "looked_indeterminate", governed: TEAMS_OWN.has(why), condition, change: null, result: null };
}
/** Under what a request looks: the capture itself, where a member asked for it there and then; else the request, the
 *  run or the act that asked. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
function authorityOf(row: RequestRow, document: C.InformationId | null): Exclude<LookAuthority, UnderLead> {
  if (row.asked_by === "act") {
    if (row.look === null) throw new TypeError("capture: an act's request states what it looks under");
    return row.look;
  }
  if (row.asked_by === "run") return { kind: "run", act: row.run as never };
  if (row.there !== true) return { kind: "request", act: row.request };
  return document === null ? { kind: "capture", document: null, project: row.project } : { kind: "capture", document };
}

/** Whether any of what was fetched came over an unprotected connection, as served or as it was rendered. */
export const cameUnprotected = (served: ServedKept | null): boolean | null =>
  served === null
    ? null
    : served.observed.unprotected || (served.answer === "served" && served.rendered?.unprotected === true);

/** The look a request made. Nothing in it names an address, a document or what was read but the fields that are for
 *  that. */
function lookOf(state: State, row: RequestRow, looked: LookedAt): LookGiven {
  const { served } = row;
  const refusal = looked.found === null ? looked.refusal : null;
  const capture = looked.found === null ? null : (docRow(state, looked.found)?.capture ?? null);
  if (looked.found !== null && capture === null)
    throw new TypeError("capture: a look found a document that isn't held");
  const found: Found =
    looked.found === null
      ? foundNothing(looked.refusal, looked.before)
      : {
          state: "present",
          governed: false,
          condition: null,
          change: looked.change,
          result: capture === null ? null : { kind: "capture", capture },
        };
  const unprotected = refusal === null ? cameUnprotected(served) : refusal.unprotected;
  return {
    // What was served, perhaps to an earlier call, says when that came, and not when nothing did.
    at: (refusal === null ? served?.observed.at : null) ?? state.instant(),
    // canon:arfq6z — What each level's looks record
    level: looked.found !== null || looked.before.held ? "documents" : "internet",
    authority: authorityOf(row, looked.found),
    subject: { kind: "address", address: row.address_norm },
    ...found,
    bound: null,
    detail: {
      code: code(refusal?.why ?? "captured"),
      values: {
        reason: refusal?.reason == null ? null : code(refusal.reason),
        status: refusal === null ? (served?.observed.status ?? null) : refusal.status,
        unprotected,
      },
    },
  };
}
/** In whose name a request's look is: the member's whose it is, or else of whoever made the call. */
const lookerOf = (ctx: CallContext, row: RequestRow): LookedBy =>
  row.asked_by === "member" && row.member !== null
    ? { by: row.member, class: "interface", run: null }
    : { by: ctx.caller, class: ctx.class, run: (ctx.run?.id ?? null) as never };
/** Keeps a look for the log, which is given it afterwards (`workLooks`). */
export const oweLook = (tx: Transaction, { look, who }: UntoldLook): void =>
  insert(tx, LOOK_OWED, { n: nextNumber(tx, "look_owed"), look, by_actor: who.by, by_class: who.class, run: who.run });
/** Records the look of a request in the commit that lands it: in the caller's name where it is theirs, and else as one
 *  owed to whoever tried. `of`: the attempt it is of, where that is not the caller's own of this instant. */
export function recordLook(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  row: RequestRow,
  looked: LookedAt,
  of: UntoldLook | null = null,
): void {
  const now = lookOf(state, row, looked);
  const look = of === null ? now : { ...now, at: of.look.at };
  const own = lookerOf(ctx, row);
  const who = of?.who ?? own;
  const isOwn = who.by === ctx.caller && who.class === own.class && who.run === own.run;
  if (!isOwn) oweLook(tx, { look, who });
  else recorded(appendLook(state.given.looks, tx, ctx, look));
}
/** What the log is told of an attempt that nobody is told of now, if the request ends before there is another: why this
 *  one brought nothing, which for a call that has just begun is that it came to no end. */
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
export function untoldLook(
  state: State,
  ctx: CallContext,
  row: RequestRow,
  refusal: C.NotCaptured = notCaptured("capture_unfinished"),
): UntoldLook {
  const look = lookOf(state, row, { found: null, refusal, before: heldThere(state, row, false) });
  return { look, who: lookerOf(ctx, row) };
}
/** A look the log refuses is one made wrong here: thrown, so that the commit it is of goes back with it. */
const recorded = (answer: { readonly ok: true } | { readonly ok: false; readonly code: LookRefused | string }): void =>
  void must(answer.ok ? accept(true) : answer, "a look");

/** When a look is next to be carried. */
export const nextLook = (state: State, now: Instant): Instant | null =>
  state.rows(sql`SELECT 1 AS owed FROM ${LOOK_OWED} LIMIT 1`).length > 0 ? now : null;
const LOOKS_MOST = 50;
/** Carries the looks owed to the log, each once, in the name of the member who tried. The log knows a look it was given
 *  by the number that is its message, so one carried before a cut-off is not doubled. */
export async function workLooks(state: State, _ctx: CallContext, until: number): Promise<boolean> {
  const rows = state
    .rows(sql`SELECT * FROM ${LOOK_OWED} ORDER BY n LIMIT ${LOOKS_MOST}`)
    .map((row) => rowOf(LOOK_OWED, row));
  let carried = 0;
  for (const { n, look, by_actor: by, by_class, run } of rows) {
    if (carried > 0 && state.now() >= until) break;
    const who = { by, class: by_class, run };
    const answer = carryLook(state.given.looks, CAPTURE_PACKAGE, `capture-look-${n}`, who, look);
    // One that is refused would be refused each time: it goes, and is told of once.
    state.transact(null, (tx) => accept(remove(tx, LOOK_OWED, { n })));
    recorded(answer);
    carried += 1;
  }
  return carried > 0;
}
