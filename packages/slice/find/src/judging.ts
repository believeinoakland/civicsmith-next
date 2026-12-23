// Whether a thing of a lane meets what is asked of it, and what of that is undetermined.
import { conditionStands, type Holding, instantHeld, keysHeld, numberHeld, wordsMatch } from "@civicsmith/found-query";
import type { Id } from "@civicsmith/kernel-grammar";
import type { TeamValue } from "../contract.ts";
import type { Call } from "./call.ts";
import { verdictOf } from "./facts.ts";
import type { Asked, FieldAsked, Way } from "./plan.ts";
import { type ItemHeld, itemTexts } from "./reading.ts";

/** What of an ask is undetermined of a thing that nothing asked fails of, by name: none where it matches. `false` of
 *  one that does not meet it. */
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
export type Verdict = readonly string[] | false;

/** The parts of ways asked of documents. */
export const documentParts = (ways: readonly Way[]): readonly FieldAsked[] =>
  ways.flatMap((way) => way.filter((one): one is FieldAsked => one.of === "document"));

/** How a thing meets one way: every part asked of itself, and all those asked of a document by one of the documents
 *  given, together. */
export function meets(call: Call, way: Way, own: (part: Asked) => Verdict, documents: readonly Id<string>[]): Verdict {
  const names: string[] = [];
  const asked: FieldAsked[] = [];
  for (const part of way) {
    if (part.of === "document") {
      asked.push(part);
      continue;
    }
    const verdict = own(part);
    if (verdict === false) return false;
    names.push(...verdict);
  }
  if (asked.length === 0) return names;
  // What a thing rests on no document of holds of none, and what is left out leaves nothing out.
  if (documents.length === 0) return asked.every(({ not }) => not) ? names : false;
  let best: Verdict = false;
  for (const document of documents) {
    const verdict = ofDocument(call, asked, document);
    if (verdict === false) continue;
    if (verdict.length === 0) return names;
    if (best === false) best = verdict;
  }
  return best === false ? false : [...new Set([...names, ...best])];
}

function ofDocument(call: Call, asked: readonly FieldAsked[], document: Id<string>): Verdict {
  const names: string[] = [];
  for (const part of asked) {
    const verdict = call.facts.verdict(part, document);
    if (verdict === false) return false;
    names.push(...verdict);
  }
  return names;
}

/** How a thing meets the first of several ways that it matches, else the first that leaves something undetermined. */
export function meetsAny(ways: readonly Way[], verdict: (way: Way) => Verdict): Verdict {
  let best: Verdict = false;
  for (const way of ways) {
    const one = verdict(way);
    if (one !== false && one.length === 0) return one;
    if (best === false) best = one;
  }
  return best;
}

// ---- an item of the team's ----

const heldAs = (value: TeamValue | undefined): Holding | null => {
  if (value === undefined) return null;
  if (value === "undetermined") return { holds: "undetermined" };
  return typeof value === "number" ? numberHeld(value) : keysHeld(...value);
};

/** What an item holds in a field, by the name a query writes it. */
export function itemHolds(call: Call, item: ItemHeld, name: string): Holding | null {
  switch (name) {
    case "name":
      return item.title === null ? null : { holds: "text", texts: [item.title] };
    case "type":
      return keysHeld(item.type);
    case "state":
      return keysHeld(item.state);
    case "changed":
      return instantHeld(item.changed);
    case "about":
      return keysHeld(...item.about);
    case "project":
      return keysHeld(item.project);
    case "awaits_review":
      return keysHeld(item.awaits ? "yes" : "no");
  }
  const [type = "", field = ""] = name.split(".");
  if (type !== item.type) return null;
  const value = item.held[field];
  const declared = call.state.texts.get(item.type)?.fields.find((one) => one.name === field);
  if (Array.isArray(value) && declared !== undefined) return textsHeld(declared.holds, value as readonly string[]);
  return heldAs(value);
}

/** Texts an item holds in a field, as what the field is said to hold. */
function textsHeld(holds: string, values: readonly string[]): Holding | null {
  const [first] = values;
  if (first === undefined) return null;
  if (holds === "text") return { holds: "text", texts: values };
  if (holds === "grade") return { holds: "grade", letter: /^[A-D]$/.test(first) ? first : null };
  if (holds === "date") return first.includes("T") ? instantHeld(first) : { holds: "days", first, last: first };
  return keysHeld(...values);
}

export function itemMeets(call: Call, item: ItemHeld, part: Asked): Verdict {
  if (part.by === "words") return wordsMatch(part.words, itemTexts(item)) ? [] : false;
  if (part.on === null) return false;
  return verdictOf(conditionStands(itemHolds(call, item, part.name), { ...part.on }, call.zone), part);
}
