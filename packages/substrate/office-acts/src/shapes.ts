// The shapes this package reads from outside and from its rows: an act, what is said of a part of it, passages, a
// waiver's last day, and texts. Pure: nothing here reads storage or the clock.
import { bounds, type DateTime, isCalendarDate, parseEdtf } from "@civicsmith/found-civil-time";
import { readExtent } from "@civicsmith/found-passages";
import { canonicalJson, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems, RefusalFact } from "@civicsmith/kernel-ops";
import { beginsWithAddress } from "@civicsmith/kernel-provenance";
import type { AsJson, CitedPassage } from "@civicsmith/substrate-entities";
import type { ObligationId, OccurrenceKey } from "@civicsmith/substrate-obligations";
import type { EventId } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { accept, refuse } from "./outcome.ts";

type Loose = { readonly [key: string]: unknown };
export const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Whether an object holds the keys named and no other. */
const keysAre = (value: Loose, keys: readonly string[]): boolean =>
  keys.every((key) => key in value) && Object.keys(value).length === keys.length;

/** The most characters that a source's words, or a member's reason, hold. */
const TEXT_MAX = 4000;
/** The most characters an id from outside holds. */
const ID_MAX = 200;

const charactersOf = (value: string): number => [...value].length;
const isId = (value: unknown): value is string =>
  typeof value === "string" && value.length <= ID_MAX && /^[^\s\p{C}]+$/u.test(value);

export const field = (code: "words" | "reason" | "part" | "decided" | "said"): RefusalFact => ({ name: "field", code });

/** A text trimmed, or its refusal: blank, or too long, with the size and the bound. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function textFrom(which: "words" | "reason", given: string): Outcome<string, "text_malformed", OffendingItems> {
  const text = given.trim();
  const size = charactersOf(text);
  if (size > 0 && size <= TEXT_MAX) return accept(text);
  const over = [
    { name: "size", value: size },
    { name: "bound", value: TEXT_MAX },
  ];
  return refuse("text_malformed", { facts: [field(which), ...(size > TEXT_MAX ? over : [])] });
}

/** A source's words, as copied but for the space around them. */
export const sourceWords = (given: string) => textFrom("words", given);

/** What a member gives as an act's reason; one that begins with a web address is refused, since whatever keeps a reason
 *  here keeps it where nothing can cut it later. Every such reason is read by this. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export function memberReason(given: string): Outcome<string, "text_malformed", OffendingItems> {
  return beginsWithAddress(given) ? refuse("text_malformed", { facts: [field("reason")] }) : textFrom("reason", given);
}

/** An act from outside, or `null`. */
export function actAsked(value: unknown): C.ActAsked | null {
  if (!isObject(value)) return null;
  const { power, event, obligation, occurrence } = value;
  if (keysAre(value, ["power", "event"]) && isId(power) && isId(event))
    return { power: power as ObligationId, event: event as EventId };
  if (keysAre(value, ["obligation", "occurrence"]) && isId(obligation) && isId(occurrence))
    return { obligation: obligation as ObligationId, occurrence: occurrence as OccurrenceKey };
  return null;
}

/** A passage from outside, or `null`: a document's id and an extent as `found/passages` reads it. */
// canon:ca9j12 — An extent names its kind and carries a form a person can read
export function passage(value: unknown): CitedPassage | null {
  if (!isObject(value) || !keysAre(value, ["document", "extent"]) || !isId(value.document)) return null;
  const read = readExtent(value.extent);
  return read.ok ? ({ document: value.document, extent: read.extent } as unknown as CitedPassage) : null;
}

/** A world date-time from outside: `"shape"` where it is not one, `"date"` where it is no date civil time reads. */
// canon:exh7c2 — Every world date-time is held with its precision and its zone
function dateTime(value: unknown): AsJson<DateTime> | "shape" | "date" {
  if (!isObject(value) || !keysAre(value, ["value", "precision", "zone"])) return "shape";
  const { precision, zone } = value;
  if (typeof value.value !== "string" || typeof zone !== "string") return "shape";
  if (precision !== "day" && precision !== "minute" && precision !== "second" && precision !== "edtf") return "date";
  const dt: DateTime = { value: value.value, precision, zone };
  if ("refused" in bounds(dt) || (precision === "day" && !isCalendarDate(dt.value))) return "date";
  return dt;
}

export const PARTS: readonly C.ActPart[] = Object.freeze(["reason", "decision", "scope", "conditions", "expiry"]);
export const DECIDED: readonly C.Decided[] = Object.freeze([
  "granted",
  "granted_in_part",
  "denied",
  "imposed",
  "not_imposed",
  "other",
]);
export const SAID: readonly C.SaidBy[] = Object.freeze(["by_office", "reported"]);
/** The parts that a waiver alone has. */
export const TERMS: ReadonlySet<C.ActPart> = new Set(["scope", "conditions", "expiry"]);

