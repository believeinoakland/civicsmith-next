// One owner's read for traversal: the ask checked, passed to the owner unchanged, and the answer judged against the
// read's promise before it is returned. An answer that breaks the promise is refused whole, never trimmed.
import { isCalendarDate, type Validity, validAt } from "@civicsmith/found-civil-time";
import { type Id, type Instant, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type PackageName, parseActor } from "@civicsmith/kernel-store";
import type {
  AnswerNonconforming,
  AskMalformed,
  Derivation,
  DimensionsReader,
  Grade,
  NeighboursAsk,
  NeighboursPage,
  OwnerUnknown,
  RederiveAsk,
  RegisteredKind,
  Relationship,
} from "../contract.ts";
import { derivedRelationshipId } from "./derived.ts";
import { gradeRank, weakerGrade } from "./grades.ts";
import { refuse } from "./outcome.ts";
import { Reader, type Registered } from "./registry.ts";

export const NEIGHBOURS_PAGE_MAX = 1000 as const;

export function neighbours(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: NeighboursAsk,
): Outcome<NeighboursPage, OwnerUnknown | AskMalformed | AnswerNonconforming | ForeignCode> {
  const registry = Reader.of(reader).registry;
  registry.close();
  const dimension = registry.dimensions.get(owner);
  if (dimension === undefined || dimension.read === null) return refuse("owner_unknown");
  const read = dimension.read;
  if (!Number.isSafeInteger(ask.limit) || ask.limit < 1 || ask.limit > NEIGHBOURS_PAGE_MAX)
    return refuse("ask_malformed");
  if (ask.kinds !== null && !ask.kinds.every((kind) => dimension.kinds.has(kind))) return refuse("ask_malformed");

  const answer: unknown = read(ctx, ask);
  // A read that answers later breaks its promise; its answer is refused, and a rejection of it is caught, never lost.
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  if (isObject(answer) && typeof answer.then === "function") {
    void Promise.resolve(answer).catch(() => undefined);
    return refuse("answer_nonconforming");
  }
  if (isObject(answer) && answer.ok === false) return ownRefusal(answer.code);
  if (!isObject(answer) || answer.ok !== true || !conforms(answer.value, dimension, owner, ask))
    return refuse("answer_nonconforming");
  return answer as Outcome<NeighboursPage, never>;
}

const CODE = /^[a-z0-9]+(?:_[a-z0-9]+)*$/;
const REGISTRY_CODES: readonly unknown[] = ["owner_unknown", "ask_malformed", "answer_nonconforming"];

/** The owner's refusal, passed on as its code alone when that is a code and not one of the registry's own, which a
 *  caller would take for the registry's refusal. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
function ownRefusal(code: unknown): Outcome<never, AnswerNonconforming | ForeignCode> {
  if (typeof code !== "string" || !CODE.test(code) || REGISTRY_CODES.includes(code))
    return refuse("answer_nonconforming");
  return refuse(code as ForeignCode);
}

type Loose = { readonly [key: string]: unknown };

const isObject = (value: unknown): value is Loose => typeof value === "object" && value !== null;

// The owner is typed code, but its rows come from storage and its read may be written loosely, so the answer is read
// as `unknown` and every part of the promise is checked, the shapes included.
function conforms(page: unknown, dimension: Registered, owner: PackageName, ask: NeighboursAsk): boolean {
  if (!isObject(page) || !Array.isArray(page.items)) return false;
  if (page.next !== null && typeof page.next !== "string") return false;
  if (page.items.length > ask.limit) return false;
  const asked = ask.kinds === null ? [...dimension.kinds.values()] : ask.kinds.map((kind) => dimension.kinds.get(kind));
  if (page.hub !== null) {
    if (!isObject(page.hub) || page.items.length > 0 || page.next !== null) return false;
    // canon:n3kccs — A hub is named "too common to walk" by its measured size
    const least = Math.min(...asked.map((kind) => kind?.hubBound ?? Number.POSITIVE_INFINITY));
    const size = page.hub.setSize;
    if (typeof size !== "number" || !Number.isSafeInteger(size) || !(size > least)) return false;
  }
  const allowed = new Set(asked.map((kind) => kind?.name));
  const seen = new Set<unknown>();
  for (const item of page.items) {
    if (!isObject(item) || typeof item.id !== "string" || seen.has(item.id)) return false;
    if (typeof item.from !== "string" || typeof item.to !== "string") return false;
    seen.add(item.id);
    const kind = typeof item.kind === "string" ? dimension.kinds.get(item.kind) : undefined;
    if (kind === undefined || !allowed.has(kind.name) || item.owner !== owner) return false;
    if (item.from !== ask.node && item.to !== ask.node) return false;
    if (!itemConforms(item, kind)) return false;
    if (!timeConforms(item, ask.at)) return false;
  }
  return true;
}

/** The most characters a derivation's method holds. */
const METHOD_MAX = 512;

