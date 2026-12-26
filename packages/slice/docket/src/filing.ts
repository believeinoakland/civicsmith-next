// How a filing comes to be, in the one way there is: judged before any transaction (`foreseeFiling`), and judged again
// in the transaction that files it (`fileFor`), since all but what was taken out of a copy may have changed.
import { type ArrivalId, arrivalsOf, type InformationId } from "@civicsmith/intake-capture";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { type Actor, allocateId, type Transaction } from "@civicsmith/kernel-store";
import type { EntryFrom } from "@civicsmith/slice-public-docket";
import type * as C from "../contract.ts";
import { cameBy, cameSent, shownArrival, type Taken, tellable } from "./arrivals.ts";
import { FILING_ID } from "./declare.ts";
import {
  type Came,
  filedAs,
  filingHeld,
  filingsOn,
  type Held,
  holdsDocument,
  type Part,
  parted,
  seesFiling,
  standing,
  statedTo,
} from "./held.ts";
import {
  comesAnew,
  copyRefused,
  documentRefused,
  type Edition,
  editionOf,
  filedAlready,
  keyAloneRemoved,
  saidRefused,
  sameFiled,
  sameFrom,
  statedOf,
  statedRefused,
  subjectsOf,
} from "./judge.ts";
import type { Move } from "./stands.ts";
import { actRefused, add, inSession, State } from "./state.ts";
import { ACT, FILING, SESSION, STATED, WORDS } from "./tables.ts";
import { accept, fieldFact, must, refuse } from "./values.ts";
import { withdrawalOf } from "./withdrawal.ts";

type Refused = C.NotFiled | "not_a_session" | "capability_missing";

/** A filing judged and not made: what it is, the call it was judged in, and what only waiting could tell. */
class Foreseen {
  readonly ctx: CallContext;
  readonly filing: C.FilingToMake;
  /** The originals of the document's copy from which nothing was taken but a key to a session. */
  readonly keys: ReadonlySet<string>;
  constructor(ctx: CallContext, filing: C.FilingToMake, keys: ReadonlySet<string>) {
    this.ctx = ctx;
    this.filing = filing;
    this.keys = keys;
  }
}

/** Whom a filing is from, `null` for a kind that says nothing of it. */
const fromOf = (states: C.FilingStated): EntryFrom | null => ("from" in states ? states.from : null);

/** How the others on the document that nobody has taken back came, on that edition. */
const takenBy = (on: readonly Held[], edition: number): Taken => {
  const came = on.flatMap((one) =>
    one.stated.edition === edition && one.moved.did !== "taken_back" && one.came !== null ? [one.came] : [],
  );
  return {
    by: new Set(came.flatMap(({ arrival }) => arrival ?? [])),
    unsure: came.some(({ arrival }) => arrival === null),
  };
};
/** The arrival by which the same was sent to the docket, from the same and about the same edition, whose filings were
 *  each taken back, and that no other filing came by since; `null` where there is none, or more than one. Of what is
 *  from somebody else, or of a filing that says no more from whom it was, the rule is gone by as of any other. */
const sentBefore = (
  state: State,
  ctx: CallContext,
  on: readonly Held[],
  { edition, from }: Extract<C.FilingStated, { readonly kind: "response" }>,
  taken: Taken,
): ArrivalId | null => {
  const known = on.flatMap((one) => {
    const { item, moved, came, stated } = one;
    if (item === null || moved.did !== "taken_back" || stated.edition !== edition) return [];
    if (came?.arrival == null || taken.by.has(came.arrival)) return [];
    const said = statedTo(state, ctx, one);
    return said !== null && "from" in said && sameFrom(said.from, from) ? [came.arrival] : [];
  });
  const [one, ...more] = new Set(known);
  return one !== undefined && more.length === 0 ? one : null;
};

/** Judges a filing whole, waiting for nothing; and answers its edition and how it came. */
// canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
function judged(
  state: State,
  ctx: CallContext,
  { states: given, rests, found }: C.FilingToMake,
  keys: ReadonlySet<string>,
): Outcome<{ readonly edition: Edition; readonly came: Came | null }, Refused, OffendingItems> {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const states = statedOf(given);
  const { kind } = states;
  const named = rests?.document ?? null;
  const edition = editionOf(state, states);
  if (!edition.ok) return edition;
  const unfit = documentRefused(state, ctx, kind, named) ?? statedRefused(state, ctx, edition.value, states, null);
  if (unfit !== null) return unfit;
  if (rests === null || named === null) return accept({ edition: edition.value, came: null });
  const document = named as InformationId;
  const { ref } = edition.value;
  // A response that was sent is what was sent, whatever copies the team made with the same bytes.
  const copy = found.by === "sent" ? null : copyRefused(state, ctx, kind, document, keys);
  if (copy !== null) return copy;
  const same = sameFiled(state, ctx, ref, document, { kind, from: fromOf(states) });
  const standsStill = same.find(({ withdrawn }) => !withdrawn);
  if (standsStill !== undefined) return filedAlready(standsStill.held);
  const sent = found.by === "sent" ? cameSent(state, document, found.arrival) : null;
  if (states.kind !== "response") return accept({ edition: edition.value, came: sent });

  const on = filingsOn(state, ref.case, document);
  const taken = takenBy(on, ref.edition);
  const { received } = states;
  const came =
    sent !== null
      ? accept(sent)
      : cameBy(state, ctx, {
          document,
          received,
          named: rests.came,
          known: sentBefore(state, ctx, on, states, taken),
          taken,
        });
  if (!came.ok) return refuse(came.code, { items: [document] });
  const [before] = same;
  if (before !== undefined && !comesAnew(state, ctx, { document, came: came.value, received }))
    return filedAlready(before.held);
  return accept({ edition: edition.value, came: came.value });
}

