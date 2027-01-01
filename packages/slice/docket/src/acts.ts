// The acts on a filing: stating it anew, taking it back, declining to list it, and marking it as pressure. Each judges
// all in its own transaction and writes one act, whose row says what of it others act on: which edition the filing
// contests from then on, or no longer, and a mark of pressure put on or taken off.
import { arrivalsOf, type InformationId } from "@civicsmith/intake-capture";
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems, Op } from "@civicsmith/kernel-ops";
import { purgedBundle, wholeRestriction } from "@civicsmith/kernel-record";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { DraftMark } from "@civicsmith/kernel-work";
import type * as C from "../contract.ts";
import { tellable } from "./arrivals.ts";
import { filedOf, writeAct, writeStated } from "./filing.ts";
import { filingSeen, type Held, holdsDocument, pressureNow, removedFrom, saidOn, standing, statedTo } from "./held.ts";
import {
  comesAnew,
  copyRefused,
  documentRefused,
  editionOf,
  filedAlready,
  keyAloneRemoved,
  type Refusal,
  sameFiled,
  sameFrom,
  statedOf,
  statedRefused,
  unknownFiling,
} from "./judge.ts";
import { isOwed, type Moving, mayNow, mustBeListed } from "./stands.ts";
import { actRefused, inSession, owns, type State } from "./state.ts";
import { STATED } from "./tables.ts";
import { accept, editionFact, fieldFact, refuse, textRefused } from "./values.ts";
import { withdrawalOf } from "./withdrawal.ts";

type ArgsOf<O> = O extends Op<infer A, infer _T, infer _K, infer _N> ? A : never;
type CodesOf<O> = O extends Op<infer _A, infer _T, infer K, infer _N> ? K : never;
type Answer<O, T = C.Filed> = Outcome<T, CodesOf<O>, OffendingItems>;

/** Refuses an act on a filing that changed since it was read, or that stands so that it may not be moved so. */
// canon:343836 — A write over a stale base is never silently applied
function unmoved(
  stands: C.FilingStands,
  held: Held,
  seen: string,
  moving: Moving,
): Refusal<C.FilingMoved | C.FilingSettled> {
  const items = [held.filing];
  if (held.seen !== seen) return refuse("filing_moved", { items });
  return mayNow(stands, moving) ? null : refuse("filing_settled", { items });
}
/** The edition a filing contests, as it states now. */
const contested = ({ stated }: Held): number | null => (stated.contests === true ? stated.edition : null);

// ---- stating it anew ----

type Drafted = { readonly words: string; readonly drafted: DraftMark | null };
/** The mark of words stated in place of others: that of a machine's draft stays, as edited where they differ, unless
 *  they bring another draft's. */
// canon:711200 — A published case says, from the record, which of its parts the assistant drafted
function markOf(was: Drafted, now: Drafted): DraftMark | null {
  const { drafted: before } = was;
  if (before === null || (now.drafted !== null && now.drafted.draft !== before.draft)) return now.drafted;
  const edited = before.edited || now.drafted?.edited === true || now.words !== was.words;
  return { draft: before.draft, edited };
}
/** What is stated anew, with what stays of what was stated: the marks of a machine's drafts; and the filing it stands in
 *  place of, where the call may not see that one, so that it was shown none, and states it as from the same. */
function withWhatStays(
  state: State,
  ctx: CallContext,
  was: C.FilingStated | null,
  now: C.FilingStated,
): C.FilingStated {
  if (now.kind === "outcome" || now.kind === "disclosure") {
    if (was?.kind !== now.kind) return now;
    const drafted = markOf({ words: was.says, drafted: was.drafted }, { words: now.says, drafted: now.drafted });
    return { ...now, drafted };
  }
  if (now.kind === "reaction") {
    if (was?.kind !== "reaction" || was.summary === null || now.summary === null) return now;
    return { ...now, summary: { ...now.summary, drafted: markOf(was.summary, now.summary) } };
  }
  if (now.kind !== "response" || was?.kind !== "response") return now;
  const hidden = now.inPlaceOf === null && was.inPlaceOf !== null && filingSeen(state, ctx, was.inPlaceOf) === null;
  return hidden && sameFrom(was.from, now.from) ? { ...now, inPlaceOf: was.inPlaceOf } : now;
}

