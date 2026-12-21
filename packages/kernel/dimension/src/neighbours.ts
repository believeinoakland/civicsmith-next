// One owner's read for traversal: the ask checked, passed to the owner unchanged, and the answer judged against the
// read's promise before it is returned. An answer that breaks the promise is refused whole, never trimmed.
import { type Validity, validAt } from "@civicsmith/found-civil-time";
import type { Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode } from "@civicsmith/kernel-ops";
import { type PackageName, parseActor } from "@civicsmith/kernel-store";
import type {
  AnswerNonconforming,
  AskMalformed,
  DimensionsReader,
  NeighboursAsk,
  NeighboursPage,
  OwnerUnknown,
  RegisteredKind,
} from "../contract.ts";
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
    if (!groundsConform(item.grounds, kind)) return false;
    if (!validityConforms(item.valid, item.undeterminedAt, ask.at)) return false;
  }
  return true;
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
  if (grounds.grade === null) return !kind.graded;
  if (!kind.graded || !isObject(grounds.grade)) return false;
  const { scale, letter } = grounds.grade;
  // A relationship is graded on the connection or the testimony scale, never on capture, which grades a copy.
  switch (scale) {
    // canon:gngw25 — Connection grade
    case "connection":
      return CONNECTION_LETTERS.includes(letter);
    // canon:6dyrxm — Testimony is the lowest grade and no other
    // canon:4vcan1 — Testimony
    case "testimony":
      return letter === "D" && parseActor(grounds.grade.author).ok;
    // canon:8399w9 — Capture grade
    case "capture":
      return false;
    default:
      return false;
  }
}

const MILLISECONDS = /\.\d{3}Z$/;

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
