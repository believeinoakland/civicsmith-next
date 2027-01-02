// The passages and events a layer's detail names: a validator's answer read as a detail and its parts, the parts checked
// to lie in the detail, held beside the norm, the force or the relation, and each part withheld from a read whose call
// may not see a passage or an event it rests on. This is the one place a detail is read into; the layers never
// withhold a part themselves.
import type { Instant, JsonValue } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { append, sql, type Transaction } from "@civicsmith/kernel-store";
import type { CitedPassage } from "@civicsmith/substrate-entities";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { canonical, isObject, json, passage, within } from "./shapes.ts";
import { NormsState } from "./state.ts";
import { DETAIL_NAMES } from "./tables.ts";

/** A named detail as `namedDetail` makes it; a class, so no JSON value a validator answers can pass for one. */
class Named {
  readonly detail: JsonValue;
  readonly names: readonly C.DetailPart[];
  constructor(detail: JsonValue, names: readonly C.DetailPart[]) {
    this.detail = detail;
    this.names = names;
  }
}

/** What a detail is of: a norm's alone may have a target, and a force's names no event. */
type DetailOf = "norm" | "force" | "relation";

/** A part as it is held: of a target, whether its limit was found in the passage cited for it, in place of `target`. */
export type PartHeld = Omit<C.DetailPart, "target"> & { readonly inText?: boolean | null };

/** A target's limit: its figure, and the passage cited for it. */
export type Limit = { readonly passage: CitedPassage; readonly figure: C.Target["threshold"]["figure"] };

/** The value at a path in a detail, or `undefined` where the path leads to nothing. */
function at(detail: JsonValue, path: C.DetailPath): JsonValue | undefined {
  let here: JsonValue | undefined = detail;
  for (const step of path) {
    if (Array.isArray(here) && typeof step === "number") here = (here as readonly JsonValue[])[step];
    else if (isObject(here) && typeof step === "string" && Object.hasOwn(here, step))
      here = (here as { readonly [key: string]: JsonValue })[step];
    else return undefined;
  }
  return here;
}

/** A part as given, its passages and events read; a part that names no place in the detail, a passage that is not one,
 *  an event that is no id, a force's any event, or a target that isn't one, is the layer's defect. A part naming no event is
 *  held without `events`, as parts were before a part could name one. */
function partOf(detail: JsonValue, part: C.DetailPart, of: DetailOf): C.DetailPart {
  const path = part.at;
  const formed =
    Array.isArray(path) &&
    path.length > 0 &&
    path.every((step) => typeof step === "string" || (Number.isSafeInteger(step) && step >= 0)) &&
    at(detail, path) !== undefined &&
    Array.isArray(part.rests);
  if (!formed) throw new TypeError("norms: a layer named a part its detail does not hold");
  const rests = part.rests.map((one) => passage(one));
  if (rests.some((one) => one === null)) throw new TypeError("norms: a layer named a passage that is not one");
  const named = part.events ?? [];
  if (!Array.isArray(named) || !named.every((one) => typeof one === "string" && one.length > 0))
    throw new TypeError("norms: a layer named an event that is not one");
  if (of === "force" && named.length > 0) throw new TypeError("norms: a force's detail named an event");
  if (part.target === true && (of !== "norm" || limitAt(detail, path) === null))
    throw new TypeError("norms: a layer named a target that is not one");
  return {
    at: [...path],
    rests: rests as CitedPassage[],
    ...(named.length > 0 && { events: [...named] }),
    ...(part.target === true && { target: true }),
  };
}

/** The limit of the target at a path in a detail, or `null` where there is none. */
function limitAt(detail: JsonValue, path: C.DetailPath): Limit | null {
  const threshold = at(detail, [...path, "threshold"]);
  if (!isObject(threshold) || !isObject(threshold.figure)) return null;
  const cites = passage(threshold.cites);
  return cites === null ? null : { passage: cites, figure: threshold.figure as unknown as Limit["figure"] };
}