/** Whether everybody who may see a document, or could as it last was, may see its copy. */
function allSee(state: State, document: string, copy: string): boolean {
  const { record } = state.given;
  const [its, copys] = [document, copy].map((one) => wholeRestriction(record, one as InformationId));
  if (copys == null) return true;
  return its != null && its.every((project) => copys.includes(project));
}

/** The documents of which a copy may take the place of what a filing rests on: the one in force; and, of those that the
 *  call may see, each that the filing rested on before, and the original of the one it was made on, so that a better copy
 *  of the same original takes a worse one's place. It doesn't go by what the copy in force was made from: copies of two
 *  originals may have the same bytes, and the other one is nothing that this filing is of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function originalsOf(state: State, ctx: CallContext, held: Held): ReadonlySet<string> {
  const { filing, document: first, stated } = held;
  if (first === null || stated.document === null) return new Set([stated.document].flatMap((one) => one ?? []));
  const seen = (all: readonly (string | null)[]) =>
    new Set(all.flatMap((one) => (one !== null && holdsDocument(state, ctx, one) ? [one] : [])));
  const made = seen(
    arrivalsOf(state.given.capturing, first).map(({ came, from }) => (came === "redacted" ? from : null)),
  );
  const rested = state
    .rows(sql`SELECT document FROM ${STATED} WHERE filing = ${filing}`)
    .map(({ document }) => (document === null ? null : String(document)));
  return new Set([stated.document, ...seen([first, ...rested]), ...(made.size === 1 ? made : [])]);
}
/** The document a filing rests on once it is stated anew, or why the copy given can't stand in its place. A copy that a
 *  purge took leaves the first document to be copied again. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:yz1ber — There are no confidential docket entries
function restsOn(
  state: State,
  ctx: CallContext,
  held: Held,
  copy: string | null,
  keys: ReadonlySet<string>,
): Outcome<InformationId | null, C.DocumentUnknown | C.DocumentMissing | C.CopyNotFitting, OffendingItems> {
  const now = held.stated.document;
  const purged = now !== null && purgedBundle(state.given.record, now);
  if (copy === null) return purged ? refuse("document_unknown", { facts: [fieldFact("copy")] }) : accept(now);
  const unseen = documentRefused(state, ctx, held.kind, copy, "copy");
  if (unseen !== null) return unseen;
  const its = copy as InformationId;
  const before = purged ? held.document : now;
  const unfit = refuse("copy_not_fitting", { items: [its] });
  const of = purged ? new Set<string>(before === null ? [] : [before]) : originalsOf(state, ctx, held);
  const made = arrivalsOf(state.given.capturing, its).flatMap(({ came, from }) =>
    came === "redacted" && from !== null && of.has(from) ? [from] : [],
  );
  // Nobody who sees the filing now may lose sight of it.
  if (before === null || its === now || made.length === 0 || !allSee(state, before, its)) return unfit;
  if (held.kind === "response") {
    // It is what was sent only where it came by the very arrival that the response is kept to have come by.
    const by = held.came?.arrival ?? null;
    const sent = by !== null && tellable(state, ctx, its).arrivals.some(({ arrival }) => arrival === by);
    return sent ? accept(its) : unfit;
  }
  return copyRefused(state, ctx, held.kind, its, new Set(made.filter((one) => keys.has(one)))) ?? accept(its);
}

type Restated = Answer<typeof C.restateFiling>;
export async function restateRun(
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.restateFiling>,
): Promise<Restated> {
  const { copy } = args;
  const asked = copy !== null && args.states.kind === "statement" && inSession(ctx) && holdsDocument(state, ctx, copy);
  const keys = asked ? await keyAloneRemoved(state, ctx, copy) : new Set<string>();
  return state.transact(ctx, (tx) => restated(state, tx, ctx, args, keys));
}
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
function restated(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  args: ArgsOf<typeof C.restateFiling>,
  keys: ReadonlySet<string>,
): Restated {
  const refused = actRefused(state, ctx);
  if (refused !== null) return refuse(refused);
  const held = filingSeen(state, ctx, args.filing);
  if (held === null) return unknownFiling(args.filing);
  const { filing, kind, stated } = held;
  const stands = standing(state, ctx, held);
  const still = unmoved(stands, held, args.seen, "restate");
  if (still !== null) return still;
  const items = [filing];
  const given = statedOf(args.states);
  if (given.kind !== kind || given.case !== held.case) return refuse("kind_fixed", { items });
  if (held.item !== null && given.edition !== stated.edition)
    return refuse("submission_other", { items, facts: [editionFact(stated.edition)] });
  const edition = editionOf(state, given);
  if (!edition.ok) return edition;

  const was = statedTo(state, ctx, held);
  const states = withWhatStays(state, ctx, was, given);
  const from = "from" in states ? states.from : null;
  const ends = isOwed(kind, stated.who, stands) && !mustBeListed(kind, from?.who ?? null);
  if (ends && !owns(state, ctx, held.project)) return refuse("owner_decides", { items });
  if (states.kind === "response" && states.inPlaceOf === filing)
    return refuse("nothing_replaced", { facts: [fieldFact("in_place_of")] });
  const unfit = textRefused("why", args.why) ?? statedRefused(state, ctx, edition.value, states, was);
  if (unfit !== null) return unfit;
  const rests = restsOn(state, ctx, held, args.copy, keys);
  if (!rests.ok) return rests;
  const document = rests.value;

  // What stays as it was filed isn't judged again.
  const sameAsWas =
    was !== null &&
    was.edition === states.edition &&
    document === stated.document &&
    (from === null || ("from" in was && sameFrom(was.from, from)));
  if (!sameAsWas) {
    const on = new Set([held.document, stated.document, document].flatMap((one) => one ?? []));
    const same = [...on].flatMap((one) => sameFiled(state, ctx, edition.value.ref, one, { kind, from }, filing));
    const [other] = [...same.filter(({ withdrawn }) => !withdrawn), ...same];
    if (other !== undefined) {
      const { came, document: first } = held;
      const own =
        states.kind === "response" && came !== null && first !== null
          ? { document: first, came, received: states.received }
          : null;
      if (!other.withdrawn || own === null || !comesAnew(state, ctx, own)) return filedAlready(other.held);
    }
  }

  const act = held.acts + 1;
  const [before, after] = [contested(held), "contests" in states && states.contests ? states.edition : null];
  const words = { ...writeStated(tx, filing, act, document, states), reason: args.why };
  const contest = before === after ? {} : { contestEnded: before, contestBegun: after };
  writeAct(state, tx, ctx, filing, act, { did: "restated", document, words, ...contest });
  return moved(state, ctx, filing);
}
/** What an act answers of the filing it moved. */
function moved(state: State, ctx: CallContext, filing: C.FilingId): { readonly ok: true; readonly value: C.Filed } {
  const now = filingSeen(state, ctx, filing);
  if (now === null) throw new Error(`docket: ${filing} is out of the sight of who moved it`);
  return accept(filedOf(state, ctx, now));
}

