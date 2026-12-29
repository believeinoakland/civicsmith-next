// What is limited to named projects: who holds it, and so may open it to the team or hand it on.
import {
  armCapture,
  arrivalsOf,
  CAPTURE_PAGE_MAX,
  documentsSeen,
  holdingOf,
  type InformationId,
  limitedHeldBy,
  limitedSeen,
  openDocuments,
  passDocuments,
  REASON_MAX,
  WORDS_MAX,
} from "@civicsmith/intake-capture";
import { filesInArchive } from "@civicsmith/intake-gathering";
import {
  captureAccounts,
  corroborationOf,
  documentStanding,
  fitLinks,
  originsDeclared,
} from "@civicsmith/intake-review";
import type { Id, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ItemOutcome } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { type Actor, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { limitedAmong, limitedWithin, reached, withAll } from "./made-from.ts";
import { addressIn, factsOf, isSeen, isSession, State } from "./state.ts";
import { CANDIDATE, REDACTION } from "./tables.ts";
import { accept, isLine, isReason, isSaid, isWords, limitOf, must, refuse } from "./values.ts";

type Document = Id<string>;

// ---- who may open it ----

const holderOf = (state: State, document: Document): Actor | null =>
  holdingOf(state.given.captureHold, document).holder;

/** Whether a call could open a limited document now, and whom to ask who could. Where something in an archive stands in
 *  the way that nobody can open, or that the call may not be told of, nobody is named. */
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export function mayOpen(state: State, ctx: CallContext, document: Document): C.MayOpen {
  const holder = holderOf(state, document);
  if (holder === null) return { caller: false, ask: "nobody" };
  if (holder !== ctx.caller) return { caller: false, ask: holder };
  const ways = limitedWithin(state, document)
    .map((file) => ({ holder: holderOf(state, file), isSeen: isSeen(state, ctx, file) }))
    .filter((file) => file.holder !== ctx.caller || !file.isSeen);
  const [first] = ways;
  if (first === undefined) return { caller: isSession(ctx), ask: holder };
  const isStuck = ways.some((file) => file.holder === null || !file.isSeen);
  return { caller: false, ask: isStuck ? "nobody" : (first.holder ?? "nobody") };
}
// canon:f36f29 — Material limited to named projects goes to an outside security company only by the member who could open it to the team
export const whoMayOpen: typeof C.whoMayOpen = (withholding, ctx, document) => {
  const state = State.of(withholding);
  if (!isSeen(state, ctx, document)) return refuse("document_unknown");
  return accept(factsOf(state, [document])[0]?.limitedTo === null ? null : mayOpen(state, ctx, document));
};

/** How many pieces of limited material a member holds: an archive is one with the files of it that they hold. */
export const heldInConfidence: typeof C.heldInConfidence = (withholding) => async (member) => {
  const state = State.of(withholding);
  const pieces = new Set<Document>();
  const within = new Set<Document>();
  for (const document of limitedHeldBy(state.given.captureHold, member)) {
    if (within.has(document)) continue;
    pieces.add(document);
    for (const file of limitedWithin(state, document)) {
      within.add(file);
      pieces.delete(file);
    }
  }
  return pieces.size;
};

// ---- the acts ----

/** Judges each document by itself as all of them stand before the act, and then does the act once, over all that goes
 *  with those that passed. So a file named beside its archive is answered as if it were named alone. */
async function each<K extends string, T extends JsonValue>(
  state: State,
  ctx: CallContext,
  documents: readonly string[],
  reason: { readonly given: string; readonly isKept: boolean },
  judge: (document: Document) => readonly Document[] | K,
  write: (tx: Transaction, documents: readonly Document[]) => void,
  answer: (documents: readonly Document[]) => T,
): Promise<Outcome<readonly ItemOutcome<T, K>[], "not_a_session" | "words_malformed">> {
  const done = state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const isAddress = documents.some((document) => addressIn(state, ctx, document, reason.given) !== null);
    if (!reason.isKept || isAddress) return refuse("words_malformed");
    const judged = (documents as readonly Document[]).map((item) => ({ item, found: judge(item) }));
    const all = new Set(judged.flatMap(({ found }) => (typeof found === "string" ? [] : found)));
    if (all.size > 0) write(tx, [...all]);
    return accept(
      judged.map(({ item, found }) => ({
        item,
        outcome: typeof found === "string" ? refuse<K>(found) : accept(answer(found)),
      })),
    );
  });
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}
type NotHeld = "document_unknown" | C.NotLimited | C.NotTheReceiver;
/** Why the caller can do nothing to a document as the one who holds it, `null` where they can. */
function notHeld(state: State, ctx: CallContext, document: Document): NotHeld | null {
  if (!isSeen(state, ctx, document)) return "document_unknown";
  if (factsOf(state, [document])[0]?.limitedTo === null) return "not_limited";
  return holderOf(state, document) === ctx.caller ? null : "not_the_receiver";
}

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const openRun = (
  state: State,
  ctx: CallContext,
  { documents, reason }: { readonly documents: readonly string[]; readonly reason: string },
) =>
  each<NotHeld, { readonly opened: readonly InformationId[] }>(
    state,
    ctx,
    documents,
    { given: reason, isKept: isLine(reason, REASON_MAX) && isReason(reason) },
    (document) => {
      const refused = notHeld(state, ctx, document);
      if (refused !== null) return refused;
      return mayOpen(state, ctx, document).caller ? [document, ...limitedWithin(state, document)] : "not_the_receiver";
    },
    (tx, opened) => {
      openDocuments(state.given.captureHold, tx, ctx, opened, reason);
      fitLinks(state.given.reviewing, tx, ctx, opened, null);
    },
    (opened) => ({ opened: opened as readonly InformationId[] }),
  );

// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const handRun = (
  state: State,
  ctx: CallContext,
  { documents, to, reason }: { readonly documents: readonly string[]; readonly to: Actor; readonly reason: string },
) =>
  each<NotHeld | C.CannotHold, { readonly handed: readonly InformationId[] }>(
    state,
    ctx,
    documents,
    { given: reason, isKept: isWords(reason, WORDS_MAX) && isReason(reason) },
    (document) => {
      const refused = notHeld(state, ctx, document);
      if (refused !== null) return refused;
      const along = limitedAmong(state, withAll(state, [document])).filter(
        (one) => holderOf(state, one) === ctx.caller && isSeen(state, ctx, one),
      );
      const handed = [document, ...along];
      const isTheirs = handed.every((one) => projectsSeen(state, ctx, one).some((p) => state.given.joined(p, to)));
      return to !== ctx.caller && state.given.activeMember(to) && isTheirs ? handed : "cannot_hold";
    },
    (tx, handed) => passDocuments(state.given.captureHold, tx, ctx, handed, to, reason),
    (handed) => ({ handed: handed as readonly InformationId[] }),
  );
/** The projects a document is limited to that the call sees. */
const projectsSeen = (state: State, ctx: CallContext, document: Document): readonly Id<string>[] =>
  documentsSeen(state.given.captureHold, ctx, [document])[0]?.limitedTo ?? [];

// ---- the list ----