/** What filing answers, and every act that moves a filing. */
export const filedOf = (state: State, ctx: CallContext, held: Held): C.Filed => ({
  filing: held.filing,
  stands: standing(state, ctx, held),
});

export const foreseeFiling: typeof C.foreseeFiling = async (docket, ctx, filing) => {
  const state = State.of(docket);
  const keep = (keys: ReadonlySet<string>) => accept(new Foreseen(ctx, filing, keys) as unknown as C.FilingForeseen);
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { states, rests, found } = filing;
  // Filing it answers the filing that its item is already, whatever this one states.
  if (found.by === "sent" && filedAs(state, found.item) !== null) return keep(new Set());
  const document = rests?.document ?? null;
  const asked = states.kind === "statement" && document !== null && holdsDocument(state, ctx, document);
  const keys = asked ? await keyAloneRemoved(state, ctx, document) : new Set<string>();
  const one = judged(state, ctx, filing, keys);
  return one.ok ? keep(keys) : one;
};

// ---- writing it ----

/** One act on a filing as it is written: what was done, its words by their parts, and the document in force. */
export type ActDone = {
  readonly did: Move | "marked_pressure" | "unmarked_pressure" | "expunged";
  readonly document: InformationId | null;
  readonly words: Partial<Record<Part, string>>;
  readonly entry?: number;
  readonly day?: string;
  readonly because?: C.DeclinedFor;
  readonly pressure?: C.PressureKind | null;
  readonly expunged?: C.ExpungedPlace["at"];
  readonly contestEnded?: number | null;
  readonly contestBegun?: number | null;
};
/** Writes the next act on a filing, with its words and the session that delivered it. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export function writeAct(
  state: State,
  tx: Transaction,
  by: { readonly caller: Actor | null; readonly session: string | null },
  filing: C.FilingId,
  act: number,
  done: ActDone,
): void {
  add(tx, ACT, {
    filing,
    act,
    did: done.did,
    by_actor: by.caller ?? "",
    at: state.instant(),
    entry: done.entry ?? null,
    day: done.day ?? null,
    because: done.because ?? null,
    pressure: done.pressure ?? null,
    expunged: done.expunged ?? null,
    contest_ended: done.contestEnded ?? null,
    contest_begun: done.contestBegun ?? null,
  });
  for (const [part, words] of Object.entries(done.words))
    add(tx, WORDS, { filing, act, part, document: done.document, words });
  if (by.session !== null) add(tx, SESSION, { filing, act, session: by.session });
}
/** Writes what an act of filing or restating states, and answers its words as `writeAct` takes them. */
export function writeStated(
  tx: Transaction,
  filing: C.FilingId,
  act: number,
  document: InformationId | null,
  states: C.FilingStated,
): { readonly states: string } {
  const { kept, words } = parted(states);
  add(tx, STATED, {
    filing,
    act,
    edition: kept.edition,
    document,
    who: kept.who,
    received: kept.received,
    goes_on: kept.goesOn,
    contests: kept.contests === null ? null : Number(kept.contests),
  });
  return { states: canonicalJson(words as unknown as JsonValue) };
}

/** How a filing came to notice: where a member files it, whether something the team watches or sweeps had brought its
 *  document in, or what that was made from, which is a fetch that no member stood behind. */
// canon:3r4djs — How responses are found and placed after publication
function foundBy(state: State, document: InformationId | null, by: C.FilingToMake["found"]["by"]): C.FoundBy {
  if (by !== "member") return by;
  const passed = new Set<string>();
  for (let one = document; one !== null && !passed.has(one); ) {
    passed.add(one);
    const [arrived] = arrivalsOf(state.given.capturing, one);
    if (arrived?.came === "fetched" && arrived.by === null) return "watch";
    one = arrived?.from ?? null;
  }
  return "member";
}