// ---- taking it back, and declining to list it ----

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:5zc3q9 — A docket entry is taken back by a later entry with a reason, never deleted
export const takeBackRun = async (
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.takeBackFiling>,
): Promise<Answer<typeof C.takeBackFiling>> =>
  state.transact(ctx, (tx): Answer<typeof C.takeBackFiling> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = filingSeen(state, ctx, args.filing);
    if (held === null) return unknownFiling(args.filing);
    const { filing, kind, stated } = held;
    const items = [filing];
    const stands = standing(state, ctx, held);
    if (!owns(state, ctx, held.project)) {
      if (held.by !== ctx.caller) return refuse("not_the_filer", { items });
      if (isOwed(kind, stated.who, stands)) return refuse("owner_decides", { items });
    }
    const unfit = unmoved(stands, held, args.seen, "take_back") ?? textRefused("reason", args.reason);
    if (unfit !== null) return unfit;
    writeAct(state, tx, ctx, filing, held.acts + 1, {
      did: "taken_back",
      document: saidOn(state, held),
      words: { reason: args.reason },
      contestEnded: contested(held),
      pressure: pressureNow(state, ctx, filing)?.kind ?? null,
    });
    return moved(state, ctx, filing);
  });

/** Of what each cause may be said. Of a filing whose words were expunged nothing is left that bears out another. */
// canon:yq4kcs — Only the submitter redacts its own material
// canon:cdnz03 — Anyone without standing may submit; listing it publicly is the team's decision
// canon:d5kpaf — An expunging leaves a tombstone, never the content
const DECLINED: Readonly<
  Record<
    C.DeclinedFor,
    (of: { readonly kind: C.FilingKind; readonly listed: boolean; readonly gone: boolean }) => boolean
  >
