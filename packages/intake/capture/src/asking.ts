// Capturing an address in the call that asks for it: a member's own, or another package's under its act. Its request is
// written before the first fetch, so that whatever isn't done when the call ends goes on by itself.
import { judgeOrder, type OrderCode } from "@civicsmith/intake-fetch";
import { parseId } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { addressOf } from "./address.ts";
import { workOn } from "./advance.ts";
import { CAPTURE_REQUEST_ID } from "./ids.ts";
import { outcomeOf } from "./outcomes.ts";
import { newRequest, SIGNED_IN_MS } from "./requests.ts";
import { remove } from "./rows.ts";
import { mayContribute, purposeRefused, requestRow } from "./sight.ts";
import { armAll, type Run, type SignInGiven, State } from "./state.ts";
import { type NewRequest, REQUEST, type RequestRow } from "./tables.ts";
import { accept, refuse } from "./values.ts";

/** How long whoever asks is kept waiting before the rest goes on without them. */
const WAITS_FOR = 15_000;

type Given = Omit<NewRequest, "n" | "request" | "address_norm">;
/** What every request that is worked in the call that asks begins as. */
const begun = (state: State, asked: Pick<Given, "asked">, signIn: SignInGiven) =>
  ({
    ...asked,
    state: signIn === null ? "waiting" : "needs_login",
    step: "fetch",
    until_at: signIn === null ? state.instant() : null,
    ended_unattended: false,
    cut: false,
  }) as const;

/** Works a request that was just written, and answers how it came out. Where fetch refused the order after all, before
 *  it asked anybody, nothing was tried and the request goes again. */
async function captured(
  state: State,
  ctx: CallContext,
  { request, n }: RequestRow,
  signIn: SignInGiven,
): Promise<{ readonly came: C.CaptureOutcome } | { readonly refused: OrderCode }> {
  const patient = signIn !== null;
  const until = state.now() + (patient ? SIGNED_IN_MS : WAITS_FOR);
  try {
    const { told, refused } = await workOn(state, ctx, request, { signIn, until, patient });
    const row = requestRow(state, request);
    // What was filed is told whatever came after: the parts may be refused, and the document may be gone already.
    if (told !== null) return { came: told };
    if (refused !== null && row !== null && row.document === null && row.served === null) {
      state.transact(ctx, (tx) => accept(remove(tx, REQUEST, { n })));
      return { refused };
    }
    // It was withdrawn meanwhile, or its address was cut back, with nothing in; or what another call brought for it was
    // removed, and the request with it.
    if (row === null || row.address === "" || (row.state === "withdrawn" && row.document === null))
      return { refused: "act_not_in_force" };
    if (row.state === "refused" && typeof row.refusal === "string") return { refused: row.refusal };
    return { came: outcomeOf(state, ctx, row) };
  } finally {
    await armAll(state);
  }
}

// canon:rrsk3k — A member's named address directs a fetch, and so does the assistant's request for one it found or varied only by a date or a short number; nothing else does
// canon:c486z7 — A capture attempt made outside any project is shown to the whole team, with who made it
// canon:kkz2bh — The path of a document
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const captureAddressRun: Run<typeof C.captureAddress> = async (state, ctx, args) => {
  const { address, page, weighing, purpose, archiveSave, signIn } = args;
  const refused = mayContribute(state, ctx);
  if (refused !== null) return refuse(refused);
  const read = addressOf(address);
  if (!read.ok) return read;
  const unknown = purposeRefused(state, ctx, purpose);
  if (unknown !== null) return refuse(unknown);
  // The address is one the member names in this very call, whose own request is no act yet.
  const asked = { address: read.value.address, directedBy: { directed: "none" }, signIn } as const;
  const order = judgeOrder(state.given.fetching, ctx, asked);
  if (!order.ok) return order;
  const { value: row } = state.transact(ctx, (tx) =>
    accept(
      newRequest(tx, state, {
        ...begun(state, { asked: state.instant() }, signIn),
        address: read.value.raw,
        asked_by: "member",
        member: ctx.caller,
        first_member: ctx.caller,
        there: true,
        page_as: page,
        question: purpose.question,
        project: purpose.project,
        weighing,
        archive_save: archiveSave,
      }),
    ),
  );
  const done = await captured(state, ctx, row, signIn);
  return "came" in done ? accept(done.came) : refuse(done.refused);
};

// canon:3ztv17 — The system creates a capture record only from named standing intent, and only as held
// canon:srf5fe — What a named request fetches enters at collected, and the instance never verifies
// canon:y1p6hn — Each document a sweep brings in records the sweep that matched it and the actor that fetched it
export const captureUnder: typeof C.captureUnder = async (capturing, ctx, order) => {
  const state = State.of(capturing);
  const read = addressOf(order.address);
  if (!read.ok) return read;
  const { directedBy } = order;
  // A request of this package's own directs what it asked for and nothing else.
  if (parseId(CAPTURE_REQUEST_ID, directedBy.act).ok) return refuse("act_not_in_force");
  const judged = judgeOrder(state.given.fetching, ctx, { address: read.value.address, directedBy, signIn: null });
  if (!judged.ok) return judged;
  const { value: row } = state.transact(ctx, (tx) =>
    accept(
      newRequest(tx, state, {
        ...begun(state, { asked: state.instant() }, null),
        address: read.value.raw,
        asked_by: "act",
        act_kind: directedBy.kind,
        act: directedBy.act,
        look: order.look,
        page_as: order.page,
        question: order.purpose.question,
        project: order.purpose.project,
        weighing: order.weighing,
        archive_save: order.archiveSave,
        formats: order.formats,
        archives: order.archives,
      }),
    ),
  );
  const done = await captured(state, ctx, row, null);
  return "came" in done ? accept(done.came) : refuse(done.refused);
};