/** A derivation as the contract states it: its method a text its owner wrote, not blank and at most `METHOD_MAX`
 *  characters, kept verbatim (the old record's methods are sentences, such as "duties/met-by/1: a member's match of
 *  the event to the occurrence, governing as of the date"); its as-of a calendar date or an instant, kept verbatim
 *  (the old record's contradiction connections are derived as of the instant proposed). Either way the id the old
 *  record made from them is made again. */
// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
function derivationWellFormed(derivation: unknown): derivation is Derivation {
  if (!isObject(derivation)) return false;
  const { method, asOf } = derivation;
  if (typeof method !== "string" || method.trim() === "" || [...method].length > METHOD_MAX) return false;
  return typeof asOf === "string" && (isCalendarDate(asOf) || parseInstant(asOf).ok);
}

/** What every relationship an owner answers keeps whatever was asked: its grounds as its kind is graded, and a
 *  derivation exactly when its kind is derived, under the id made from it. */
function itemConforms(item: Loose, kind: RegisteredKind): boolean {
  if (!groundsConform(item.grounds, kind)) return false;
  // canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
  if (kind.class !== "derived") return item.derivation === undefined;
  const derivation = item.derivation;
  if (!derivationWellFormed(derivation)) return false;
  const made = derivedRelationshipId(kind.name, item.from as Id<string>, item.to as Id<string>, {
    method: derivation.method,
    asOf: derivation.asOf,
  });
  return item.id === made;
}

const CONNECTION_LETTERS: readonly unknown[] = ["A", "B", "C", "D", null];

// canon:3h8fv8 — Every fact carries its basis and a grade that says how it was established, never truth
// canon:66ts9h — A hunch carries no grade: it is held as a hunch, ungraded and labeled
// canon:c5jc81 — A dimension's fact is graded on the capture, connection or testimony scale
// canon:tx0bf8 — No dimension invents or composes a scale of its own
function groundsConform(grounds: unknown, kind: RegisteredKind): boolean {
  if (!isObject(grounds) || !isObject(grounds.basis)) return false;
  const cites = grounds.basis.cites;
  if (!Array.isArray(cites) || !cites.every((cited) => typeof cited === "string")) return false;
  // A declared relation and a hunch carry no grade of their own, so no end's grade either.
  if (grounds.grade === null) return !kind.graded && grounds.ends === undefined;
  if (!kind.graded || !gradeConforms(grounds.grade)) return false;
  return grounds.ends === undefined || endsConform(grounds.ends);
}

/** Each end's grade conforms, and the weaker beside them is the weaker of the two by the one grade order: on a tie,
 *  either end's. */
// canon:fxhp1g — A connection through an entity takes the weaker end's letter, with each end's grade beside it
// canon:nyrrff — A connection's one letter is the weaker end's, shown first, with each end's grade beside it; the grade's first part stays who asserts
// canon:9ybv8j — Each relation carries two grades, never combined: its assertion's and its ends'
function endsConform(ends: unknown): boolean {
  if (!isObject(ends) || !gradeConforms(ends.from) || !gradeConforms(ends.to) || !gradeConforms(ends.weaker))
    return false;
  const [from, to, weaker] = [ends.from, ends.to, ends.weaker] as unknown as [Grade, Grade, Grade];
  const authorOf = (grade: Grade): unknown => ("author" in grade ? grade.author : undefined);
  const same = (a: Grade, b: Grade): boolean =>
    a.scale === b.scale && a.letter === b.letter && authorOf(a) === authorOf(b);
  return (same(weaker, from) || same(weaker, to)) && gradeRank(weaker) === gradeRank(weakerGrade(from, to));
}

/** A grade a relationship may carry: on the connection scale or as testimony. */
function gradeConforms(grade: unknown): boolean {
  if (!isObject(grade)) return false;
  const { scale, letter } = grade;
  // A relationship is graded on the connection or the testimony scale, never on capture, which grades a copy.
  switch (scale) {
    // canon:gngw25 — Connection grade
    case "connection":
      return CONNECTION_LETTERS.includes(letter);
    // canon:6dyrxm — Testimony is the lowest grade and no other
    // canon:4vcan1 — Testimony
    case "testimony":
      return letter === "D" && parseActor(grade.author).ok;
    // canon:8399w9 — Capture grade
    case "capture":
      return false;
    default:
      return false;
  }
}

const MILLISECONDS = /\.\d{3}Z$/;

/** Whether an item's time keeps the promise at the moment asked: a timeless item, whose validity states no bound and
 *  is read as every moment, holds at any moment and is never marked undetermined; any other is judged by its
 *  validity. */
// canon:fhtf5y — There is one read across every registered owner, bounded and answering as of a date
function timeConforms(item: Loose, at: Instant | null): boolean {
  if (item.timeless === undefined) return validityConforms(item.valid, item.undeterminedAt, at);
  if (item.timeless !== true || item.undeterminedAt !== false) return false;
  const valid = item.valid;
  return isObject(valid) && isObject(valid.valid) && valid.valid.from === null && valid.valid.to === null;
}

