// A document open to the team, limited to named projects with all that was cut or made from it.
import {
  armCapture,
  arrivalsOf,
  arrivalsUntold,
  documentsSeen,
  type HeldOpenly,
  holdersOf,
  holdingOf,
  type InformationId,
  type LimitRefused,
  limitDocuments,
  madeFrom,
  REASON_MAX,
} from "@civicsmith/intake-capture";
import { fitLinks } from "@civicsmith/intake-review";
import type { Id, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, joinedOf, type OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, readBundle } from "@civicsmith/kernel-record";
import type * as C from "../contract.ts";
import { openAmong, reached, withAll } from "./made-from.ts";
import { addressIn, factsOf, isSeen, isSession, type State } from "./state.ts";
import { accept, isLine, isReason, refuse } from "./values.ts";

type Document = Id<string>;
type Limiting = {
  readonly documents: readonly string[];
  readonly projects: readonly string[];
  readonly reason: string;
};

type Refusal =
  | "not_a_session"
  | "words_malformed"
  | "document_unknown"
  | C.LimitedAlready
  | C.NotTheReceiver
  | LimitRefused
  | C.BroughtByAnother
  | HeldOpenly
  | C.RestsElsewhere;
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export async function limitRun(
  state: State,
  ctx: CallContext,
  args: Limiting,
): Promise<
  Outcome<{ readonly limited: readonly InformationId[]; readonly othersMayHaveRead: true }, Refusal, OffendingItems>
> {
  const { captureHold, reviewing } = state.given;
  const projects = args.projects as readonly Id<string>[];
  const limitThem = () =>
    state.transact(ctx, (tx) => {
      if (!isSession(ctx)) return refuse("not_a_session");
      const isAddress = args.documents.some((document) => addressIn(state, ctx, document, args.reason) !== null);
      if (!isLine(args.reason, REASON_MAX) || !isReason(args.reason) || isAddress) return refuse("words_malformed");
      const judged = limitable(state, ctx, args.documents as readonly Document[], projects);
      if (!judged.ok) return judged;
      const documents = judged.value;
      fitLinks(reviewing, tx, ctx, documents, projects);
      const limited = limitDocuments(captureHold, tx, ctx, documents, projects, args.reason);
      if (limited.ok) return accept({ limited: documents, othersMayHaveRead: true } as const);
      return refuse(limited.code === "restriction_cited" ? "rests_elsewhere" : limited.code, itemsIn(limited));
    });
  const first = limitThem();
  // Only of who may limit them, and with no transaction open, since a look writes.
  const isOver =
    !first.ok && first.code === "rests_elsewhere" && lookAgain(state, args.documents as readonly Document[], projects);
  const done = isOver ? limitThem() : first;
  if (done.ok) await armCapture(state.given.capturing);
  return done;
}

/** The documents a refusal from below names; nothing where it names none, since an empty list would tell of something
 *  that the caller may not see. */
export const itemsIn = (refused: object): { readonly items?: readonly Id<string>[] } =>
  "items" in refused && (refused.items as readonly unknown[]).length > 0
    ? { items: refused.items as readonly Id<string>[] }
    : {};

/** The documents that limiting some takes: those, every file cut from them and every open copy made from any of these. */
const takenBy = (state: State, named: readonly Document[]): ReadonlySet<Document> =>
  new Set([...named, ...openAmong(state, withAll(state, named))]);

/** Has every package that writes what rests on a document no more look at its own, and answers whether one did, so that
 *  it is worth judging again. What a look finds is told to nobody here. */
function lookAgain(state: State, named: readonly Document[], projects: readonly Id<string>[]): boolean {
  const looks = [...state.resting.values()].flatMap(({ look }) => look ?? []);
  if (looks.length === 0) return false;
  const all = [...takenBy(state, named)];
  const every = state.given.everyProject();
  return looks.map((look) => attempt(() => (look(all, projects, every), true))).includes(true);
}

/** Judges all that this package judges of a limiting, and answers everything that it takes: the documents named, every
 *  file cut from them and every open copy made from any of these. A copy that is limited already stays as it is, and
 *  the open copies made from it go along. */