// canon:wtjztg — The evidence stays shared, with named exceptions
export async function limitedRun(
  state: State,
  ctx: CallContext,
  { after, limit }: { readonly after: string | null; readonly limit: number },
) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const page = limitedSeen(state.given.captureHold, ctx, after, limitOf(limit, CAPTURE_PAGE_MAX));
  if (!page.ok) return page;
  const { items: documents, next } = page.value;
  const items = documents.map((document) => {
    const holding = holdingOf(state.given.captureHold, document);
    return {
      document,
      limitedTo: projectsSeen(state, ctx, document),
      receivedBy: holding.receivedBy ?? holding.holder ?? nobody(),
      at: holding.at,
      holder: holding.holder,
      mayOpen: mayOpen(state, ctx, document).caller,
      tells: keptTells(state, ctx, document),
    };
  });
  const standing = must(await call(state.given.ops, ctx, documentStanding, { documents }), "how documents stand");
  const told: C.LimitedDocument[] = [];
  for (const [at, one] of items.entries()) {
    const asked = { document: one.document };
    const accounts = await call(state.given.ops, ctx, captureAccounts, asked);
    const origins = await call(state.given.ops, ctx, originsDeclared, asked);
    const more = new Set<C.OpeningTells>(one.tells);
    if (accounts.ok && accounts.value.length > 0) more.add("accounts");
    if (standing[at]?.some((entry) => "reason" in entry) || (origins.ok && origins.value.declared.length > 0))
      more.add("reasons");
    told.push({ ...one, tells: [...more] });
  }
  return accept({ items: told, next });
}

const nobody = (): never => {
  throw new TypeError("withholding: nobody brought in a limited document");
};

/** What opening a document tells, as far as this package, capture, the record and provenance keep it. What a copy put
 *  back says isn't here counts, since a part opened later would show it to whoever sees the document then. */
function keptTells(state: State, ctx: CallContext, document: Document): readonly C.OpeningTells[] {
  const { given } = state;
  const [seen] = documentsSeen(given.captureHold, ctx, [document]);
  if (!seen) throw new TypeError("withholding: a limited document listed is not one the call sees");
  const arrivals = arrivalsOf(given.capturing, document);
  const receipts =
    seen.capture === null
      ? []
      : receiptsOf(given.provenance, ctx, seen.capture).filter((one) => one.document === document);
  const listed = filesInArchive(given.gathering, document, null, 1);
  const holds: Readonly<Record<C.OpeningTells, boolean>> = {
    giver: receipts.some(
      (one) => one.source?.source === "stated" || (one.source?.source === "not_carried" && one.source.was === "stated"),
    ),
    receiver: true,
    custody: receipts.some((one) =>
      one.hops.some(
        ({ asserts: { locator } }) =>
          locator.locator === "in_hand" && (locator.custody === null || isSaid(locator.custody)),
      ),
    ),
    note: seen.note !== null,
    name: seen.name !== null,
    // A file's receipt states how its archive was come by.
    setting: wasMadeInPerson(state, document),
    accounts: false,
    reasons: seen.redacted !== null || isMarked(state, document) || isMatched(state, ctx, document),
    releases: true,
    container: arrivals.some((one) => one.came === "unpacked"),
    files:
      listed.ok && (listed.value.counts.waiting > 0 || limitedWithin(state, document).some((one) => one !== document)),
  };
  return (Object.keys(holds) as C.OpeningTells[]).filter((one) => holds[one]);
}
const wasMadeInPerson = (state: State, document: Document): boolean =>
  [document, ...reached([document], (one) => sourcesOf(state, one))].some((one) =>
    arrivalsOf(state.given.capturing, one).some(({ came }) => came === "in_person"),
  );
const sourcesOf = (state: State, document: Document): readonly Document[] =>
  arrivalsOf(state.given.capturing, document).flatMap(({ came, from }) =>
    came === "unpacked" && from !== null ? [from] : [],
  );
/** Whether a reason stands with a place flagged on a document or with a redaction of it. */
const isMarked = (state: State, document: Document): boolean =>
  state.rows(
    sql`SELECT 1 AS one FROM ${CANDIDATE} WHERE document = ${document} UNION ALL SELECT 1 FROM ${REDACTION} WHERE document = ${document} AND state <> 'gone' LIMIT 1`,
  ).length > 0;
/** Whether a member said of a document that a posted copy matches it, which the edge to that copy gives the reason of. */
function isMatched(state: State, ctx: CallContext, document: Document): boolean {
  const { edges } = must(readBundle(state.given.record, ctx, document), "a document's bundle");
  return edges.some(({ target }) => {
    const matches = corroborationOf(state.given.reviewing, ctx, target);
    return matches.ok && matches.value.some(({ record }) => record === document);
  });
}