> = {
  redacted: ({ kind, gone }) => !gone && (kind === "response" || kind === "statement" || kind === "reaction"),
  nothing_to_disclose: ({ kind, gone }) => !gone && kind === "disclosure",
  expunged: ({ gone }) => gone,
  not_listed: ({ listed, gone }) => !gone && !listed,
};
// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
// canon:39yen6 — The docket says that a response was withdrawn before it was listed, with the day, without name or text
export const declineRun = async (
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.declineFiling>,
): Promise<Answer<typeof C.declineFiling>> =>
  state.transact(ctx, (tx): Answer<typeof C.declineFiling> => {
    if (!inSession(ctx)) return refuse("not_a_session");
    const held = filingSeen(state, ctx, args.filing);
    if (held === null) return unknownFiling(args.filing);
    const { filing, kind, stated } = held;
    const items = [filing];
    if (!owns(state, ctx, held.project)) return refuse("not_an_owner", { items });
    const still = unmoved(standing(state, ctx, held), held, args.seen, "decline");
    if (still !== null) return still;
    const listed = mustBeListed(kind, stated.who);
    const withdrawn = withdrawalOf(state, ctx, held)?.owes === "response_withdrawn";
    const gone = removedFrom(state, held) !== null;
    const may = DECLINED[args.because]({ kind, listed, gone });
    if (listed && (withdrawn || !(may || gone))) return refuse("must_be_listed", { items });
    // A cause that isn't so of the filing would stand on the record as if it were.
    if (!may) return refuse("cause_not_so", { items, facts: [fieldFact("because")] });
    const text = textRefused("reason", args.reason);
    if (text !== null) return text;
    const document = saidOn(state, held);
    const { because, reason } = args;
    writeAct(state, tx, ctx, filing, held.acts + 1, { did: "declined", document, words: { reason }, because });
    return moved(state, ctx, filing);
  });

// ---- pressure ----

type Marked = { readonly filing: C.FilingId; readonly pressure: C.Pressure | null };
// canon:2ch1t7 — Pressure is evidence
// canon:756rbf — Pressure against the team or its supporters is recorded as evidence wherever it arrives
export const markRun = async (
  state: State,
  ctx: CallContext,
  args: ArgsOf<typeof C.markPressure>,
): Promise<Answer<typeof C.markPressure, Marked>> =>
  state.transact(ctx, (tx): Answer<typeof C.markPressure, Marked> => {
    const refused = actRefused(state, ctx);
    if (refused !== null) return refuse(refused);
    const held = filingSeen(state, ctx, args.filing);
    if (held === null) return unknownFiling(args.filing);
    const text = textRefused("note", args.note);
    if (text !== null) return text;
    const { filing } = held;
    const { pressure, note } = args;
    // What a member said is kept, though no mark stood any more; what others act on is the mark put on or taken off.
    const did = pressure === null ? "unmarked_pressure" : "marked_pressure";
    const mark = pressure ?? pressureNow(state, ctx, filing)?.kind ?? null;
    const words = { pressure: note };
    writeAct(state, tx, ctx, filing, held.acts + 1, { did, document: saidOn(state, held), words, pressure: mark });
    return accept({ filing, pressure: pressureNow(state, ctx, filing) });
  });