function limitable(state: State, ctx: CallContext, named: readonly Document[], projects: readonly Id<string>[]) {
  const { captureHold } = state.given;
  const unseen = named.filter((one) => !isSeen(state, ctx, one));
  if (unseen.length > 0) return refuse("document_unknown", { items: unseen });
  const open = new Set(openAmong(state, named));
  const limited = named.filter((one) => !open.has(one));
  if (limited.length > 0) return refuse("limited_already", { items: limited });
  const all = takenBy(state, named);

  const others = new Bringers(state, ctx, all);
  const byAnother = [...all].filter((one) => others.of(one) === "told");
  const holds = (one: Document) => holdingOf(captureHold, one).holder === ctx.caller;
  // Of one that another member alone brought in, the caller is told that it isn't theirs, and nothing more.
  const isTheirs = (one: Document) =>
    named.includes(one) ? !holds(one) && !(byAnother.includes(one) && others.isBroughtByCaller(one)) : isHandedOn(one);
  function isHandedOn(one: Document): boolean {
    const { holder, receivedBy } = holdingOf(captureHold, one);
    if (holder === ctx.caller) return false;
    // Nobody holds what its bringer held and what was handed on alike, once that member has left.
    return holder === null ? receivedBy !== null && state.given.activeMember(receivedBy) : holder !== receivedBy;
  }
  const theirs = [...all].filter(isTheirs);
  if (theirs.length > 0) return refuse("not_the_receiver", { items: theirs });
  // Said before anything else that stands in the way: whoever captured a page is told that it is public.
  const published = [...all].filter((one) => wasPublished(state, one));
  if (published.length > 0) return refuse("public_not_limited", { items: published });
  if (byAnother.length > 0) return refuse("brought_by_another", { items: byAnother });

  const malformed = projectsRefused(ctx, projects);
  if (malformed !== null) return refuse(malformed);
  const openly = heldOpenly(state, ctx, all);
  if (openly.length > 0) return refuse("held_openly", { items: openly.filter((one) => isSeen(state, ctx, one)) });
  const rests = restsOutside(state, all, projects);
  const isUntold = [...all].some((one) => others.of(one) === "untold");
  if (rests === null || rests.length > 0 || isUntold) {
    const { record } = state.given;
    // One that the caller is shown as limited to those projects alone would tell of a project that they don't see.
    // canon:m3nb22 — A count is a disclosure
    const isWithin = (one: Document): boolean => {
      const read = readBundle(record, ctx, one);
      return read.ok && read.value.restrictedTo?.every((project) => projects.includes(project)) === true;
    };
    const items = (rests ?? []).filter((one) => heldAndVisible(record, ctx, one).ok && !isWithin(one));
    return refuse("rests_elsewhere", itemsIn({ items }));
  }
  return accept([...all] as string[] as InformationId[]);
}

/** Whether an arrival shows that a document, or one that it was cut or made from, was fetched or says where it was
 *  published. `limitDocuments` of `intake/capture` judges it whole, once nothing else stands in the way. */
const wasPublished = (state: State, document: Document): boolean =>
  [
    document,
    ...reached([document], (one) => arrivalsOf(state.given.capturing, one).flatMap(({ from }) => from ?? [])),
  ].some(
    (one) =>
      arrivalsOf(state.given.capturing, one).some(({ came }) => came === "fetched" || came === "own_browser") ||
      (factsOf(state, [one])[0]?.address ?? null) !== null,
  );

