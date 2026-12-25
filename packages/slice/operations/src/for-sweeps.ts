// What `slice/sweeps` asks of operations: an address asked in the words of a look, what a document still waits for, when
// an archive may be asked; and a watch or a request judged and made for a proposal it keeps, in its own transaction.
import type { CopyServed } from "@civicsmith/intake-capture";
import type { CaptureRequest, StandingOrder } from "@civicsmith/intake-gathering";
import type { CapabilityMissing, NotASession, NotJoined } from "@civicsmith/kernel-authority";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { Transaction } from "@civicsmith/kernel-store";
import { type ActUptake, type NamedRequestId, projectJoined, type WatchId } from "@civicsmith/slice-standing-acts";
import type {
  AddressCame,
  FoundIndeterminate,
  FoundWaiting,
  Operating,
  StandingRefused,
  WatchOrRequest,
} from "../contract.ts";
import { askUnder, type Came, endOf } from "./fetching.ts";
import { readable } from "./judging.ts";
import { dueAfter } from "./looks.ts";
import { accept, refuse } from "./outcome.ts";
import { judgeRequest, plant } from "./requesting.ts";
import { mayAct } from "./sight.ts";
import { OperationsState } from "./state.ts";
import { at, msOf } from "./values.ts";
import { askWatch, judgeAsked } from "./watching.ts";

// ---- a proposal taken up ----

// canon:crkvxx — A session never plants a standing request: the assistant proposes one and a member writes it
export function judgeStanding(
  operating: Operating,
  ctx: CallContext,
  asked: WatchOrRequest,
): Outcome<true, StandingRefused> {
  const state = OperationsState.of(operating);
  if (asked.of === "watch") {
    const watched = judgeAsked(state, ctx, asked, false);
    // Whoever only proposes is asked for no part in the project.
    return watched.ok ? accept(true) : (watched as Outcome<never, StandingRefused>);
  }
  const judged = judgeRequest(state, asked.fields);
  if (!judged.ok) return judged;
  const joined = projectJoined(state.given.acts, ctx, asked.project);
  return joined === "project_unknown" ? refuse(joined) : accept(true);
}

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
export function standAsked(
  operating: Operating,
  open: Transaction,
  ctx: CallContext,
  asked: WatchOrRequest,
  uptake: ActUptake,
): Outcome<WatchId | NamedRequestId, StandingRefused | NotASession | CapabilityMissing | NotJoined> {
  const state = OperationsState.of(operating);
  const session = mayAct(ctx);
  if (session !== null) return refuse(session);
  if (!state.given.contribute(ctx)) return refuse("capability_missing");
  if (asked.of === "watch") {
    const watched = judgeAsked(state, ctx, asked, true);
    if (!watched.ok) return watched;
    return accept(askWatch(state, state.join(open), ctx, asked, watched.value, uptake).watch as WatchId);
  }
  const judged = judgeRequest(state, asked.fields);
  if (!judged.ok) return judged;
  return plant(state, state.join(open), ctx, asked, uptake) as ReturnType<typeof standAsked>;
}

// ---- an address asked ----

type AddressMet = Exclude<AddressCame, { readonly came: "refused" }>;
const told = (came: Came): AddressMet => {
  if (came.came === "open") return { ...came, until: came.until === null ? null : at(came.until) };
  if (came.came === "found") return came;
  const { servedAt: _servedAt, ...met } = came;
  return met;
};

// canon:f5meeh — Fetching is governed by policy, never by the caller
export async function askAddress(operating: Operating, ctx: CallContext, order: StandingOrder): Promise<AddressCame> {
  const came = await askUnder(OperationsState.of(operating), ctx, order);
  return came.came === "refused" ? came : told(came);
}

export function captureCame(
  operating: Operating,
  ctx: CallContext,
  request: CaptureRequest,
  served: CopyServed | null,
): AddressMet | null {
  const ended = endOf(OperationsState.of(operating), ctx, request, msOf(request.asked), served);
  return ended === null ? null : told(ended);
}

// canon:2kmeh7 — Digests beyond the identity hash wait for a clear file safety verdict, as profiling and reading do
export const documentWaits = (
  operating: Operating,
  ctx: CallContext,
  document: Id<string>,
): FoundWaiting | FoundIndeterminate | null => readable(OperationsState.of(operating), ctx, document);

// canon:g578c6 — The archive fallback fires only after sustained failure of the direct fetch
export function archiveDueFrom(
  operating: Operating,
  { times, first, last }: { readonly times: number; readonly first: Instant; readonly last: Instant },
): Instant | null {
  const from = dueAfter(OperationsState.of(operating), { times, first: msOf(first), last: msOf(last) });
  return from === null ? null : at(from);
}
