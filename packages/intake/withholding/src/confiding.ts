// What is limited to named projects: who holds it, and so may share it with more, open it to the team or hand it on.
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
import type { Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ItemOutcome } from "@civicsmith/kernel-ops";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { proposalsTold } from "@civicsmith/kernel-work";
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

/** How many pieces of limited material a member holds, of those limited to a project where one is named: an archive is
 *  one with the files of it that they hold. */
function piecesHeld(state: State, member: Actor, project: Id<string> | null): number {
  const pieces = new Set<Document>();
  const within = new Set<Document>();
  for (const document of limitedHeldBy(state.given.captureHold, member)) {
    if (within.has(document) || (project !== null && !wholeLimits(state, document).includes(project))) continue;
    pieces.add(document);
    for (const file of limitedWithin(state, document)) {
      within.add(file);
      pieces.delete(file);
    }
  }
  return pieces.size;
}
export const heldInConfidence: typeof C.heldInConfidence = (withholding) => async (member) =>
  piecesHeld(State.of(withholding), member, null);
export const heldInProject: typeof C.heldInProject = (withholding) => (project, member) =>
  piecesHeld(State.of(withholding), member, project);

export const heldToShare: typeof C.heldToShare = (withholding, ctx) => {
  const state = State.of(withholding);
  if (!isSession(ctx)) return [];
  const pieces = new Map<Document, readonly Document[]>();
  const within = new Set<Document>();
  for (const document of limitedHeldBy(state.given.captureHold, ctx.caller)) {
    if (within.has(document) || !isSeen(state, ctx, document) || !mayOpen(state, ctx, document).caller) continue;
    const along = alongWith(state, ctx, document);
    pieces.set(document, along);
    for (const one of along) {
      if (one === document) continue;
      within.add(one);
      pieces.delete(one);
    }
  }
  return [...pieces].map(([document, along]) => ({
    document: document as InformationId,
    at: holdingOf(state.given.captureHold, document).at,
    goes: along.map((one) => ({ document: one as InformationId, limitedTo: wholeLimits(state, one) })),
  }));
};
export const limitedHeld: typeof C.limitedHeld = (withholding, ctx, after, limit) =>
  limitedSeen(State.of(withholding).given.captureHold, ctx, after, limitOf(limit, CAPTURE_PAGE_MAX));

// ---- the acts ----

/** Judges each document by itself as all of them stand before the act, and then does the act once, over all that goes
 *  with those that passed. So a file named beside its archive is answered as if it were named alone. */
async function each<K extends string, T extends JsonValue, F extends string = never>(
  state: State,
  ctx: CallContext,
  documents: readonly string[],
  reason: { readonly given: string; readonly isKept: boolean },
  judge: (document: Document) => readonly Document[] | K,
  write: (tx: Transaction, documents: readonly Document[]) => void,
  answer: (documents: readonly Document[]) => T,
  /** Why the whole act is refused, before any document is judged. */
  refusal: () => F | null = () => null,
): Promise<Outcome<readonly ItemOutcome<T, K>[], "not_a_session" | "words_malformed" | F>> {
  const done = state.transact(ctx, (tx) => {
    if (!isSession(ctx)) return refuse("not_a_session");
    const isAddress = documents.some((document) => addressIn(state, ctx, document, reason.given) !== null);
    if (!reason.isKept || isAddress) return refuse("words_malformed");
    const refused = refusal();
    if (refused !== null) return refuse<F>(refused);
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
      openDocuments(state.given.captureHold, tx, ctx, opened, reason, null);
      fitLinks(state.given.reviewing, tx, ctx, opened, null);
    },
    (opened) => ({ opened: opened as readonly InformationId[] }),
  );

/** What goes on with a limited document to the members it is handed to or shared with: the limited files cut from it and
 *  the limited copies made from any of them, as far as the caller holds and sees them. */
const alongWith = (state: State, ctx: CallContext, document: Document): readonly Document[] => [
  document,
  ...limitedAmong(state, withAll(state, [document])).filter(
    (one) => holderOf(state, one) === ctx.caller && isSeen(state, ctx, one),
  ),
];

/** Every project a document is limited to. */
const wholeLimits = (state: State, document: Document): readonly Id<string>[] =>
  holdingOf(state.given.captureHold, document).limitedTo ?? [];

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
// canon:yw3b6b — A hidden project answers as an id that names nothing
export const shareRun = (
  state: State,
  ctx: CallContext,
  args: { readonly documents: readonly string[]; readonly projects: readonly string[]; readonly reason: string },
) => {
  const { documents, reason } = args;
  const projects = args.projects as readonly Id<string>[];
  const isNew = (document: Document): boolean => {
    const limits = wholeLimits(state, document);
    return projects.some((project) => !limits.includes(project));
  };
  return each<
    NotHeld | C.SharedAlready,
    { readonly shared: readonly InformationId[] },
    "restriction_malformed" | "restriction_unseen"
  >(
    state,
    ctx,
    documents,
    { given: reason, isKept: isLine(reason, REASON_MAX) && isReason(reason) },
    (document) => {
      const refused = notHeld(state, ctx, document);
      if (refused !== null) return refused;
      if (!mayOpen(state, ctx, document).caller) return "not_the_receiver";
      const shared = alongWith(state, ctx, document).filter(isNew);
      return shared.length === 0 ? "shared_already" : shared;
    },
    (tx, shared) => {
      openDocuments(state.given.captureHold, tx, ctx, shared, reason, projects);
      // Each has its own projects beside those named, so the links are fitted for those that have the same.
      const alike = new Map<string, { readonly within: readonly Id<string>[]; readonly documents: Document[] }>();
      for (const document of shared) {
        const within = wholeLimits(state, document);
        const key = JSON.stringify([...within].sort());
        const found = alike.get(key);
        if (found === undefined) alike.set(key, { within, documents: [document] });
        else found.documents.push(document);
      }
      for (const { within, documents: fitted } of alike.values())
        fitLinks(state.given.reviewing, tx, ctx, fitted, within);
    },
    (shared) => ({ shared: shared as readonly InformationId[] }),
    () => {
      const isNamed = projects.every((project) => project !== "" && project.trim() === project);
      if (!isNamed || projects.length === 0 || new Set(projects).size !== projects.length)
        return "restriction_malformed";
      return projects.every((project) => state.given.fence(ctx, project) === "open") ? null : "restriction_unseen";
    },
  );
};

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
      const handed = alongWith(state, ctx, document);
      const isTheirs = handed.every((one) => projectsSeen(state, ctx, one).some((p) => state.given.joined(p, to)));
      return to !== ctx.caller && state.given.activeMember(to) && isTheirs ? handed : "cannot_hold";
    },
    (tx, handed) => passDocuments(state.given.captureHold, tx, ctx, handed, to, reason),
    (handed) => ({ handed: handed as readonly InformationId[] }),
  );
