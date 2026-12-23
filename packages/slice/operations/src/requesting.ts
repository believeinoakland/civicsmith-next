// Named requests: planting one, changing it, setting it going again, and reading them; and looking there and then.

import type { InformationId } from "@civicsmith/intake-capture";
import { keepBrowser } from "@civicsmith/intake-fetch";
import type { NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { VersionKey } from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type {
  ActEnded,
  ActMovedOn,
  ActStanding,
  ActUnknown,
  AddressClosed,
  DocumentLimited,
  FieldsRefused,
  Look,
  Looked,
  NamedRequest,
  NamedRequestId,
  OperationsPage,
  PositionMalformed,
  ProjectUnknown,
  RequestFields,
  TakenUp,
} from "../contract.ts";
import { type Began, fieldsOf, hasJoined, make, mayJoinIn, revise, setGoing, writeAddresses } from "./acting.ts";
import { isClosed, keyOf } from "./address.ts";
import { requestFaults } from "./fields.ts";
import { note } from "./history.ts";
import { listActs } from "./listing.ts";
import { addressesOf, takeTurn } from "./looking.ts";
import { lastLook, lookOf } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { pauseNow } from "./pausing.ts";
import { behindOf, hasEnded, plan, runningOf, stands } from "./schedule.ts";
import { actRow, isLimitedFrom, seenAct } from "./sight.ts";
import { type OperationsState, runIn } from "./state.ts";
import { ADDRESS } from "./tables.ts";
import { jsonOrNull, textOrNull, written } from "./values.ts";

/** A named request as the call is told it. */
// canon:62cc7g — A named request names exactly one target document, with its source constraint, criticality and cadence
export function requestOf(state: OperationsState, ctx: CallContext, act: Row): NamedRequest {
  const name = String(act.act);
  return {
    request: name as NamedRequestId,
    version: String(act.version) as VersionKey,
    fields: fieldsOf<RequestFields>(act),
    project: textOrNull<Id<string>>(act.project),
    behind: behindOf(state, act),
    from: jsonOrNull<TakenUp>(act.began),
    running: runningOf(state, act),
    against: textOrNull(act.against) as InformationId | null,
    last: lastLook(state, ctx, name),
  };
}

const requestNow = (state: OperationsState, ctx: CallContext, request: string): NamedRequest =>
  requestOf(state, ctx, actRow(state, request) as Row);

/** Judges a request's fields, and whether each of its addresses may be asked. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export function judgeRequest(
  state: OperationsState,
  fields: RequestFields,
): Outcome<RequestFields, FieldsRefused | AddressClosed> {
  if (requestFaults(fields).length > 0) return refuse("fields_refused");
  return fields.addresses.some((address) => isClosed(state, address)) ? refuse("address_closed") : accept(fields);
}

export const plant = (
  state: OperationsState,
  tx: Transaction,
  ctx: CallContext,
  { fields, project }: PlantAsked,
  began: Began | null,
): string =>
  make(
    state,
    tx,
    ctx,
    { kind: "request", enters: "standing", project, fields, basis: null, addresses: fields.addresses },
    began,
  );

type PlantAsked = { readonly fields: RequestFields; readonly project: string | null };

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function plantRequest(
  state: OperationsState,
  ctx: CallContext,
  asked: PlantAsked,
): Promise<Outcome<NamedRequest, FieldsRefused | AddressClosed | ProjectUnknown | NotJoined>> {
  const judged = judgeRequest(state, asked.fields);
  if (!judged.ok) return judged;
  const joined = mayJoinIn(state, ctx, asked.project);
  if (joined !== null) return refuse(joined);
  keepBrowser(state.given.fetching, ctx);
  const request = state.write(ctx.caller, (tx) => plant(state, tx, ctx, asked, null));
  await state.arm();
  return accept(requestNow(state, ctx, request));
}

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export async function changeRequest(
  state: OperationsState,
  ctx: CallContext,
  { request, version, fields }: { readonly request: string; readonly version: string; readonly fields: RequestFields },
): Promise<Outcome<NamedRequest, FieldsRefused | AddressClosed | ActUnknown | NotJoined | ActMovedOn>> {
  const row = seenAct(state, ctx, request, "request");
  if (row === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  const judged = judgeRequest(state, fields);
  if (!judged.ok) return judged;
  if (row.version !== version) return refuse("act_moved_on");
  keepBrowser(state.given.fetching, ctx);
  state.write(ctx.caller, (tx) => {
    const now = revise(state, tx, ctx, row, { fields }) as VersionKey;
    const before = addressesOf(state, request).map(({ address_key }) => String(address_key));
    if (written(before) !== written(fields.addresses.map(keyOf))) writeAddresses(tx, request, fields.addresses);
    else
      fields.addresses.forEach((address, place) => {
        runIn(tx, sql`UPDATE ${ADDRESS} SET address = ${address} WHERE act = ${request} AND place = ${place}`);
      });
    note(state, tx, request, ctx.caller, { did: "changed", version: now, from: null });
    plan(state, tx, request);
  });
  await state.arm();
  return accept(requestNow(state, ctx, request));
}

type ResumeCode = ActUnknown | AddressClosed | DocumentLimited | NotJoined | ActStanding;

export async function resumeRequest(
  state: OperationsState,
  ctx: CallContext,
  { request }: { readonly request: string },
): Promise<Outcome<NamedRequest, ResumeCode>> {
  const row = seenAct(state, ctx, request, "request");
  if (row === null) return refuse("act_unknown");
  const joined = hasJoined(state, ctx, row);
  if (joined !== null) return refuse(joined);
  if (stands(row)) return refuse("act_standing");
  if (addressesOf(state, request).some(({ address }) => isClosed(state, String(address))))
    return refuse("address_closed");
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  if (row.against !== null && isLimitedFrom(state, String(row.against), textOrNull(row.project)))
    return refuse("document_limited");
  keepBrowser(state.given.fetching, ctx);
  state.write(ctx.caller, (tx) => {
    const version = setGoing(state, tx, ctx, request, "standing");
    note(state, tx, request, ctx.caller, { did: "set_going", version: version as VersionKey, from: null });
  });
  await state.arm();
  return accept(requestNow(state, ctx, request));
}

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
  const page = listActs(state, ctx, { kinds: ["request"], project, keys: [], after, limit }, (row) => {
    const request = requestOf(state, ctx, row);
    const { runs, due } = request.running;
    const wanted =
      which === "all" ||
      (which === "running" && runs) ||
      (which === "not_running" && !runs) ||
      (which === "due" && due) ||
      (which === "not_held" && request.against === null);
    return wanted ? request : null;
  });
  return page.ok ? accept({ ...page.value, paused: pauseNow(state) }) : page;
}

// ---- looking there and then ----

/** Looks at an act's addresses in the caller's own call, whatever keeps the act from running by itself. */
// canon:5x3e2t — Check a source now
// canon:rrsk3k — A member's named address, or the assistant's request for an address it discovered, directs a fetch; nothing else does
export async function checkNow(
  state: OperationsState,
  ctx: CallContext,
  { act }: { readonly act: string },
): Promise<Outcome<Looked, ActUnknown | ActEnded | AddressClosed>> {
  const row = seenAct(state, ctx, act, "watch", "request");
  if (row === null) return refuse("act_unknown");
  if (hasEnded(state, row)) return refuse("act_ended");
  if (addressesOf(state, act).some(({ address }) => isClosed(state, String(address)))) return refuse("address_closed");
  const { looks } = await takeTurn(state, ctx, act, "member_asked");
  await state.arm();
  const told = looks.map((look) => lookOf(state, ctx, look)).filter((look): look is Look => look !== null);
  const [first, ...more] = told;
  // Its document can only have gone in this very moment, with the act then stopped.
  if (first === undefined) return refuse("act_unknown");
  return accept({ looks: [first, ...more], paused: pauseNow(state) });
}

/** Keeps the identification the caller's browser presents, before an act that puts them behind something. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export const keep = (state: OperationsState, ctx: CallContext): void => keepBrowser(state.given.fetching, ctx);
