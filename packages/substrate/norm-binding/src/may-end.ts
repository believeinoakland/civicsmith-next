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

/** What gives a day: a bound of a norm's period, the date of its copy, or when something takes effect. */
type DayGiven =
  | Norm["period"]["start"]
  | Norm["copy"]["currentThrough"]
  | { readonly event: string }
  | { readonly date: string }
  | null;

// canon:3nfd2b — Norms that share an instrument key are its versions
// canon:pegwa2 — An adopted amendment or repeal bounds the version it acts on at its effective date; a renumbering or recodification moves it and ends nothing
// canon:q8750j — A portion another norm overrides on the date is answered overridden, naming the overriding norm and portion
export const mayEndBy: typeof C.mayEndBy = (bindings, ctx, asked) => {
  const state = BindingState.of(bindings).serve();
  const { norms } = state.given;
  const found = new Map<string, C.MayEnd>();
  /** `of`: the norm whose day it gives, where it does no more; what stands for itself too is of none. */
  const add = (id: string, documents: readonly string[] | null, of: NormId | null = null) => {
    const had = found.get(id);
    const isItself = of === null || had?.of.length === 0;
    const its = isItself ? [] : [...new Set([...(had?.of ?? []), of])];
    found.set(id, { id, documents: documents && [...new Set(documents)], of: its } as unknown as C.MayEnd);
  };
  const textOf = (norm: NormId) => must(normDocuments(norms, ctx, norm), "a norm's documents");
  /** What gives a day stands by itself, apart from the norm that has it, or that acts on another from it. */
  const dated = (by: DayGiven, of: NormId): void => {
    if (by === null) return;
    if ("event" in by) add(by.event, null, of);
    else if ("cites" in by) add(by.cites.document, [by.cites.document], of);
  };
  const started = (norm: NormId): void => {
    const read = state.norm(ctx, norm);
    dated(read?.period.start ?? null, norm);
    const basis = read?.basis ?? null;
    if (basis !== null && "captures" in basis)
      for (const { document } of basis.captures) add(document, [document], norm);
  };
  /** What gives a norm's last day, and the day through which its codifier's copy is current. */
  const lasted = (norm: NormId): void => {
    const read = state.norm(ctx, norm);
    dated(read?.period.end ?? null, norm);
    dated(read?.copy.currentThrough ?? null, norm);
  };
  /** Another norm, by its text's documents, and what gives its first and its last day. */
  const other = (norm: NormId): void => {
    add(norm, textOf(norm));
    started(norm);
    lasted(norm);
  };
  /** What acts on a norm, by its own letter, and by itself the norm that does it, on whose start it may turn when that has
   *  come. */
  const actedOn = (norm: NormId): void => {
    for (const one of must(relationsAt(norms, ctx, norm, "temporal"), "what acts on a norm")) {
      if (one.to.norm !== norm || one.withdrawn !== null) continue;
      add(one.id, [one.cites.document]);
      add(one.from.norm, textOf(one.from.norm));
      dated(one.effective, one.from.norm);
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
  const named = new Set<NormId>();
  /** The other versions of a norm but the one asked of, with what took back the votes behind them. */
  const beside = (norm: NormId, but = norm): void => {
    for (const version of must(versionsBeside(norms, ctx, norm), "a norm's versions")) {
      if (version === but || named.has(version)) continue;
      named.add(version);
      other(version);
      undone(version);
    }
  };

  const [steps, over] = [new Set<NormId>(), new Set<NormId>()];
  for (const norm of asked) {
    // Its own first day isn't among these: whoever asks holds that by itself.
    lasted(norm);
    steps.add(norm);
    for (let one = state.norm(ctx, norm)?.supersededBy ?? null; one !== null; ) {
      steps.add(one);
      beside(one, norm);
      one = state.norm(ctx, one)?.supersededBy ?? null;
    }
    beside(norm);
  }
  // Which overrides stand is the same on every day.
  const date = state.now().slice(0, 10);
  for (const norm of steps) {
    actedOn(norm);
    for (const { override } of must(overridesAt(norms, ctx, { norm, path: null, date }), "a norm's overrides")) {
      add(override.id, [override.cites.document]);
      dated("event" in override.until ? override.until : null, override.by.norm);
      over.add(override.by.norm);
    }
  }
  // An override displaces only while its own norm stands, by all that this goes by.
  for (const norm of over) {
    other(norm);
    actedOn(norm);
    undone(norm);
    beside(norm);
  }
  return [...found.values()];
};
