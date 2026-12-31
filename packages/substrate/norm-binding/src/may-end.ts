// What may have ended a norm, moved it or given way to another, with the documents that show each: for whoever leaves out
// what counts for nothing in a project, which has to name it by itself.
import {
  type Norm,
  type NormId,
  normDocuments,
  overridesAt,
  relationsAt,
  takenBack,
  versionsBeside,
} from "@civicsmith/substrate-norms";
import type * as C from "../contract.ts";
import { must } from "./outcome.ts";
import { BindingState } from "./state.ts";

/** What gives a day: a bound of a norm's period, or when something takes effect. */
type DayGiven = Norm["period"]["start"] | { readonly event: string } | { readonly date: string } | null;

// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export const mayEndBy: typeof C.mayEndBy = (bindings, ctx, asked) => {
  const state = BindingState.of(bindings).serve();
  const { norms } = state.given;
  const found = new Map<string, C.MayEnd>();
  const add = (id: string, documents: readonly string[] | null) =>
    void found.set(id, { id, documents: documents && [...new Set(documents)] } as unknown as C.MayEnd);
  const textOf = (norm: NormId) => must(normDocuments(norms, ctx, norm), "a norm's documents");
  /** What gives a day stands by itself, apart from what has it. */
  const dated = (by: DayGiven): void => {
    if (by === null) return;
    if ("event" in by) add(by.event, null);
    else if ("cites" in by) add(by.cites.document, [by.cites.document]);
  };
  const started = (norm: NormId): void => {
    const read = state.norm(ctx, norm);
    dated(read?.period.start ?? null);
    const basis = read?.basis ?? null;
    if (basis !== null && "captures" in basis) for (const { document } of basis.captures) add(document, [document]);
  };
  /** Another norm, by its text's documents, and what gives its first and its last day. */
  const other = (norm: NormId): void => {
    add(norm, textOf(norm));
    started(norm);
    dated(state.norm(ctx, norm)?.period.end ?? null);
  };
  /** What acts on a norm; when that is in force may turn on when the norm that does it started. */
  const actedOn = (norm: NormId): void => {
    for (const one of must(relationsAt(norms, ctx, norm, "temporal"), "what acts on a norm")) {
      if (one.to.norm !== norm || one.withdrawn !== null) continue;
      add(one.id, [one.cites.document, ...textOf(one.from.norm)]);
      dated(one.effective);
      started(one.from.norm);
    }
  };
  const undone = (norm: NormId): void => {
    for (const { relation, event, documents, next, link } of takenBack(norms, ctx, norm)) {
      add(relation, documents);
      add(event, null);
      for (const one of [next, link ?? null]) if (one !== null) add(one, textOf(one));
    }
  };
  const beside = (norm: NormId): readonly NormId[] => must(versionsBeside(norms, ctx, norm), "a norm's versions");

  const [steps, over] = [new Set<NormId>(), new Set<NormId>()];
  for (const norm of asked) {
    // Its own first day isn't among these: whoever asks holds that by itself.
    dated(state.norm(ctx, norm)?.period.end ?? null);
    steps.add(norm);
    for (let one = state.norm(ctx, norm)?.supersededBy ?? null; one !== null; ) {
      steps.add(one);
      undone(one);
      for (const version of beside(one)) if (version !== norm) other(version);
      one = state.norm(ctx, one)?.supersededBy ?? null;
    }
    for (const version of beside(norm)) other(version);
  }
  // Which overrides stand is the same on every day.
  const date = state.now().slice(0, 10);
  for (const norm of steps) {
    actedOn(norm);
    for (const { override } of must(overridesAt(norms, ctx, { norm, path: null, date }), "a norm's overrides")) {
      add(override.id, [override.cites.document]);
      dated("event" in override.until ? override.until : null);
      over.add(override.by.norm);
    }
  }
  // An override displaces only while its own norm stands, by all that this goes by.
  for (const norm of over) {
    other(norm);
    actedOn(norm);
    undone(norm);
    for (const version of beside(norm)) other(version);
  }
  return [...found.values()];
};