/** The part of a norm's detail, as held, that is its target, or none; none too once that went with a paper. */
export const targetHeld = (names: readonly PartHeld[]): PartHeld | undefined =>
  names.find(({ inText }) => inText !== undefined);

/** The passage cited for the limit of the target that is that part of a norm's detail. */
export const limitCited = (detail: JsonValue, part: PartHeld): CitedPassage | null =>
  limitAt(detail, part.at)?.passage ?? null;

/** The limit of the target that a norm's detail has, or `null`. */
export function limitOf(detail: JsonValue, names: readonly C.DetailPart[]): Limit | null {
  const aim = names.find(({ target }) => target === true);
  return aim === undefined ? null : limitAt(detail, aim.at);
}

export const registerLimitReader: typeof C.registerLimitReader = (norms, reader) => {
  const state = NormsState.of(norms);
  if (state.limits !== null || state.served) return refuse("slot_closed");
  state.limits = reader;
  return accept(true);
};

export function namedDetail(detail: JsonValue, names: readonly C.DetailPart[]): C.NamedDetail {
  return new Named(detail, names) as unknown as C.NamedDetail;
}

/** A validator's answer read as the detail to hold and the parts of it that name passages and events (none for a bare
 *  detail). */
export function answered(
  value: JsonValue | C.NamedDetail,
  of: DetailOf,
): {
  readonly detail: JsonValue;
  readonly names: readonly C.DetailPart[];
} {
  if (!(value instanceof Named)) return { detail: value as JsonValue, names: [] };
  const names = value.names.map((part) => partOf(value.detail, part, of));
  if (names.filter(({ target }) => target === true).length > 1)
    throw new TypeError("norms: a layer named two targets in one detail");
  return { detail: value.detail, names };
}

/** Every passage the parts rest on. */
export const namedPassages = (names: readonly C.DetailPart[]): readonly CitedPassage[] =>
  names.flatMap((part) => part.rests);

/** Every event the parts rest on. */
export const namedEvents = (names: readonly C.DetailPart[]): readonly EventId[] =>
  names.flatMap((part) => part.events ?? []);

/** Holds the parts a detail names beside the norm or force it belongs to, a target with what was found of its limit;
 *  nothing for a detail naming none. */
export function holdNames(
  tx: Transaction,
  subject: string,
  names: readonly C.DetailPart[],
  inText: boolean | null = null,
): void {
  if (names.length === 0) return;
  const held = names.map(({ target, ...part }): PartHeld => (target === true ? { ...part, inText } : part));
  const appended = append(tx, DETAIL_NAMES, { subject, names: canonical(held) });
  if (!appended.ok) throw new TypeError(`norms: a detail's parts were refused (${appended.code})`);
}

/** The parts held for a norm's, a force's or a relation's detail. */
export function namesOf(state: NormsState, subject: string): readonly PartHeld[] {
  const [row] = state.rows(sql`SELECT names FROM ${DETAIL_NAMES} WHERE subject = ${subject}`);
  return row === undefined ? [] : json<readonly PartHeld[]>(row.names);
}

/** A detail and its parts with each event that these name by the id by which the call knows it (`knownAs`). */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function eventsKnown(
  state: NormsState,
  ctx: CallContext,
  { detail, names }: ReturnType<typeof answered>,
): ReturnType<typeof answered> {
  const known = new Map<unknown, EventId>();
  for (const event of namedEvents(names)) {
    const as = state.knownAs(ctx, event);
    if (as !== event) known.set(event, as);
  }
  if (known.size === 0) return { detail, names };
  const named = (value: JsonValue): JsonValue => {
    if (Array.isArray(value)) return (value as readonly JsonValue[]).map(named);
    if (isObject(value))
      return Object.fromEntries(
        Object.entries(value as { readonly [key: string]: JsonValue }).map(([key, one]) => [key, named(one)]),
      );
    return known.get(value) ?? value;
  };
  const parts = names.map((part) =>
    part.events === undefined ? part : { ...part, events: part.events.map((one) => known.get(one) ?? one) },
  );
  return { detail: named(detail), names: parts };
}

