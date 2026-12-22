// The vocabulary a query is read against: its names checked, and copied so that the caller's registry cannot change it.
import type { FieldHolds, QueryArm, QueryField, Vocabulary, VocabularyFault } from "../contract.ts";
import { ASKED } from "./grammar.ts";

const NAME = /^[a-z0-9]+(?:[_.][a-z0-9]+)*$/;
/** The names the grammar reads itself, which no field or arm can answer to. */
const RESERVED: readonly string[] = ["has", "sort", "text", "relevance"];

/** Why a name cannot be taken, or `null`; a name that can is taken. */
function nameFault(name: string, taken: Set<string>): VocabularyFault | null {
  if (!NAME.test(name)) return "name_malformed";
  if (RESERVED.includes(name)) return "name_reserved";
  if (taken.has(name)) return "name_taken";
  taken.add(name);
  return null;
}

function valuesFit(holds: FieldHolds, values: readonly string[] | undefined): boolean {
  if (!Object.hasOwn(ASKED, holds)) return false;
  if (holds !== "closed") return values === undefined;
  if (values === undefined || values.length === 0 || values.some((word) => word.trim() === "")) return false;
  return new Set(values.map((word) => word.toLowerCase())).size === values.length;
}

const copyOf = ({ name, holds, values, sortable }: QueryField): QueryField =>
  Object.freeze({ name, holds, sortable, ...(values === undefined ? {} : { values: Object.freeze([...values]) }) });

type Refused = { readonly ok: false; readonly code: VocabularyFault; readonly name: string };
const refuse = (code: VocabularyFault, name: string): Refused => ({ ok: false, code, name });

// canon:5besgf — Fields and arms are resolved from registries, and the vocabulary a member can use is published
export function createVocabulary(entries: {
  readonly fields: readonly QueryField[];
  readonly arms: readonly QueryArm[];
}): { readonly ok: true; readonly vocabulary: Vocabulary } | Refused {
  const names = new Set<string>();
  for (const field of entries.fields) {
    const fault = nameFault(field.name, names) ?? (valuesFit(field.holds, field.values) ? null : "values_malformed");
    if (fault !== null) return refuse(fault, field.name);
  }
  for (const arm of entries.arms) {
    const fault = nameFault(arm.name, names);
    if (fault !== null) return refuse(fault, arm.name);
    const parts = new Set<string>();
    for (const part of arm.parts) {
      // A part is named after its arm, so the grammar's own names are free there: `passage:text=`.
      const taken = parts.has(part.name) ? "name_taken" : NAME.test(part.name) ? null : "name_malformed";
      const partFault = taken ?? (valuesFit(part.holds, part.values) ? null : "values_malformed");
      if (partFault !== null) return refuse(partFault, part.name);
      parts.add(part.name);
    }
    if (!parts.has(arm.bare)) return refuse("bare_unknown", arm.name);
  }
  const held = {
    fields: Object.freeze(entries.fields.map(copyOf)),
    arms: Object.freeze(
      entries.arms.map((arm) =>
        Object.freeze({ name: arm.name, parts: Object.freeze(arm.parts.map(copyOf)), bare: arm.bare }),
      ),
    ),
  };
  return { ok: true, vocabulary: Object.freeze(held) as Vocabulary };
}
