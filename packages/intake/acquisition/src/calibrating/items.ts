// The to-do for an engine that measures worse than the documents that rest on it say: one an engine, worked out as it is
// read, so that it leaves by itself once no document the member sees rests on the earlier measurement.
import type { CapLetter } from "@civicsmith/found-text-chain";
import { heldDocuments, type InformationId } from "@civicsmith/intake-capture";
import type { Item, ItemProducerSpec, ItemSubject } from "@civicsmith/kernel-notice";
import type { CallContext } from "@civicsmith/kernel-ops";
import type * as C from "../../contract.ts";
import { ENGINE_WORSE } from "../items.ts";
import { readAgain } from "../ops-showing.ts";
import type { State } from "../state.ts";
import { accept } from "../values.ts";
import { restingSeen, type Worse, worseHeld } from "./measured.ts";

const TITLES_AT_ONCE = 200;
function subjectsOf(state: State, ctx: CallContext, documents: readonly InformationId[]): readonly ItemSubject[] {
  const subjects: ItemSubject[] = [];
  for (let from = 0; from < documents.length; from += TITLES_AT_ONCE) {
    const some = documents.slice(from, from + TITLES_AT_ONCE);
    for (const [i, held] of heldDocuments(state.given.capturing, ctx, some).entries()) {
      if (held === null) continue;
      const title = held.name === null || held.name.trim() === "" ? null : held.name;
      subjects.push({ kind: "document", id: some[i] ?? held.document, title });
    }
  }
  return subjects;
}
/** A letter as an item's words take it, which can say no `null`. */
const said = (letter: CapLetter | null): string => letter ?? "undetermined";

function itemOf(
  state: State,
  ctx: CallContext,
  engine: string,
  worse: readonly Worse[],
): Item<C.CalibrationItemCode> | null {
  const documents = new Set<InformationId>();
  const letters: CapLetter[] = [];
  let last: Worse | null = null;
  for (const one of worse) {
    const { was, by } = one;
    const seen = [...restingSeen(state, ctx, was.calibration)];
    for (const document of seen) documents.add(document);
    if (seen.length === 0) continue;
    if (was.letter !== null) letters.push(was.letter);
    if (last === null || by.n > last.by.n) last = one;
  }
  const instances = subjectsOf(state, ctx, [...documents]);
  if (instances.length === 0 || last === null) return null;
  const { by, now } = last;
  return {
    kind: ENGINE_WORSE,
    // The measurement and not the engine: what a member resolved stays resolved, and a later, worse one is another item.
    key: now.calibration,
    subject: { kind: "engine", id: engine, title: engine },
    instances,
    case: "installation",
    summary: { code: "engine_measures_worse", values: {} },
    // Of several earlier letters the best is told, which the later one is furthest below.
    detail: { code: "by_measurement", values: { was: said(letters.sort()[0] ?? null), now: said(now.letter) } },
    basis: { rests: [{ kind: "calibration", id: now.calibration }], derivation: null },
    door: null,
    options: [{ op: readAgain as never, on: null }],
    raised: { at: by.recorded },
    deadline: null,
    addressed: "nobody_yet",
  };
}

export const engineItems = (state: State): ItemProducerSpec => ({
  name: "engines_worse",
  raises: [ENGINE_WORSE],
  read: async (ctx, after, limit) => {
    const worse = worseHeld(state, null);
    const engines = [...new Set(worse.map(({ engine }) => engine))]
      .sort()
      .filter((one) => after === null || one > after);
    const items: Item[] = [];
    let last: string | null = null;
    for (const engine of engines) {
      const item = itemOf(
        state,
        ctx,
        engine,
        worse.filter((one) => one.engine === engine),
      );
      if (item === null) continue;
      if (items.length >= limit) return accept({ items, next: last });
      items.push(item);
      last = engine;
    }
    return accept({ items, next: null });
  },
});
