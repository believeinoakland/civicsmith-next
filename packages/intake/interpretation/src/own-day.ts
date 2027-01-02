// The day that each of many documents states of itself, as its kind's reader found it, whether or not anybody cited a
// part of it. It is asked of what the reader kept, and of the text that is held, and nothing is drawn by it.
import { matchersOf } from "@civicsmith/found-recognisers";
import { passageParts } from "@civicsmith/intake-text";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../contract.ts";
import { dayOf, OWN_DATE } from "./drawing.ts";
import { factsHeld, foundHeld } from "./found.ts";
import { isOwnText, TextGiven, type UnitGiven } from "./given.ts";
import { keptAt } from "./kept.ts";
import { State, textStands, WHOLE } from "./state.ts";

/** The most documents asked of at once. */
const MOST = 200;
/** About how many characters into a document its own day is looked for: its reader takes one from the first 80 lines, or
 *  from the heading of a report. */
const HEAD = 20_000;

/** The first words of a document's own text that the file shows. What it hides isn't told as said by the document. */
function headOf(state: State, ctx: CallContext, document: Id<string>): string {
  const there = passageParts(state.given.text, ctx, document, WHOLE);
  if (!there.ok) return "";
  const shown: UnitGiven[] = [];
  let length = 0;
  // A place in an answer is an extent as JSON has it.
  for (const part of there.value as Iterable<unknown> as Iterable<UnitGiven & { readonly hidden: boolean }>) {
    if (!isOwnText(part) || part.hidden) continue;
    shown.push(part);
    length += part.text.length;
    if (length >= HEAD) break;
  }
  return new TextGiven(shown).text;
}

// canon:5w9vtw — A document's own date and the happening it may attest are never held as one thing
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
export const daysFound: typeof C.daysFound = (interpreting, ctx, documents) => {
  if (documents.length > MOST) throw new TypeError("interpretation: too many documents asked of at once");
  const state = State.of(interpreting);
  const keptIn = keptAt(state, ctx);
  const matchers = matchersOf(state.given.view());
  if (!matchers.ok) return documents.map(() => null);
  const { dates } = matchers.matchers;
  return documents.map((document) => {
    const text = textStands(state, ctx, document);
    if (!text.ok || text.value.stands !== "read" || keptIn(document) !== null) return null;
    const found = foundHeld(state, document);
    const own = found === null || found.why !== null ? undefined : OWN_DATE[found.type ?? ""];
    // The day on which a policy takes effect is no day of the document's own.
    if (own === undefined || own.kind === "effective") return null;
    const { date } = own.said(factsHeld(state, document));
    const day = typeof date === "string" ? dayOf(date, dates) : null;
    // A reader may make a day of words that give none, as "February 31".
    const isGiven = day !== null && dates(headOf(state, ctx, document)).some((one) => one.date === day);
    return isGiven ? { kind: own.kind, day } : null;
  });
};
