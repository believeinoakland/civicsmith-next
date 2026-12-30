// Which entities documents name, for the package that tells whoever holds limited material what it bears on. It reads
// the words alone, by the names the registry holds: nothing is judged, and nothing is recorded.
import { type UnitsPosition, unitsHeld, unitsNamed } from "@civicsmith/intake-text";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { Finding, SubjectsNamed } from "../contract.ts";
import { Call } from "./call.ts";
import { EntityNames } from "./people.ts";
import { segmentsOf } from "./segments.ts";
import { FindState } from "./state.ts";
import { tokensOf } from "./tokens.ts";

const UNITS_AT_ONCE = 200;

export const subjectsIn = (
  finding: Finding,
  ctx: CallContext,
  documents: readonly { readonly document: Id<string>; readonly was: string | null }[],
): readonly SubjectsNamed[] => {
  const state = FindState.of(finding);
  const call = new Call(state, ctx);
  const names = new EntityNames(call, () => true);
  const registry = sha256(names.written());
  const answered: SubjectsNamed[] = [];
  let characters = 0;
  for (const { document, was } of documents) {
    if (characters > state.findChars) break;
    const named = new Map<EntityId, string>();
    for (const one of call.facts.references(document).given)
      if ("entity" in one && one.stale === undefined && one.disputed === null) named.set(one.entity, one.matched);
    const { text } = state.given;
    // The words are those of the document's own units as they stand; one with none held is named by its references alone.
    const first = call.sees(document) ? unitsHeld(text, document, null, UNITS_AT_ONCE) : null;
    const held = first?.ok === true ? [first.value.reading, first.value.held] : null;
    const stands = sha256(JSON.stringify([registry, held, [...named].sort()]));
    if (stands === was) {
      answered.push({ document, stands, named: null });
      continue;
    }
    for (let batch = first; batch?.ok === true; ) {
      const { units, next } = batch.value;
      const asked = units.map(({ unit }) => ({ document, unit }));
      for (const unit of unitsNamed(text, ctx, asked)) {
        if (unit === null) continue;
        characters += unit.text.length;
        for (const { text: words } of segmentsOf(unit))
          for (const { entity, name } of names.in(tokensOf(words))) if (!named.has(entity)) named.set(entity, name);
      }
      batch = next === null ? null : unitsHeld(text, document, next as UnitsPosition, UNITS_AT_ONCE);
    }
    answered.push({ document, stands, named: [...named].map(([entity, name]) => ({ entity, name })) });
  }
  return answered;
};
