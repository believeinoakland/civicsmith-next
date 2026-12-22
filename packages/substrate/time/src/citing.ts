// Whether what an act is about to cite may be cited: each document released for use, and each passage inside its
// document. It is asked before an act reads anything it decides on, so that from there to its transaction the act
// waits on nothing. What the call may not see is left to the act to refuse, as it refuses what is not held.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import { heldAndVisible, readPassage } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { CitationRefused, CitedPassage } from "@civicsmith/substrate-entities";
import type { DocumentNotInUse } from "../contract.ts";
import { isMember } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { isObject, json, passage, text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ATTESTATION, DATED_FACT } from "./tables.ts";

type Answer<T> = Promise<Outcome<T, CitationRefused, OffendingItems>>;

/** The refusal of the documents given that the call sees and that are not released for use, or `null`. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
export function notInUse(state: TimeState, ctx: CallContext, documents: readonly string[]) {
  const held = [...new Set(documents)].filter((document) => {
    const found = heldAndVisible(state.record, ctx, document as Id<string>);
    return found.ok && found.value.held === "bundle" && !found.value.inUse;
  });
  return held.length === 0
    ? null
    : refuse<DocumentNotInUse, OffendingItems>("document_not_in_use", { items: held as Id<string>[] });
}

/** Judges the passages an act is about to cite, `null` standing for none, and the documents it names without one, and
 *  answers whether each passage is one the record could not check; or refuses. Each distinct passage is read once.
 *  Whether the documents are in use is asked again once every passage is read, since it may be withdrawn meanwhile. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function mayCite(
  state: TimeState,
  ctx: CallContext,
  cited: readonly (CitedPassage | null)[],
  documents: readonly string[] = [],
): Answer<readonly boolean[]> {
  const seen = cited.map((one) => (one !== null && state.sees(ctx, one.document) ? one : null));
  const keys = seen.map((one) => (one === null ? null : canonicalJson(one as unknown as JsonValue)));
  const distinct = new Map(seen.flatMap((one, i) => (one === null ? [] : [[keys[i], one] as const])));
  const named = [...documents, ...[...distinct.values()].map((one) => one.document)];
  const before = notInUse(state, ctx, named);
  if (before !== null) return before;
  const read = await Promise.all(
    [...distinct].map(async ([key, one]) => ({
      key,
      document: one.document as Id<string>,
      answer: await readPassage(
        state.record,
        ctx,
        { document: one.document as Id<string>, extent: one.extent as unknown as JsonValue },
        null,
      ),
    })),
  );
  const unchecked = new Set<string | null | undefined>();
  for (const { key, document, answer } of read) {
    if (!answer.ok) {
      if (answer.code !== "passage_unknown") return refuse(answer.code, { items: [document] });
    } else if (answer.value.holds === false) return refuse("passage_outside", { items: [document] });
    else if (answer.value.holds === null) unchecked.add(key);
  }
  return notInUse(state, ctx, named) ?? accept(keys.map((key) => key !== null && unchecked.has(key)));
}

/** Judges what an attestation cites, given from outside or named by the id of one held, which the act then rests on
 *  anew: its dated fact's document, and the passage stating the happening; answers whether that passage went unchecked.
 *  A caller who is no member, whose act is refused, has nothing judged. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export async function mayAttest(state: TimeState, ctx: CallContext, given: unknown): Answer<boolean> {
  const value = typeof given === "string" ? held(state, given) : given;
  if (!isMember(ctx) || !isObject(value) || typeof value.datedFact !== "string") return accept(false);
  const documents = state
    .rows(sql`SELECT document FROM ${DATED_FACT} WHERE id = ${value.datedFact}`)
    .map((row) => text(row.document));
  const judged = await mayCite(state, ctx, [passage(value.passage)], documents);
  return judged.ok ? accept(judged.value[0] === true) : judged;
}

/** What the attestation of that id cites, as it would be given from outside; `null` where none is held. */
function held(state: TimeState, id: string): { readonly datedFact: unknown; readonly passage: unknown } | null {
  const [row] = state.rows(sql`SELECT dated_fact, passage FROM ${ATTESTATION} WHERE id = ${id}`);
  if (row === undefined) return null;
  return { datedFact: row.dated_fact, passage: row.passage === null ? null : json(row.passage) };
}
