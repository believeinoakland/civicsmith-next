// Named requests: planting one, changing it, setting it going again, and reading them; and looking there and then.

import { keepBrowser } from "@civicsmith/intake-fetch";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import {
  type ActMovedOn,
  type ActStanding,
  type ActUnknown,
  type ActUptake,
  type AddressClosed,
  actRunning,
  actsInOrder,
  type FieldsRefused,
  makeAct,
  type NamedRequestId,
  type OperationsPage,
  type PositionMalformed,
  type ProjectUnknown,
  projectJoined,
  reviseAct,
  type StandingAct,
  setGoing,
} from "@civicsmith/slice-standing-acts";
import type { ActEnded, DocumentLimited, Look, Looked, NamedRequest, RequestFields } from "../contract.ts";
import { isClosed } from "./address.ts";
import { addressesOf, keepAsking } from "./asking.ts";
import { requestFaults } from "./fields.ts";
import { takeTurn } from "./looking.ts";
import { lastLook, lookOf } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { addressesClosed, fieldsRefused } from "./refusals.ts";
import { hasEnded } from "./schedule.ts";
import { fieldsOf, heldAct, isLimitedFrom, seenAct, seenAsking, stands } from "./sight.ts";
import { type OperationsState, pauseNow, plan } from "./state.ts";

/** A named request as the call is told it. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
export function requestOf(state: OperationsState, ctx: CallContext, act: StandingAct): NamedRequest {
  const { version, project, behind, from, over } = act;
  return {
    request: act.act as NamedRequestId,
    version,
    fields: fieldsOf<RequestFields>(act),
    project,
    behind,
    from,
    running: actRunning(state.given.acts, act),
    against: over,
    last: lastLook(state, ctx, act.act),
  };
}

const requestNow = (state: OperationsState, ctx: CallContext, request: string): NamedRequest =>
  requestOf(state, ctx, heldAct(state, request) as StandingAct);

/** Judges a request's fields, and whether each of its addresses may be asked. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function judgeRequest(
  state: OperationsState,
  fields: RequestFields,
): Outcome<RequestFields, FieldsRefused | AddressClosed> {
  const findings = requestFaults(fields);
  if (findings.length > 0) return fieldsRefused(findings);
  const closed = fields.addresses.filter((address) => isClosed(state, address));
  return closed.length > 0 ? addressesClosed(closed) : accept(fields);
}

type PlantCode = NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ProjectUnknown | NotJoined;

export function plant(
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { fields, project }: PlantAsked,
  from: ActUptake | null,
): Outcome<string, PlantCode> {
  const asked = { project: project as Id<string> | null, fields: fields as unknown as JsonValue, from };
  const made = makeAct(state.hold("request"), tx, ctx, asked);
  if (!made.ok) return made;
  keepAsking(state, tx, made.value);
  plan(state, tx, made.value);
  return accept(made.value.act);
}

type PlantAsked = { readonly fields: RequestFields; readonly project: string | null };

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function plantRequest(
  state: OperationsState,
  ctx: CallContext,
  asked: PlantAsked,
): Promise<Outcome<NamedRequest, PlantCode>> {
  const judged = judgeRequest(state, asked.fields);
  if (!judged.ok) return judged;
  const joined = projectJoined(state.given.acts, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  keepBrowser(state.given.fetching, ctx);
  const planted = state.commit(ctx.caller, (tx) => plant(state, tx, ctx, asked, null));
  if (!planted.ok) return planted;
  await state.arm();
  return accept(requestNow(state, ctx, planted.value));
}

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function changeRequest(
  state: OperationsState,
  ctx: CallContext,
  { request, version, fields }: { readonly request: string; readonly version: string; readonly fields: RequestFields },
): Promise<
  Outcome<
    NamedRequest,
    NotASession | CapabilityMissing | FieldsRefused | AddressClosed | ActUnknown | NotJoined | ActMovedOn
  >
> {
  const act = seenAct(state, ctx, request, "request");
  if (act === null) return refuse("act_unknown");
  const findings = requestFaults(fields);
  if (findings.length > 0) return fieldsRefused(findings);
  if (act.version !== version) return refuse("act_moved_on");
  keepBrowser(state.given.fetching, ctx);
  const change = { fields: fields as unknown as JsonValue, version, from: null, behind: "caller" } as const;
  const changed = state.commit(ctx.caller, (tx) => reviseAct(state.hold("request"), tx, ctx, request, change));
  if (!changed.ok) {
    if (changed.code === "not_an_owner") throw new TypeError("operations: a request asks for no owner");
    return changed as Outcome<never, Exclude<typeof changed.code, "not_an_owner">>;
  }
  await state.arm();
  return accept(requestOf(state, ctx, changed.value));
}

type ResumeCode =
  NotASession | CapabilityMissing | ActUnknown | AddressClosed | DocumentLimited | NotJoined | ActStanding;

export async function resumeRequest(
  state: OperationsState,
  ctx: CallContext,
  { request }: { readonly request: string },
): Promise<Outcome<NamedRequest, ResumeCode>> {
  const act = seenAct(state, ctx, request, "request");
  if (act === null) return refuse("act_unknown");
  if (stands(act)) return refuse("act_standing");
  const closed = closedOf(state, request);
  if (closed.length > 0) return addressesClosed(closed);
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  if (act.over !== null && isLimitedFrom(state, act.over, act.project)) return refuse("document_limited");
  keepBrowser(state.given.fetching, ctx);
  const again = { fields: null, version: null, from: null };
  const going = state.commit(ctx.caller, (tx) => setGoing(state.hold("request"), tx, ctx, request, again));
  // It says what it said, and nothing was read of it that could have moved on.
  if (!going.ok) return going as Outcome<never, ResumeCode>;
  await state.arm();
  return accept(requestOf(state, ctx, going.value));
}

/** The addresses of an act that are closed. */
const closedOf = (state: OperationsState, act: string): readonly string[] =>
  addressesOf(state, act)
    .map(({ address }) => String(address))
    .filter((address) => isClosed(state, address));

