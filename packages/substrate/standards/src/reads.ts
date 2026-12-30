// Standards' reads over the core: a standard with its detail, the standards held under a designation, which edition
// was in force for a body on a date, and an adoption's detail. Each asks the core, under the call's sight, and holds
// nothing of its own.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { EntityId, Page, PositionMalformed } from "@civicsmith/substrate-entities";
import {
  type Adoption,
  type AdoptionHeld,
  adoptionsFor,
  adoptionsOf,
  type BodyAbove,
  binds,
} from "@civicsmith/substrate-norm-binding";
import type * as N from "@civicsmith/substrate-norms";
import { type Norm, type NormId, normOf, normsOfKinds } from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import {
  DESIGNATION_MAX,
  PAGE_MAX,
  parseEditionInForce,
  parseReadStandard,
  parseStandardsByDesignation,
} from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import { dayNumber, trimmedText } from "./shapes.ts";
import { StandardsState } from "./state.ts";

type Answer<T, Codes extends string> = Promise<Outcome<T, Codes, OffendingItems>>;

/** The most norms one page of the core's listing holds. */
const KINDS_PAGE = 500;

/** A standard as standards reads it; the norm must be a standard, whose detail standards validated. The core answers
 *  its detail with its edition's date or its target withheld (`null`) where the call may not read a passage it rests
 *  on, as standards named them, a text kept inside the team included. */
function standardRead(norm: Norm): C.StandardRead {
  return { norm, detail: norm.detail as unknown as C.StandardDetail };
}

/** The standard a norm's id names, as the call may see it. */
function standardOf(
  state: StandardsState,
  ctx: CallContext,
  id: string,
): Outcome<C.StandardRead, N.NormUnknown | C.NotAStandard> {
  const norm = normOf(state.norms, ctx, id as NormId);
  if (!norm.ok) return refuse("norm_unknown");
  if (norm.value.kind !== "standard") return refuse("not_a_standard");
  return accept(standardRead(norm.value));
}

/** Reads the standards the call may see, in the order they were declared after a position, keeping those `keep` admits,
 *  until `limit` and one more are found or none is left. */
function standardsWhere(
  state: StandardsState,
  ctx: CallContext,
  after: string | null,
  limit: number,
  keep: (read: C.StandardRead) => boolean,
): Outcome<C.StandardRead[], PositionMalformed> {
  const kept: C.StandardRead[] = [];
  let cursor = after as NormId | null;
  for (;;) {
    const page = normsOfKinds(state.norms, ctx, { kinds: ["standard"], after: cursor, limit: KINDS_PAGE });
    if (!page.ok) {
      // Standards registered the kind before the core opened, so only a position can be refused.
      if (page.code === "kind_unregistered") throw new TypeError("standards: the core does not hold the kind standard");
      return refuse(page.code);
    }
    for (const norm of page.value.items) {
      const read = standardRead(norm);
      if (!keep(read)) continue;
      kept.push(read);
      if (kept.length > limit) return accept(kept);
    }
    if (page.value.next === null) return accept(kept);
    cursor = page.value.next as NormId;
  }
}

/** Every edition held under a designation that the call may see, in the order they were declared. */
function editionsOf(state: StandardsState, ctx: CallContext, designation: string): C.StandardRead[] {
  const all = standardsWhere(
    state,
    ctx,
    null,
    Number.MAX_SAFE_INTEGER,
    (read) => read.detail.designation === designation,
  );
  if (!all.ok) throw new TypeError("standards: a listing from the start refused its position");
  return all.value;
}

// ---- one standard, and the standards of a designation ----

/** A standard with its detail; the core withholds a text kept inside the team from a caller that is no member. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export async function readStandardRun(
  state: StandardsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.StandardRead, N.ArgumentsMalformed | N.NormUnknown | C.NotAStandard> {
  const args = parseReadStandard(given);
  if (!args.ok) return args;
  return standardOf(state, ctx, args.value.standard);
}

/** A page of the standards held, each edition its own norm, filtered by designation and edition as written. */
// canon:4xfetv — A standard is held at its edition, with its designation as its issuer writes it, and an edition is never defaulted
export async function standardsByDesignationRun(
  state: StandardsState,
  ctx: CallContext,
  given: unknown,
): Answer<Page<C.StandardRead>, N.ArgumentsMalformed | PositionMalformed> {
  const args = parseStandardsByDesignation(given);
  if (!args.ok) return args;
  const { designation, edition, after, limit } = args.value;
  if (limit < 1 || limit > PAGE_MAX) return refuse("arguments_malformed");
  const named = designation === null ? null : designation.trim();
  const at = edition === null ? null : edition.trim();
  const found = standardsWhere(
    state,
    ctx,
    after,
    limit,
    (read) => (named === null || read.detail.designation === named) && (at === null || read.detail.edition === at),
  );
  if (!found.ok) return found;
  const items = found.value.slice(0, limit);
  return accept({ items, next: found.value.length > limit ? (items.at(-1)?.norm.id ?? null) : null });
}

