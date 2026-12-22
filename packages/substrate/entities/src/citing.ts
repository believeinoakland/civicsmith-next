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

const keyOf = (passage: CitedPassage): string => canonicalJson(passage as unknown as JsonValue);

/** Judges the passages an act is about to cite, `null` standing for none, and answers whether each is one the record
 *  could not check; or refuses. Each distinct passage is asked about once. Whether their documents are in use is asked
 *  again once every passage is judged, since it may be withdrawn meanwhile. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
export async function judgeCited(
  state: EntitiesState,
  ctx: CallContext,
  cited: readonly (CitedPassage | null)[],
): Promise<Outcome<readonly boolean[], CitationRefused | DocumentUnknown, OffendingItems>> {
  const distinct = new Map(cited.flatMap((one) => (one === null ? [] : [[keyOf(one), one] as const])));
  if (distinct.size === 0) return accept(cited.map(() => false));
  const { judge } = state;
  if (judge === null) return refuse("passages_unreadable");
  const read = await Promise.all(
    [...distinct].map(async ([key, passage]) => ({ key, passage, answer: await judge.passage(ctx, passage) })),
  );
  const unchecked = new Set<string>();
  for (const { key, passage, answer } of read) {
    const items = [passage.document as Id<string>];
    if (!answer.ok) return refuse(answer.code === "passage_unknown" ? "document_unknown" : answer.code, { items });
    if (answer.value.holds === false) return refuse("passage_outside", { items });
    if (answer.value.holds !== true) unchecked.add(key);
  }
  const held = [...distinct.values()].map((one) => one.document).filter((document) => !judge.inUse(ctx, document));
  if (held.length > 0) return refuse("document_not_in_use", { items: [...new Set(held)] as Id<string>[] });
  return accept(cited.map((one) => one !== null && unchecked.has(keyOf(one))));
}
