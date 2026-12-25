// The acts and reads by which a member has a document read again: what it would take, told first; and the request, which
// begins all that the member was shown, or none.
import { WORDS_MAX, type WordsMalformed } from "@civicsmith/intake-capture";
import { beginBody, type ReadingAsked } from "@civicsmith/intake-text";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ItemOutcome, RefusedWhy } from "@civicsmith/kernel-ops";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { REREAD_DOCUMENTS_MAX } from "./declare.ts";
import { costsOf, fact, type Planned, plansOf, sealed, shownOf } from "./planning.ts";
import { standingOf } from "./standing.ts";
import type { State } from "./state.ts";
import { accept, must, refuse } from "./values.ts";
import { askWork } from "./work.ts";

type NotASession = "not_a_session";
type CapabilityMissing = "capability_missing";
export const lookRefused = (ctx: CallContext): NotASession | null =>
  ctx.class === "interface" && ctx.session !== null && !ctx.away ? null : "not_a_session";
/** Why a call may not make a member's act: ops admit the class, and the package judges the session and the capability. */
export const actRefused = (state: State, ctx: CallContext): NotASession | CapabilityMissing | null =>
  lookRefused(ctx) ?? (state.given.contribute(ctx) ? null : "capability_missing");

/** The reason a member gives, which whoever sees the document may read. */
export function reasonOf(words: string): Outcome<string, WordsMalformed, RefusedWhy> {
  const reason = words.trim();
  const size = [...reason].length;
  if (!/[^\s\p{Cc}\p{Cf}]/u.test(reason)) return refuse("words_malformed");
  if (size <= WORDS_MAX) return accept(reason);
  return refuse("words_malformed", {
    facts: [
      { name: "size", value: size },
      { name: "bound", value: WORDS_MAX },
    ],
  });
}
function documentsRefused(asked: readonly C.RereadAsked[]) {
  const size = asked.length;
  if (size > REREAD_DOCUMENTS_MAX)
    return refuse("documents_malformed", {
      facts: [
        { name: "size", value: size },
        { name: "bound", value: REREAD_DOCUMENTS_MAX },
      ],
    });
  if (size === 0) return refuse("documents_malformed");
  const named = asked.map(({ document }) => document);
  const twice = named.find((document, n) => named.indexOf(document) !== n);
  return twice === undefined ? null : refuse("documents_malformed", fact("document", twice));
}

export async function rereadCostRun(
  state: State,
  ctx: CallContext,
  { documents }: { readonly documents: readonly C.RereadAsked[] },
) {
  const refused = lookRefused(ctx);
  if (refused !== null) return refuse(refused);
  const malformed = documentsRefused(documents);
  if (malformed !== null) return malformed;
  const plans = plansOf(state, ctx, documents);
  const planned = plans.flatMap((one) => (one.planned.ok ? [one.planned.value] : []));
  const [costs, all] = costsOf(state, planned);
  const each = plans.map(({ document, planned: one }): ItemOutcome<C.RereadCost, Refusals> => {
    if (!one.ok) return { item: document, outcome: one };
    const cost = costs[planned.indexOf(one.value)];
    if (cost === undefined) throw new Error("acquisition: what a reading takes was not worked out");
    return { item: document, outcome: accept(cost) };
  });
  return accept({ each, all, seen: sealed(state.secret(), ctx, shownOf(documents, plans)) });
}
type Refusals = Extract<Planned, { readonly ok: false }>["code"];

/** Asks for one document's reading. One refused whole is begun here, so that it is read from its start as any that waits,
 *  and its refusal is among its past readings. */
// canon:s4czbj — A re-read writes a new chain, marks content on the old chain stale without moving it, and records who asked, when and under which engine
function ask(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  plan: Extract<Planned, { readonly ok: true }>["value"],
  asked: ReadingAsked,
): void {
  const { build, landing } = state.given;
  const { capture, document, isRefused, wants, what } = plan;
  let reading = null;
  if (isRefused) {
    const begun = beginBody(landing, tx, ctx, document, { reads: "first", capture, build, asked, again: null });
    reading = must(begun, "a reading of a document that was refused");
  }
  askWork(state, tx, { document, what, wants, asked, reading, project: null, account: null });
}

export async function readAgainRun(
  state: State,
  ctx: CallContext,
  args: { readonly documents: readonly C.RereadAsked[]; readonly seen: string; readonly reason: string },
) {
  const secret = state.secret();
  const begun = state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const malformed = documentsRefused(args.documents);
    if (malformed !== null) return malformed;
    const reason = reasonOf(args.reason);
    if (!reason.ok) return reason;
    const plans = plansOf(state, ctx, args.documents);
    // canon:3j1kf7 — Re-reading a held capture to tier 3 happens only at a member's explicit request, with the cost stated, never as a silent sweep
    if (sealed(secret, ctx, shownOf(args.documents, plans)) !== args.seen) return refuse("cost_changed");
    const asked = { by: ctx.caller, at: state.now(), reason: reason.value };
    for (const { planned } of plans) if (planned.ok) ask(state, tx, ctx, planned.value, asked);
    return accept(plans);
  });
  if (!begun.ok) return begun;
  await arm(state.given.scheduler);
  const standing = standingOf(
    state,
    ctx,
    begun.value.map(({ document }) => document),
  );
  return accept(
    begun.value.map(({ document, planned }, n): ItemOutcome<Pick<C.TextShown, "state" | "again">, Refusals> => {
      if (!planned.ok) return { item: document, outcome: planned };
      const stands = standing[n] ?? null;
      if (stands === null) return { item: document, outcome: refuse("document_unknown") };
      return { item: document, outcome: accept({ state: stands.state, again: stands.again }) };
    }),
  );
}