// ---- the edition in force ----

/** An adoption that may hold for the body, its own or, `through` it, one of a body above it; with the edition adopted, the
 *  days it may have started and whether it may have ended. */
type Dated = {
  readonly held: AdoptionHeld & { readonly ended: "no" | "not_known" };
  readonly through: BodyAbove | null;
  readonly edition: C.StandardRead;
};

/** The edition in force, resting on one adoption: the lag from the edition's own date to the adoption's start, where
 *  both are single days. */
function decided(one: Dated): C.EditionInForce {
  const start = one.held.start;
  const dated = one.edition.detail.editionDate;
  const lag =
    start === null || start.first === null || start.first !== start.last || dated === null
      ? null
      : (dayNumber(start.first) as number) - (dayNumber(dated.date) as number);
  return {
    answer: "edition",
    standard: one.edition.norm.id,
    edition: one.edition.detail.edition,
    adoption: one.held.adoption.id,
    through: one.through,
    lagDays: lag,
  };
}

type Undetermined = Extract<C.EditionInForce, { readonly answer: "undetermined" }>;
const undetermined = (why: Undetermined["why"], among: readonly Dated[]): Undetermined => ({
  answer: "undetermined",
  why,
  adoptions: among.map((one) => one.held.adoption.id),
});

/** The edition that these adoptions of it, the last to start, put in force: by the first that had surely not ended. */
// canon:ajxk3v — The binding answer is undetermined where a date or an adoption needed to decide is undetermined
function whileHeld(last: readonly Dated[]): C.EditionInForce {
  const standing = last.find(({ held }) => held.ended === "no");
  return standing === undefined ? undetermined("end_undetermined", last) : decided(standing);
}

/** Which edition the adoptions of one body put in force on the date: the adoption that started last on or before it decides.
 *  A start the call cannot read as days, or a band holding the date, leaves it undetermined; so do two adoptions that
 *  may each have started last, unless both started that one day and adopted the same edition. Where the one that decides
 *  may have ended, that is undetermined too: no earlier one comes back by it. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
function inForceOf(adoptions: readonly Dated[], day: number): C.EditionInForce {
  const unread = adoptions.filter((one) => one.held.start === null);
  if (unread.length > 0) return undetermined("start_undetermined", unread);
  const days = (one: Dated) => {
    // A band open at an end reaches past every day there.
    const { first, last } = one.held.start as { readonly first: string | null; readonly last: string | null };
    return {
      first: first === null ? Number.NEGATIVE_INFINITY : (dayNumber(first) as number),
      last: last === null ? Number.POSITIVE_INFINITY : (dayNumber(last) as number),
    };
  };
  const begun = adoptions.filter((one) => days(one).first <= day);
  const straddling = begun.filter((one) => days(one).last > day);
  if (straddling.length > 0) return undetermined("start_undetermined", straddling);
  if (begun.length === 0) return undetermined("none_decides", []);
  const latestFirst = Math.max(...begun.map((one) => days(one).first));
  const last = begun.filter((one) => days(one).last >= latestFirst);
  const [first] = last;
  if (first === undefined) return undetermined("none_decides", []);
  if (last.length === 1) return whileHeld(last);
  const banded = last.some((one) => days(one).first !== days(one).last);
  if (banded) return undetermined("start_undetermined", last);
  if (last.every((one) => one.edition.norm.id === first.edition.norm.id)) return whileHeld(last);
  return undetermined("two_decide", last);
}

/** Which edition the adoptions of the body and of each body above it put in force, each body's read by themselves: where
 *  they give different ones, two decide; and an edition of a body that this one is only perhaps part of leaves it open,
 *  unless the rest give the same. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
// canon:kbbgga — A law that a body passed and a standard that it adopted hold for its departments too, on the same terms as its policies
function inForceAmong(adoptions: readonly Dated[], day: number): C.EditionInForce {
  const whose = [...new Set(adoptions.map(({ through }) => through?.body ?? null))];
  const by = whose.map((body) => adoptions.filter(({ through }) => (through?.body ?? null) === body));
  const isCertain = ({ through }: Dated): boolean => through === null || through.part === "yes";
  const told = by.map((all) => inForceOf(all.filter(isCertain), day)).filter(isTold);
  const [open] = told.filter((one) => one.answer === "undetermined");
  if (open !== undefined) return open;
  const editions = told.filter((one) => one.answer === "edition");
  const [first] = editions;
  if (editions.some(({ standard }) => standard !== first?.standard))
    return { answer: "undetermined", why: "two_decide", adoptions: editions.map(({ adoption }) => adoption) };
  const perhaps = by
    .filter((all) => !all.every(isCertain))
    .map((all) => inForceOf(all, day))
    .filter(isTold)
    .filter((one) => one.answer === "undetermined" || one.standard !== first?.standard)
    .flatMap((one) => (one.answer === "edition" ? [one.adoption] : one.adoptions));
  if (perhaps.length > 0) return { answer: "undetermined", why: "part_undetermined", adoptions: perhaps };
  return first ?? undetermined("none_decides", []);
}
/** Whether a body's own adoptions say anything: none that had begun by the day says nothing of what another's give. */
const isTold = (one: C.EditionInForce): boolean => one.answer === "edition" || one.why !== "none_decides";