// canon:5x14zt — The case changes only through evidence, and a member's act puts a relevant reply on the docket at once
export const fileFor: typeof C.fileFor = (docket, open, ctx, foreseen) => {
  const state = State.of(docket);
  if (!(foreseen instanceof Foreseen) || foreseen.ctx !== ctx)
    throw new TypeError("docket: a filing is made of what was foreseen in the same call");
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const { rests, found } = foreseen.filing;
  const states = statedOf(foreseen.filing.states);
  const item = found.by === "sent" ? found.item : null;
  // Two members who file one item make one filing.
  const already = item === null ? null : filedAs(state, item);
  if (already !== null)
    return seesFiling(state, ctx, already)
      ? accept(filedOf(state, ctx, already))
      : refuse("document_unknown", {
          items: rests === null ? [] : [rests.document as InformationId],
          facts: [fieldFact("document")],
        });
  const one = judged(state, ctx, foreseen.filing, foreseen.keys);
  if (!one.ok) return one;

  const { edition, came } = one.value;
  const tx = state.join(open);
  const document = (rests?.document ?? null) as InformationId | null;
  const year = new Date(state.given.clock.now()).getUTCFullYear();
  const filing = must(allocateId(tx, FILING_ID, year, null), "a filing's id");
  add(tx, FILING, {
    filing,
    case_id: edition.ref.case,
    project: edition.signed.project,
    kind: states.kind,
    document,
    item,
    found: foundBy(state, document, found.by),
    by_actor: ctx.caller,
    at: state.instant(),
    came: came?.how ?? null,
    arrival: came?.arrival ?? null,
    through_inbox: came === null ? null : Number(came.throughInbox),
    arrived_on: came?.arrivedOn ?? null,
  });
  const words = writeStated(tx, filing, 1, document, states);
  const contestBegun = "contests" in states && states.contests ? states.edition : null;
  writeAct(state, tx, ctx, filing, 1, { did: "filed", document, words, contestBegun });
  const held = filingHeld(state, filing);
  if (held === null) throw new Error(`docket: ${filing} was written and isn't there`);
  return accept(filedOf(state, ctx, held));
};

// ---- what may be judged before there is a filing ----

export const judgeOutline: typeof C.judgeOutline = (docket, ctx, outline) => {
  const state = State.of(docket);
  const about = "states" in outline ? statedOf(outline.states) : outline;
  const edition = editionOf(state, about);
  if (!edition.ok) return edition;
  const { kind } = about;
  const { document } = outline;
  const unseen = document === null ? null : documentRefused(state, ctx, kind, document);
  const unfit =
    unseen ??
    ("states" in outline
      ? statedRefused(state, ctx, edition.value, statedOf(outline.states), null)
      : saidRefused(state, edition.value, outline.kind, outline.from));
  if (unfit !== null) return unfit;
  if (document === null) return accept(true);
  const its = document as InformationId;
  const copy = copyRefused(state, ctx, kind, its, null);
  if (copy !== null) return copy;
  const from = "from" in about ? (about.from as EntryFrom) : null;
  // By which arrival it came isn't asked, so what a sender withdrew may be what they sent again.
  const [same] = sameFiled(state, ctx, edition.value.ref, its, { kind, from }).filter(({ withdrawn }) => !withdrawn);
  return same === undefined ? accept(true) : filedAlready(same.held);
};

export const subjectsNamed: typeof C.subjectsNamed = (docket, ref) => {
  const edition = editionOf(State.of(docket), ref);
  return edition.ok ? accept(subjectsOf(edition.value.signed)) : edition;
};

// canon:rmtktn — The consequences of a change are written before the record of the change
export const filingOfItem: typeof C.filingOfItem = (docket, ctx, item) => {
  const state = State.of(docket);
  const held = filedAs(state, item);
  if (held === null) return accept(null);
  if (!seesFiling(state, ctx, held)) return refuse("filing_unknown", { items: [item] });
  return accept({ ...filedOf(state, ctx, held), withdrawn: withdrawalOf(state, ctx, held)?.day ?? null });
};
// ---- the ops ----

export async function arrivalsRun(state: State, ctx: CallContext, args: { readonly document: string }) {
  if (!inSession(ctx)) return refuse("not_a_session");
  const { document } = args;
  if (!holdsDocument(state, ctx, document))
    return refuse("document_unknown", { items: [document as InformationId], facts: [fieldFact("document")] });
  const { arrivals, whole } = tellable(state, ctx, document);
  return accept({ arrivals: arrivals.map(shownArrival), whole });
}

export async function fileRun(
  state: State,
  ctx: CallContext,
  args: Pick<C.FilingToMake, "states" | "rests">,
): Promise<Outcome<C.Filed, Refused, OffendingItems>> {
  const docket = state as unknown as C.Docket;
  const foreseen = await foreseeFiling(docket, ctx, { ...args, found: { by: "member" } });
  if (!foreseen.ok) return foreseen;
  return state.transact(ctx, (tx) => fileFor(docket, tx, ctx, foreseen.value));
}
