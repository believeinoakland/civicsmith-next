// A member's match of a document in hand with a posted copy, its withdrawal, and what corroborates a document by it
// (`state.ts`, table 7).
import {
  armCapture,
  arrivalsOf,
  documentsSeen,
  type InformationId,
  setDocumentEdge,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CorroboratingEdge } from "@civicsmith/kernel-provenance";
import { dependentsOf, readBundle } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { DOCUMENTS_MAX } from "./declare.ts";
import {
  actRefused,
  addressIn,
  factsOf,
  isSeen,
  isSession,
  nextOf,
  positionAt,
  positionRead,
  runIn,
  State,
} from "./state.ts";
import { MATCH_ACT } from "./tables.ts";
import { accept, isLine, isReason, isWords, limitOf, refuse } from "./values.ts";

export const MATCHES = {
  name: "matches_posted",
  meaning: "A member compared the document they hold in hand with this posted copy, and says that the two match.",
} as const;

/** Every match a member recorded of a document, whichever side of it the document stands on, with a document that the
 *  call may see; `null` for one that the call may not. */
// canon:1p9veb — Corroboration is a recorded edge between independent records, never asserted in prose
export function matchesOf(state: State, ctx: CallContext, document: string): readonly CorroboratingEdge[] | null {
  const { record } = state.given;
  if (!isSeen(state, ctx, document)) return null;
  const own = readBundle(record, ctx, document as Id<string>);
  const others = dependentsOf(record, ctx, document as Id<string>);
  if (!own.ok || !others.ok) return null;
  return [
    ...own.value.edges.map((edge) => ({ record: edge.target, edge })),
    ...others.value.map(({ from, edge }) => ({ record: from, edge })),
  ].filter(
    ({ record: other, edge }) => edge.kind === state.matches && edge.status !== "severed" && isSeen(state, ctx, other),
  );
}
export const corroborationOf: typeof C.corroborationOf = (handle, ctx, document) => {
  const found = matchesOf(State.of(handle), ctx, document);
  return found === null ? refuse("document_unknown") : accept(found);
};

/** Whether a document was received, or obtained in person: itself, or the archive it came out of. */
const isInHand = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    (one) =>
      one.came === "given" ||
      one.came === "pulled" ||
      one.came === "in_person" ||
      (one.came === "unpacked" && one.from !== null && isInHand(state, one.from)),
  );
const isPosted = (state: State, document: string): boolean =>
  arrivalsOf(state.given.capturing, document as Id<string>).some(
    (one) => one.came === "fetched" || one.came === "with_page",
  );

type Asked = { readonly held: string; readonly posted: string; readonly reason: string };
type Pair = { readonly held: InformationId; readonly posted: InformationId };
/** The two documents of an act, for a call that may make one on both, or why it may not. */
function pairOf(state: State, ctx: CallContext, args: Asked) {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const [held, posted] = [args.held as InformationId, args.posted as InformationId];
  const items = [...new Set([held, posted])].filter((document) => !isSeen(state, ctx, document));
  return items.length > 0 ? refuse("document_unknown", { items }) : accept({ held, posted });
}
/** What a member says of a match, as it is kept: one line, since the record keeps an edge's words so; `null` where no
 *  later cut could reach what they hold. A cut finds a match by its documents alone, so it reaches their own addresses
 *  and no other. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
function reasonKept(state: State, ctx: CallContext, { held, posted }: Pair, reason: string): string | null {
  const line = reason.trim().replace(/\s*[\r\n\u0085\u2028\u2029]\s*/g, " ");
  const said = [held, posted].map((document) => addressIn(state, ctx, document, line));
  const isCut = !said.includes("cut") && said.includes("whole");
  const isKept = isCut ? isLine(line, WORDS_MAX) : isReason(line, WORDS_MAX) && said.every((one) => one === null);
  return isWords(reason, WORDS_MAX) && isKept ? line : null;
}
/** Whether a match of the two stands, for a call that sees the document in hand. */
const isMatched = (state: State, ctx: CallContext, { held, posted }: Pair): boolean => {
  const own = readBundle(state.given.record, ctx, held);
  return (
    own.ok &&
    own.value.edges.some((edge) => edge.kind === state.matches && edge.target === posted && edge.status !== "severed")
  );
};
/** Records the match, or withdraws it: the edge, and with it who did so, when and why. */
function write(state: State, tx: Transaction, ctx: CallContext, pair: Pair, stands: boolean, reason: string): void {
  const { held, posted } = pair;
  setDocumentEdge(state.given.captureHold, tx, ctx, held, state.matches, posted, stands, reason);
  runIn(
    tx,
    sql`INSERT INTO ${MATCH_ACT} (document, n, posted, act, by_actor, at, reason) VALUES (${held}, ${nextOf(tx, MATCH_ACT, held)}, ${posted}, ${stands ? "matched" : "withdrawn"}, ${ctx.caller}, ${state.instant()}, ${reason})`,
  );
}

// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export async function corroborateRun(state: State, ctx: CallContext, args: Asked) {
  const done = state.transact(ctx, (tx) => {
    const pair = pairOf(state, ctx, args);
    if (!pair.ok) return pair;
    const { held, posted } = pair.value;
    if (!isInHand(state, held)) return refuse("not_in_hand");
    const [facts] = factsOf(state, [posted]);
    if (held === posted || !isPosted(state, posted) || facts?.limitedTo !== null || facts.state === "retired")
      return refuse("not_posted");
    // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
    const outOfUse = documentsSeen(state.given.captureHold, ctx, [held, posted]).filter(
      (one) => one !== null && one.heldFrom !== null,
    );
    const [heldFrom] = outOfUse.flatMap((one) => one?.heldFrom ?? []);
    if (heldFrom !== undefined)
      return refuse("document_not_in_use", {
        heldFor: heldFrom,
        items: outOfUse.flatMap((one) => one?.document ?? []),
      });
    const reason = reasonKept(state, ctx, pair.value, args.reason);
    if (reason === null) return refuse("words_malformed");
    if (!isMatched(state, ctx, pair.value)) write(state, tx, ctx, pair.value, true, reason);
    return pair;
  });
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}

/** How either document stands now is no reason to refuse: a withdrawal lets the record say less, never more. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
// canon:gse9ge — Retirement is refused while a live edge cites the item
export async function withdrawRun(state: State, ctx: CallContext, args: Asked) {
  const done = state.transact(ctx, (tx) => {
    const pair = pairOf(state, ctx, args);
    if (!pair.ok) return pair;
    if (!isMatched(state, ctx, pair.value)) return refuse("not_matched");
    const reason = reasonKept(state, ctx, pair.value, args.reason);
    if (reason === null) return refuse("words_malformed");
    write(state, tx, ctx, pair.value, false, reason);
    return pair;
  });
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}

/** Every match recorded of a document, on either side of it, each with its withdrawal where one followed. No sight is
 *  applied. `order` sorts them, the last first: those that stand, then those withdrawn, the latest recorded first. */
function recordingsOf(state: State, document: string) {
  const found = new Map<string, C.MatchRecorded[]>();
  const acts = sql`SELECT * FROM ${MATCH_ACT} WHERE document = ${document} OR posted = ${document} ORDER BY document, n`;
  for (const row of state.rows(acts)) {
    const said = {
      by: String(row.by_actor) as C.MatchRecorded["by"],
      at: String(row.at) as C.MatchRecorded["at"],
      reason: String(row.reason),
    };
    const pair = { held: String(row.document) as InformationId, posted: String(row.posted) as InformationId };
    const key = `${pair.held} ${pair.posted}`;
    const earlier = found.get(key) ?? [];
    const last = earlier.at(-1);
    if (row.act === "matched") found.set(key, [...earlier, { ...pair, ...said, withdrawn: null }]);
    else if (last !== undefined) found.set(key, [...earlier.slice(0, -1), { ...last, withdrawn: said }]);
  }
  return [...found.values()].flatMap((of) =>
    of.map((match, nth) => ({
      match,
      order: [match.withdrawn === null ? 1 : 0, match.at, match.held, match.posted, String(nth).padStart(9, "0")].join(
        " ",
      ),
    })),
  );
}

export async function matchesRun(
  state: State,
  ctx: CallContext,
  args: { readonly document: string; readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  if (!isSeen(state, ctx, args.document)) return refuse("document_unknown");
  const list = `matches\n${args.document}`;
  const from = positionRead(state, list, args.after);
  if (!from.ok) return from;
  const isShown = ({ held, posted }: Pair) => isSeen(state, ctx, held === args.document ? posted : held);
  const rest = recordingsOf(state, args.document)
    .filter(({ match, order }) => (from.value === null || order < from.value) && isShown(match))
    .sort((a, b) => (a.order < b.order ? 1 : -1));
  const shown = rest.slice(0, limitOf(args.limit, DOCUMENTS_MAX));
  const last = shown.at(-1);
  const next = rest.length > shown.length && last !== undefined ? positionAt(state, list, last.order) : null;
  return accept({ items: shown.map(({ match }) => match), next });
}
