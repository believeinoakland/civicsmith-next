// The signed accounts of a capture by the member who made it.
import { captureAccountStatement, NS_RATIFY, normalizeKey, verifySshsig } from "@civicsmith/found-signatures";
import { arrivalsOf, documentCourse, documentsSeen, WORDS_MAX } from "@civicsmith/intake-capture";
import { keyStanding, type SigningKey } from "@civicsmith/kernel-credentials";
import type { Id } from "@civicsmith/kernel-grammar";
import { type CallContext, call } from "@civicsmith/kernel-ops";
import { append, type Row, sql } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { add, isSeen, isSession, type State } from "./state.ts";
import { ACCOUNT, ACCOUNT_WORDS } from "./tables.ts";
import { accept, isWords, must, refuse, textOrNull } from "./values.ts";

const accountOf = (row: Row): C.CaptureAccount => ({
  by: String(row.by_actor) as C.CaptureAccount["by"],
  at: String(row.at) as C.CaptureAccount["at"],
  words: textOrNull(row.words),
  signature: textOrNull(row.signature),
  key: String(row.signing_key) as SigningKey,
});
const accountsOf = (state: State, document: string): readonly C.CaptureAccount[] =>
  state
    .rows(
      sql`SELECT a.*, w.words, w.signature FROM ${ACCOUNT} a LEFT JOIN ${ACCOUNT_WORDS} w ON w.document = a.document AND w.n = a.n WHERE a.document = ${document} ORDER BY a.n`,
    )
    .map(accountOf);

/** Whether an arrival of the document was the caller's, or was made for them. */
const isCapturer = (state: State, ctx: CallContext, document: Id<string>): boolean =>
  arrivalsOf(state.given.capturing, document).some((one) => one.by === ctx.caller) ||
  (documentCourse(state.given.captureHold, ctx, document) ?? []).some(
    (one) => one.did === "captured" && (one.by === ctx.caller || one.onBehalfOf === ctx.caller),
  );

type Asked = {
  readonly document: string;
  readonly words: string;
  readonly signature: string;
  readonly key: SigningKey;
};
/** The signature is verified and the key's standing asked before the transaction, whose work awaits nothing; what turns
 *  on the document and the caller is judged again inside it. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export async function accountRun(state: State, ctx: CallContext, args: Asked) {
  const { words, signature } = args;
  const document = args.document as Id<string>;
  const judge = () => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const [held] = documentsSeen(state.given.captureHold, ctx, [document]);
    if (held === null || held === undefined) return refuse("document_unknown");
    if (!isCapturer(state, ctx, document)) return refuse("not_the_capturer");
    return isWords(words, WORDS_MAX) ? accept(held.capture) : refuse("words_malformed");
  };
  const first = judge();
  if (!first.ok) return first;
  const key = normalizeKey(args.key) as string | null;
  // A source that was cited and not captured has nothing that a signature could be over.
  if (first.value === null || key === null) return refuse("signature_refused");
  const statement = captureAccountStatement(
    first.value as unknown as Parameters<typeof captureAccountStatement>[0],
    words,
  );
  if (!(await verifySshsig(signature, statement, NS_RATIFY, [key])).ok) return refuse("signature_refused");
  const signing = key as SigningKey;
  const standing = await call(state.given.ops, ctx, keyStanding, { member: ctx.caller, key: signing });
  if (!standing.ok || !standing.value.accepted) return refuse("signature_refused");
  return state.transact(ctx, (tx) => {
    const now = judge();
    if (!now.ok) return now;
    const given = accountsOf(state, document).find((one) => one.by === ctx.caller && one.signature === signature);
    if (given !== undefined) return accept(given);
    const at = state.instant();
    const n = add(tx, ACCOUNT, document, { by_actor: ctx.caller, at, signing_key: signing });
    must(append(tx, ACCOUNT_WORDS, { document, n, words, signature }), "an account's words");
    return accept({ by: ctx.caller, at, words, signature, key: signing });
  });
}

export async function accountsRun(state: State, ctx: CallContext, args: { readonly document: string }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  return isSeen(state, ctx, args.document) ? accept(accountsOf(state, args.document)) : refuse("document_unknown");
}
