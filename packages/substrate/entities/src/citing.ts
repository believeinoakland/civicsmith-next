// Whether a passage may be cited: asked of the judge the composition root registers, once for each passage an act
// cites, before the act writes anything.
import { canonicalJson, type Id, type JsonValue, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type {
  CitationRefused,
  CitedPassage,
  DocumentUnknown,
  DocumentUse,
  Entities,
  PassageJudge,
  PassageJudgeRegistered,
  UncheckedBound,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { EntitiesState } from "./state.ts";

export function registerPassageJudge(
  entities: Entities,
  passage: PassageJudge,
  inUse: DocumentUse,
): Outcome<true, PassageJudgeRegistered> {
  const state = EntitiesState.of(entities);
  if (state.judge !== null) return refuse("passage_judge_registered");
  state.judge = { passage, inUse };
  return accept(true);
}

/** The one shape a bound that went unchecked is kept and stated in. */
const boundOf = ({ within, level, why }: UncheckedBound): UncheckedBound => ({ within, level, why });

const keyOf = (passage: CitedPassage): string => canonicalJson(passage as unknown as JsonValue);

/** Passages judged: for each the bound the record could not check, or `null`; and whether each was judged by the version
 *  its document has now. An act asks that in the turn in which it writes, and where it isn't so begins again: the same
 *  place may hold other words since. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export type Judged = { readonly bounds: readonly (UncheckedBound | null)[]; readonly isOfNow: () => boolean };

/** Judges the passages an act is about to cite, `null` standing for none; or refuses. Each distinct passage is asked
 *  about once.
 *  Whether their documents are in use is asked again once every passage is judged, since it may be withdrawn
 *  meanwhile. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function judgeCited(
  state: EntitiesState,
  ctx: CallContext,
  cited: readonly (CitedPassage | null)[],
): Promise<Outcome<Judged, CitationRefused | DocumentUnknown, OffendingItems>> {
  const distinct = new Map(cited.flatMap((one) => (one === null ? [] : [[keyOf(one), one] as const])));
  if (distinct.size === 0) return accept({ bounds: cited.map(() => null), isOfNow: () => true });
  const { judge } = state;
  if (judge === null) return refuse("passages_unreadable");
  const documents = [...new Set([...distinct.values()].map((one) => one.document))];
  const versions = documents.map((document) => state.versionOf(ctx, document));
  const read = await Promise.all(
    [...distinct].map(async ([key, passage]) => ({ key, passage, answer: await judge.passage(ctx, passage) })),
  );
  const unchecked = new Map<string, UncheckedBound>();
  for (const { key, passage, answer } of read) {
    const items = [passage.document as Id<string>];
    if (!answer.ok) {
      if (answer.code === "passage_unknown") return refuse("document_unknown", { items });
      return refuse(answer.code, { items, ...(answer.heldFor === undefined ? {} : { heldFor: answer.heldFor }) });
    }
    const { bounds } = answer.value;
    if (!bounds.ok) return refuse("passage_outside", { items, outside: bounds });
    if (bounds.within === "undetermined") unchecked.set(key, boundOf(bounds));
  }
  const held = documents.flatMap((document) => {
    const { inUse, heldFor } = judge.inUse(ctx, document);
    return inUse ? [] : [{ document: document as Id<string>, heldFor }];
  });
  const [first] = held;
  if (first !== undefined) {
    const why = held.length > 1 || first.heldFor === null ? {} : { heldFor: first.heldFor };
    return refuse("document_not_in_use", { items: held.map((one) => one.document), ...why });
  }
  return accept({
    bounds: cited.map((one) => (one === null ? null : (unchecked.get(keyOf(one)) ?? null))),
    isOfNow: () => documents.every((document, i) => state.versionOf(ctx, document) === versions[i]),
  });
}