/** One note for each letter, by its id, with the last day. */
function oneEach(notes: readonly RemovedNote[]): readonly RemovedNote[] {
  const last = new Map<string, RemovedNote>();
  for (const note of notes) if ((last.get(note.document)?.on ?? "") < note.on) last.set(note.document, note);
  return [...last.values()].sort((a, b) => (a.document < b.document ? -1 : 1));
}

/** The edition in force for the body on the date, over every edition of the designation the call may see, with what the
 *  call is told went of whether any of these binds the body. With no edition held the body cannot be checked, and none
 *  decides. */
// canon:qseccr — Which edition was in force for a body on a date is answered from its adoptions, with the lag
// canon:tnxf4b — The removal of cited material is never silent
export function editionAtOf(
  state: StandardsState,
  ctx: CallContext,
  ask: { readonly designation: string; readonly body: EntityId; readonly date: string },
): Outcome<C.EditionRead, N.EntityUnknown | N.DateMalformed> {
  const day = dayNumber(ask.date);
  if (day === null) return refuse("date_malformed");
  // Designations are held trimmed (`judgeStandard`); one blank or past its limit names no edition held.
  const designation = trimmedText(ask.designation, DESIGNATION_MAX);
  const editions = designation === null ? [] : editionsOf(state, ctx, designation);
  const adoptions: Dated[] = [];
  const removed: RemovedNote[] = [];
  for (const edition of editions) {
    // The core judges the body as it judges every binding read: known, and of a kind that can adopt.
    const bound = binds(state.bindings, ctx, { path: null, norm: edition.norm.id, body: ask.body, date: ask.date });
    if (!bound.ok) {
      if (bound.code === "norm_unknown") throw new TypeError("standards: an edition just read is unknown to the core");
      return refuse(bound.code);
    }
    removed.push(...bound.value.removed);
    const held = adoptionsFor(state.bindings, ctx, { norm: edition.norm.id, body: ask.body, date: ask.date });
    if (!held.ok) throw new TypeError("standards: an edition just read is unknown to the core");
    for (const { through, ...one } of held.value) adoptions.push({ held: one, through, edition });
  }
  return accept({ ...inForceAmong(adoptions, day), removed: oneEach(removed) });
}

export function editionAt(
  standards: C.Standards,
  ctx: CallContext,
  ask: { readonly designation: string; readonly body: EntityId; readonly date: string },
): Outcome<C.EditionRead, N.EntityUnknown | N.DateMalformed> {
  return editionAtOf(StandardsState.of(standards), ctx, ask);
}

/** The edition in force, asked by a designation or by one of its editions' norms, never both. */
export async function editionInForceRun(
  state: StandardsState,
  ctx: CallContext,
  given: unknown,
): Answer<C.EditionRead, N.ArgumentsMalformed | N.NormUnknown | C.NotAStandard | N.EntityUnknown | N.DateMalformed> {
  const args = parseEditionInForce(given);
  if (!args.ok) return args;
  const { designation, standard, body, date } = args.value;
  if ((designation === null) === (standard === null)) return refuse("arguments_malformed");
  let named: string;
  if (standard !== null) {
    const read = standardOf(state, ctx, standard);
    if (!read.ok) return read;
    named = read.value.detail.designation;
  } else {
    const trimmed = trimmedText(designation, DESIGNATION_MAX);
    if (trimmed === null) return refuse("arguments_malformed");
    named = trimmed;
  }
  return editionAtOf(state, ctx, { designation: named, body: body as EntityId, date });
}

// ---- an adoption's detail ----

/** An adoption's detail as standards validated it, where the adopted norm is a standard and the core lists the
 *  adoption to the call: its sight of the act, the passage and the start is the core's, judged once there. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function adoptionDetail(standards: C.Standards, ctx: CallContext, adoption: Adoption): C.AdoptionDetail | null {
  const state = StandardsState.of(standards);
  if (!standardOf(state, ctx, adoption.norm).ok) return null;
  const listed = adoptionsOf(state.bindings, ctx, adoption.norm);
  if (!listed.ok || !listed.value.some((one) => one.adoption.id === adoption.id)) return null;
  return adoption.detail as unknown as C.AdoptionDetail;
}