/** One of a closed list, or the refusal that names which list. */
export function oneOf<T extends string>(
  list: readonly T[],
  which: "part" | "decided" | "said",
  value: unknown,
): Outcome<T, "vocabulary_unknown", OffendingItems> {
  const found = list.find((one) => one === value);
  return found === undefined ? refuse("vocabulary_unknown", { facts: [field(which)] }) : accept(found);
}

type SaysRefused = "arguments_malformed" | "vocabulary_unknown" | "date_malformed";

/** What is said of a part, from outside. */
export function statedPart(value: unknown): Outcome<C.StatedPart, SaysRefused, OffendingItems> {
  if (!isObject(value) || typeof value.part !== "string") return refuse("arguments_malformed");
  const part = oneOf(PARTS, "part", value.part);
  if (!part.ok) return part;
  if (part.value === "decision") {
    if (!keysAre(value, ["part", "decided"])) return refuse("arguments_malformed");
    const decided = oneOf(DECIDED, "decided", value.decided);
    return decided.ok ? accept({ part: "decision", decided: decided.value }) : decided;
  }
  if (part.value === "expiry") {
    if (!keysAre(value, ["part", "on"])) return refuse("arguments_malformed");
    const on = value.on === null ? null : dateTime(value.on);
    if (typeof on === "string") return refuse(on === "date" ? "date_malformed" : "arguments_malformed");
    return accept({ part: "expiry", on });
  }
  return keysAre(value, ["part"]) ? accept({ part: part.value }) : refuse("arguments_malformed");
}

/** A statement as it is given, judged by its shape alone. */
export type Given = {
  readonly act: C.ActAsked;
  readonly says: C.StatedPart;
  readonly said: C.SaidBy;
  readonly words: string;
  readonly cites: CitedPassage;
};

export function givenFrom(from: {
  readonly act: unknown;
  readonly says: unknown;
  readonly said: unknown;
  readonly words: unknown;
  readonly cites: unknown;
}): Outcome<Given, SaysRefused | "text_malformed", OffendingItems> {
  const act = actAsked(from.act);
  const cites = passage(from.cites);
  if (act === null || cites === null || typeof from.words !== "string") return refuse("arguments_malformed");
  const says = statedPart(from.says);
  if (!says.ok) return says;
  const said = oneOf(SAID, "said", from.said);
  if (!said.ok) return said;
  const words = sourceWords(from.words);
  if (!words.ok) return words;
  return accept({ act, says: says.value, said: said.value, words: words.value, cites });
}

/** Reads why something is proposed: a text, or its refusal. */
export type WhyRead = (given: string) => Outcome<string, "text_malformed", OffendingItems>;

/** Why an AI proposes something, which may be nothing. */
export const machineWhy: WhyRead = (given) => (given.trim() === "" ? accept("") : textFrom("reason", given));

/** Why, as a member sends it with what they take up in their own way, by what they were told. What was told is its
 *  proposer's, and is taken as it stands. Where they were told none, whatever they send is dropped and not judged: a
 *  refusal would tell that there is one, and none was ever shown to be corrected. */
// canon:gkb9v6 — A check's or detector's result is answered only to a viewer who may see every input it cites
export const whyTaken =
  (told: string): WhyRead =>
  (given) =>
    told === "" || given.trim() === told ? accept(told) : memberReason(given);

/** A statement proposed, from outside, its `why` as `whyOf` reads it. */
export function proposalFrom(
  value: unknown,
  whyOf: WhyRead,
): Outcome<C.StatementProposal, SaysRefused | "text_malformed", OffendingItems> {
  if (!isObject(value) || !keysAre(value, ["act", "says", "said", "words", "cites", "why"]))
    return refuse("arguments_malformed");
  const { why, ...rest } = value;
  if (typeof why !== "string") return refuse("arguments_malformed");
  const given = givenFrom(rest as Parameters<typeof givenFrom>[0]);
  if (!given.ok) return given;
  const reason = whyOf(why);
  return reason.ok ? accept({ ...given.value, why: reason.value }) : reason;
}

/** The local days a date-time covers, `null` at an end left open or unknown. */
// canon:84kats — An imprecise date is held as a band, graded, and never guessed
export function dayBand(dt: AsJson<DateTime>): { readonly from: string | null; readonly to: string | null } {
  if (dt.precision === "edtf") {
    const band = parseEdtf(dt.value);
    return "refused" in band ? { from: null, to: null } : { from: band.earliest, to: band.latest };
  }
  const day = dt.value.slice(0, 10);
  return { from: day, to: day };
}

/** Canonical JSON of a held value. */
export const canonical = (value: unknown): string => canonicalJson(value as JsonValue);
export const json = <T>(value: unknown): T => JSON.parse(String(value)) as T;
export const text = (value: unknown): string => String(value);
export const textOrNull = (value: unknown): string | null =>
  value === null || value === undefined ? null : String(value);