/** Why projects can't be limited to, judged before anything is asked of them, so that no answer says what rests on a
 *  document in a project that the call hasn't joined. The record judges the rest. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
function projectsRefused(ctx: CallContext, projects: readonly Id<string>[]) {
  if (projects.length === 0 || new Set(projects).size < projects.length) return "restriction_malformed";
  const joined = joinedOf(ctx.sight);
  return joined === "all" || projects.every((one) => joined.includes(one)) ? null : "restriction_unseen";
}

/** Who else brought in a document, or one that it was cut or made from, as the caller may be told it. */
class Bringers {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #all: ReadonlySet<Document>;
  constructor(state: State, ctx: CallContext, all: ReadonlySet<Document>) {
    this.#state = state;
    this.#ctx = ctx;
    this.#all = all;
  }
  /** The member in whose place the caller stands for a document that was handed on to them: whoever brought it in, or,
   *  of a redacted copy, whoever brought in what it was made from; `null` for one that was not handed on. */
  #standsFor(document: Document): string | null {
    const { captureHold, capturing } = this.#state.given;
    const { holder, receivedBy } = holdingOf(captureHold, document);
    if (holder !== this.#ctx.caller || receivedBy === holder) return null;
    let origin = document;
    for (;;) {
      const [first] = arrivalsOf(capturing, origin);
      const isCopy = first?.came === "redacted" && first.from !== null;
      if (!isCopy || factsOf(this.#state, [first.from])[0] === null) break;
      origin = first.from;
    }
    return holdingOf(captureHold, origin).receivedBy;
  }
  isBroughtByCaller(document: Document): boolean {
    return arrivalsOf(this.#state.given.capturing, document).some(({ by }) => by === this.#ctx.caller);
  }
  /** `told` where another member did; `untold` where that would tell of a document that the call may not see, or where
   *  nobody can say whose it was. The making of a copy is no bringing in, and what is limited too is judged there. */
  of(document: Document, named: Document = document, walked: Set<Document> = new Set()): "told" | "untold" | null {
    if (walked.has(document)) return null;
    walked.add(document);
    // Judged of each document by itself: what was handed on beside it makes nobody else's arrival the caller's.
    const stands = new Set<string | null>([this.#ctx.caller, this.#standsFor(named), this.#standsFor(document)]);
    const { capturing } = this.#state.given;
    const arrivals = arrivalsOf(capturing, document).filter(({ from }) => from === null || !this.#all.has(from));
    if (arrivals.some(({ by, came }) => came !== "redacted" && by !== null && !stands.has(by))) return "told";
    let found: "untold" | null = null;
    const untold = arrivalsUntold(capturing, document).filter((one) => !this.#all.has(one));
    // What was cut from a document says itself who brought that in. Of a copy's original nothing says it but the original,
    // so it is lost with that, and so is whatever no arrival says.
    const lost = arrivals.filter(({ came, fromCopy }) => came === "redacted" || fromCopy === true);
    const unsaid = new Set<Document>([...untold, ...lost.flatMap(({ from }) => from ?? [])]);
    for (const source of new Set<Document>([...arrivals.flatMap(({ from }) => from ?? []), ...untold])) {
      const isGone = factsOf(this.#state, [source])[0] === null;
      const brought = isGone ? (unsaid.has(source) ? "untold" : null) : this.of(source, named, walked);
      if (brought === "told" && isSeen(this.#state, this.#ctx, source)) return "told";
      if (brought !== null) found = "untold";
    }
    return found;
  }
}

/** The documents open to the team, none of those to be limited, that hold the bytes of one of them. */
function heldOpenly(state: State, ctx: CallContext, all: ReadonlySet<Document>): readonly Document[] {
  const { capturing, captureHold } = state.given;
  const holders = [...all].flatMap((one) => {
    const capture = documentsSeen(captureHold, ctx, [one])[0]?.capture ?? null;
    return capture === null ? [] : holdersOf(capturing, capture).map((holder) => holder.document);
  });
  return openAmong(
    state,
    [...new Set<Document>(holders)].filter((one) => !all.has(one)),
  );
}

/** What rests on one of the documents, by no edge of the record, and is seen by somebody who sees none of the projects;
 *  `null` where that can't be told. */
function restsOutside(
  state: State,
  all: ReadonlySet<Document>,
  projects: readonly Id<string>[],
): readonly Document[] | null {
  const { given } = state;
  const parts = [...all].flatMap((one) =>
    madeFrom(given.capturing, one)
      .filter((made) => made.as === "register_part" && !all.has(made.document))
      .map((made) => made.document),
  );
  const facts = factsOf(state, parts);
  const found = parts.filter((_, at) => {
    const limitedTo = facts[at]?.limitedTo ?? null;
    return limitedTo === null || limitedTo.some((one) => !projects.includes(one));
  }) as Document[];
  let isTold = true;
  const every = given.everyProject();
  for (const owner of given.resting) {
    const reader = state.resting.get(owner);
    const resting = reader === undefined ? null : attempt(() => reader([...all], projects, every));
    if (resting === null) isTold = false;
    else found.push(...resting);
  }
  return isTold || found.length > 0 ? found : null;
}
function attempt<T>(read: () => T | null): T | null {
  try {
    return read();
  } catch {
    return null;
  }
}