/** The projects a document is limited to that the call sees in full. By these alone it is judged whom it may be handed
 *  to: a refusal by any other would tell who takes part in it. */
const projectsSeen = (state: State, ctx: CallContext, document: Document): readonly Id<string>[] =>
  documentsSeen(state.given.captureHold, ctx, [document])[0]?.limitedTo ?? [];

// ---- the list ----

/** The projects a limited document is told to be limited to: those the call sees; and to its holder, who picked them,
 *  those too that everybody may learn of. */
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
const projectsTold = (state: State, ctx: CallContext, document: Document): readonly Id<string>[] =>
  holderOf(state, document) === ctx.caller
    ? wholeLimits(state, document).filter((project) => state.given.fence(ctx, project) === "open")
    : projectsSeen(state, ctx, document);

type Listed = { readonly document: string | null; readonly mine: boolean; readonly after: string | null };
/** The page of limited documents asked for: the one named, where the call sees it; or, page by page, all or the caller's
 *  own. */
function pageAsked(
  state: State,
  ctx: CallContext,
  { document, mine, after }: Listed,
  most: number,
): ReturnType<typeof limitedSeen> {
  const isListed = (one: Document): boolean => !mine || holderOf(state, one) === ctx.caller;
  if (document !== null) {
    const one = document as InformationId;
    const isThere = most > 0 && isSeen(state, ctx, one) && limitedAmong(state, [one]).length > 0 && isListed(one);
    return accept({ items: isThere ? [one] : [], next: null });
  }
  const items: InformationId[] = [];
  let next = after;
  do {
    const page = limitedSeen(state.given.captureHold, ctx, next, most - items.length);
    if (!page.ok) return page;
    items.push(...page.value.items.filter(isListed));
    next = page.value.next;
  } while (next !== null && items.length < most);
  return accept({ items, next });
}

// canon:wtjztg — The evidence stays shared, with named exceptions
export async function limitedRun(state: State, ctx: CallContext, asked: Listed & { readonly limit: number }) {
  if (!isSession(ctx)) return refuse("not_a_session");
  const page = pageAsked(state, ctx, asked, limitOf(asked.limit, CAPTURE_PAGE_MAX));
  if (!page.ok) return page;
  const { items: documents, next } = page.value;
  const items = documents.map((document) => {
    const holding = holdingOf(state.given.captureHold, document);
    return {
      document,
      limitedTo: projectsTold(state, ctx, document),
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
    reasons: seen.redacted !== null || isMarked(state, ctx, document) || isMatched(state, ctx, document),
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
/** Whether a reason stands with a place flagged on a document or with a redaction of it. One that an AI flagged and no
 *  member dealt with is none to a call that isn't told of it, or of its place alone (`redactionsOf`). */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
function isMarked(state: State, ctx: CallContext, document: Document): boolean {
  const told = proposalsTold(state.given.work, ctx, { whole: [], beside: [] });
  const isTold = ({ by_actor, by_assistant, at, state: stands }: Row): boolean => {
    const made = { by: String(by_actor), machine: by_assistant === 1, at: String(at) as Instant };
    return stands === "open" ? told(made, { proposal: null }) !== null : stands !== "looked_at";
  };
  return (
    state.rows(sql`SELECT * FROM ${CANDIDATE} WHERE document = ${document}`).some(isTold) ||
    state.rows(sql`SELECT 1 FROM ${REDACTION} WHERE document = ${document} AND state <> 'gone' LIMIT 1`).length > 0
  );
}
/** Whether a member said of a document that a posted copy matches it, which the edge to that copy gives the reason of. */
function isMatched(state: State, ctx: CallContext, document: Document): boolean {
  const { edges } = must(readBundle(state.given.record, ctx, document), "a document's bundle");
  return edges.some(({ target }) => {
    const matches = corroborationOf(state.given.reviewing, ctx, target);
    return matches.ok && matches.value.some(({ record }) => record === document);
  });
}
