// The origin system a document comes from: what members declared, and what its addresses name.
import { addressServings, type InformationId, WORDS_MAX } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { actRefused, add, addressIn, isSeen, isSession, State } from "./state.ts";
import { ORIGIN } from "./tables.ts";
import { accept, isWords, refuse } from "./values.ts";

const declarationsOf = (state: State, document: string): readonly C.OriginDeclared[] =>
  state.rows(sql`SELECT * FROM ${ORIGIN} WHERE document = ${document} ORDER BY n DESC`).map((row) => ({
    system: String(row.system),
    by: String(row.by_actor) as C.OriginDeclared["by"],
    at: String(row.at) as C.OriginDeclared["at"],
    reason: String(row.reason),
  }));

/** The system a document stands under: the latest declaration of it; else the one that its addresses name, where they
 *  name no two. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
function originOf(state: State, document: string) {
  const [declared] = declarationsOf(state, document);
  if (declared !== undefined) return { system: declared.system, by: "declaration" } as const;
  const { captureHold: hold, systemOf } = state.given;
  const named = new Set(
    addressServings(hold, { document: document as Id<string> }).flatMap((one) => systemOf(one.address) ?? []),
  );
  const [system] = named;
  return system === undefined || named.size > 1 ? null : ({ system, by: "address" } as const);
}

export const originReader: typeof C.originReader = (handle) => (ctx, document) => {
  const state = State.of(handle);
  return { origin: isSeen(state, ctx, document) ? (originOf(state, document)?.system ?? null) : null };
};

export async function declareRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly system: string; readonly reason: string },
) {
  const { system, reason } = args;
  const document = args.document as InformationId;
  return state.transact(ctx, (tx) => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    if (!isSeen(state, ctx, document)) return refuse("document_unknown");
    if (!state.given.systemKnown(system)) return refuse("system_unknown");
    if (!isWords(reason, WORDS_MAX) || addressIn(state, ctx, document, reason) === "cut")
      return refuse("words_malformed");
    add(tx, ORIGIN, document, { system, by_actor: ctx.caller, at: state.instant(), reason });
    return accept({ document, system });
  });
}

export async function originsRun(state: State, ctx: CallContext, args: { readonly document: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!isSeen(state, ctx, args.document)) return refuse("document_unknown");
  return accept({ origin: originOf(state, args.document), declared: declarationsOf(state, args.document) });
}