/** Whether an item's validity and its undetermined mark keep the promise at the moment asked. `validAt` reads an
 *  instant to the second; every bound it reads begins and ends on a whole second, so the moment's second answers as the
 *  moment would. */
function validityConforms(valid: unknown, undeterminedAt: unknown, at: Instant | null): boolean {
  if (typeof undeterminedAt !== "boolean" || !isObject(valid) || !isObject(valid.valid)) return false;
  if (at === null) return !undeterminedAt;
  const moment = at.replace(MILLISECONDS, "Z");
  const answer = validAt(valid as unknown as Validity, moment);
  if (answer === "out") return false;
  if (answer === "in") return !undeterminedAt;
  if ("refused" in answer) return false;
  const zoneless = [answer.why, ...(answer.also ?? [])].some((why) => why.code === "zone_unstated");
  return zoneless ? zonelessConforms(valid as unknown as Validity, undeterminedAt, moment) : undeterminedAt;
}

/** Zones that between them keep every offset from UTC a zone keeps today, in summer or winter: whole hours through the
 *  fixed `Etc` zones (whose signs are reversed), the rest through zones that keep them. The extremes come first, since
 *  most validities settle there. */
const ZONES: readonly string[] = [
  "Etc/GMT+12",
  "Etc/GMT-14",
  ...Array.from({ length: 25 }, (_, n) => (n === 11 ? "Etc/GMT" : `Etc/GMT${n < 11 ? "+" : "-"}${Math.abs(11 - n)}`)),
  "Pacific/Marquesas",
  "America/St_Johns",
  "Asia/Tehran",
  "Asia/Kabul",
  "Asia/Kolkata",
  "Asia/Kathmandu",
  "Asia/Yangon",
  "Australia/Eucla",
  "Australia/Darwin",
  "Australia/Adelaide",
  "Australia/Lord_Howe",
  "Pacific/Chatham",
];

/** A validity whose zone only a jurisdiction gives is left undetermined without one; the owner, reading it with the
 *  team's jurisdiction, can settle it, so its mark stands wherever some zone bears it out. It is read in every offset a
 *  zone keeps: an unmarked item must hold in one of them, and a marked one must hold or be undetermined in one and not
 *  hold in another. What no zone bears out is refused, and so is a validity civil-time refuses in any zone. */
function zonelessConforms(valid: Validity, undeterminedAt: boolean, moment: string): boolean {
  let notOut = false;
  let notIn = false;
  let holds = false;
  for (const zone of ZONES) {
    const answer = validAt({ ...valid, valid: { ...valid.valid, zone } }, moment);
    if (typeof answer === "object" && "refused" in answer) return false;
    if (answer !== "out") notOut = true;
    if (answer === "in") holds = true;
    else notIn = true;
    if (undeterminedAt ? notOut && notIn : holds) return true;
  }
  return false;
}

// canon:2ydqg7 — A derived connection has a deterministic id from its kind, ends, as-of date and method
export function rederive(
  reader: DimensionsReader,
  ctx: CallContext,
  owner: PackageName,
  ask: RederiveAsk,
): Outcome<Relationship | null, OwnerUnknown | AskMalformed | AnswerNonconforming | ForeignCode> {
  const registry = Reader.of(reader).registry;
  registry.close();
  const dimension = registry.dimensions.get(owner);
  if (dimension === undefined || dimension.rederive === null) return refuse("owner_unknown");
  const read = dimension.rederive;
  const kind = dimension.kinds.get(ask.kind);
  const derivation = ask.derivation;
  if (kind === undefined || kind.class !== "derived") return refuse("ask_malformed");
  if (typeof ask.from !== "string" || typeof ask.to !== "string" || !isObject(derivation))
    return refuse("ask_malformed");
  if (!derivationWellFormed(derivation)) return refuse("ask_malformed");

  const answer: unknown = read(ctx, ask);
  // canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
  if (isObject(answer) && typeof answer.then === "function") {
    void Promise.resolve(answer).catch(() => undefined);
    return refuse("answer_nonconforming");
  }
  if (isObject(answer) && answer.ok === false) return ownRefusal(answer.code);
  if (!isObject(answer) || answer.ok !== true) return refuse("answer_nonconforming");
  if (answer.value === null) return answer as Outcome<null, never>;
  if (!rederivedConforms(answer.value, kind, owner, ask)) return refuse("answer_nonconforming");
  return answer as Outcome<Relationship, never>;
}

/** A relationship derived again is the one asked: its kind, ends and derivation as asked, its owner, its id made from
 *  them, its grounds as its kind is graded, and, no moment being asked, unmarked. */
function rederivedConforms(item: unknown, kind: RegisteredKind, owner: PackageName, ask: RederiveAsk): boolean {
  if (!isObject(item) || item.kind !== kind.name || item.owner !== owner) return false;
  if (item.from !== ask.from || item.to !== ask.to || !isObject(item.derivation)) return false;
  if (item.derivation.method !== ask.derivation.method || item.derivation.asOf !== ask.derivation.asOf) return false;
  return itemConforms(item, kind) && timeConforms(item, null);
}