/** Whether a part rests on a passage `hidden` answers true for, or on an event the call may not see, kept at that instant. */
const isHidden = (
  state: NormsState,
  ctx: CallContext,
  part: PartHeld,
  at: Instant,
  hidden: (one: CitedPassage) => boolean,
): boolean => part.rests.some(hidden) || (part.events ?? []).some((one) => !state.seesEvent(ctx, one, at));

/** The detail with each part withheld that rests on a passage `hidden` answers true for, or on an event the call may
 *  not see, kept at that instant: left out of a list, `null` as an object's field. A part inside one already withheld goes with it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:jppjc8 — A policy captured from confidential material keeps that material's sight, and to others is answered as absent
export function withheld(
  state: NormsState,
  ctx: CallContext,
  detail: JsonValue,
  names: readonly C.DetailPart[],
  at: Instant,
  hidden: (one: CitedPassage) => boolean,
): JsonValue {
  const hides = names.filter((part) => isHidden(state, ctx, part, at, hidden));
  const paths = new Set(hides.map((part) => JSON.stringify(part.at)));
  const told = names.filter((part) => !paths.has(JSON.stringify(part.at)));
  if (paths.size === 0) return eventsKnown(state, ctx, { detail, names: told }).detail;
  const gone = (path: readonly (string | number)[]) => paths.has(JSON.stringify(path));
  const rebuilt = (value: JsonValue, path: readonly (string | number)[]): JsonValue => {
    if (Array.isArray(value))
      return (value as readonly JsonValue[]).flatMap((one, n) =>
        gone([...path, n]) ? [] : [rebuilt(one, [...path, n])],
      );
    if (isObject(value))
      return Object.fromEntries(
        Object.entries(value as { readonly [key: string]: JsonValue }).map(([key, one]) => [
          key,
          gone([...path, key]) ? null : rebuilt(one, [...path, key]),
        ]),
      );
    return value;
  };
  return eventsKnown(state, ctx, { detail: rebuilt(detail, []), names: told }).detail;
}

/** A norm's detail as the call may read it: a part withheld where a passage it rests on is one the call may not see, as
 *  kept at that instant (`seesPassage`), or within the norm's held text where that text is kept from the caller; and
 *  whether the limit of its target was found, told wherever that part is. */
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export function normDetailSeen(
  state: NormsState,
  ctx: CallContext,
  id: string,
  at: Instant,
  detail: JsonValue,
  text: readonly CitedPassage[] | null,
  textReadable: boolean,
): { readonly detail: JsonValue; readonly targetInText?: boolean | null } {
  const names = namesOf(state, id);
  const hidden = (one: CitedPassage) =>
    !state.seesPassage(ctx, one, at) || (!textReadable && text !== null && within(one, text));
  const target = targetHeld(names);
  const inText = target === undefined || isHidden(state, ctx, target, at, hidden) ? undefined : target.inText;
  return {
    detail: withheld(state, ctx, detail, names, at, hidden),
    ...(inText !== undefined && { targetInText: inText }),
  };
}

/** A force's detail as the call may read it: a part withheld where a passage it rests on is one the call may not see. */
export const forceDetailSeen = (
  state: NormsState,
  ctx: CallContext,
  id: string,
  at: Instant,
  detail: JsonValue,
): JsonValue => withheld(state, ctx, detail, namesOf(state, id), at, (one) => !state.seesPassage(ctx, one, at));

/** A relation's detail as the call may read it: a part withheld where a passage it rests on lies in a document the
 *  call may not see, or an event it rests on is one `substrate/time` refuses the call. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export const relationDetailSeen = forceDetailSeen;