export type RequestsAsked = {
  readonly which: "all" | "running" | "due" | "not_running" | "not_held";
  readonly project: string | null;
  readonly after: string | null;
  readonly limit: number;
};

// canon:65jd3f — Capturing several documents takes one request for each
export async function namedRequests(
  state: OperationsState,
  ctx: CallContext,
  { which, project, after, limit }: RequestsAsked,
): Promise<Outcome<OperationsPage<NamedRequest>, ProjectUnknown | PositionMalformed>> {
  const asked = { kinds: ["request"], project, among: null, order: "turn", after, limit } as const;
  return actsInOrder(state.given.acts, ctx, asked, (act) => {
    const request = requestOf(state, ctx, act);
    const { runs, due } = request.running;
    const wanted =
      which === "all" ||
      (which === "running" && runs) ||
      (which === "not_running" && !runs) ||
      (which === "due" && due) ||
      (which === "not_held" && request.against === null);
    return wanted ? request : null;
  });
}

/** One named request, one the call may not see answering as one not held. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
export async function readNamedRequest(
  state: OperationsState,
  ctx: CallContext,
  { request }: { readonly request: string },
): Promise<Outcome<NamedRequest, ActUnknown>> {
  const act = seenAct(state, ctx, request, "request");
  return act === null ? refuse("act_unknown") : accept(requestOf(state, ctx, act));
}

// ---- looking there and then ----

/** Looks at an act's addresses in the caller's own call, whatever keeps the act from running by itself. */
// canon:5x3e2t — Check a source now
// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
export async function checkNow(
  state: OperationsState,
  ctx: CallContext,
  { act }: { readonly act: string },
): Promise<Outcome<Looked, ActUnknown | ActEnded | AddressClosed>> {
  const asking = seenAsking(state, ctx, act);
  if (asking === null) return refuse("act_unknown");
  if (hasEnded(state, asking)) return refuse("act_ended");
  const closed = closedOf(state, act);
  if (closed.length > 0) return addressesClosed(closed);
  const { looks } = await takeTurn(state, ctx, act, "member_asked");
  await state.arm();
  const told = looks.map((look) => lookOf(state, ctx, look)).filter((look): look is Look => look !== null);
  const [first, ...more] = told;
  // Its document can only have gone in this very moment, with the act then stopped.
  if (first === undefined) return refuse("act_unknown");
  return accept({ looks: [first, ...more], paused: pauseNow(state) });
}
