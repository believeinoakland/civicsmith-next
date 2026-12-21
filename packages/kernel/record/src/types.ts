// Bundle types as their owners declare them: a name, an id kind, and every schema version with its state machine.
import type { Heading, IdKind, ObjectTypeName, Outcome } from "@civicsmith/kernel-grammar";
import type {
  BundleType,
  SchemasOutOfOrder,
  StateMachine,
  StateMalformed,
  StateName,
  StateUnlisted,
  TypeSchema,
} from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { isLowerWords } from "./words.ts";

/** A bundle type as `declareBundleType` made it. */
export class TypeValue {
  readonly name: ObjectTypeName;
  readonly kind: IdKind<string>;
  readonly schemas: readonly TypeSchema[];

  constructor(name: ObjectTypeName, kind: IdKind<string>, schemas: readonly TypeSchema[]) {
    this.name = name;
    this.kind = kind;
    this.schemas = schemas;
    Object.freeze(this);
  }

  /** Returns the value as a bundle type, or throws: one not made by `declareBundleType` is a defect. */
  static of(value: BundleType): TypeValue {
    if (value instanceof TypeValue) return value;
    throw new TypeError("record: a bundle type is made only by declareBundleType");
  }

  /** The schema of that version, or `undefined` when the type declares none. */
  schema(version: number): TypeSchema | undefined {
    return this.schemas.find((schema) => schema.version === version);
  }

  /** The newest schema the type declares. */
  get latest(): TypeSchema {
    const last = this.schemas.at(-1);
    if (last === undefined) throw new TypeError("record: a bundle type declares a schema");
    return last;
  }
}

type GivenMachine = {
  readonly states: readonly string[];
  readonly legacyStates: readonly string[];
  readonly transitions: readonly { readonly from: string; readonly to: string; readonly binds: boolean }[];
  readonly retired: readonly string[];
  readonly lowest: string;
};

// Checks one version's machine: every name well formed, and every transition, retired state and the lowest state
// naming a state the machine lists as enterable. A legacy state is read only when judging bytes, so no transition
// enters or leaves one.
// canon:k5td4z — A legacy document validates against the vocabulary it was written under
// canon:k0shae — The check catalog is the authority for each machine's edges
function machineOf(given: GivenMachine): Outcome<StateMachine, StateMalformed | StateUnlisted> {
  const named = [
    ...given.states,
    ...given.legacyStates,
    ...given.transitions.flatMap((edge) => [edge.from, edge.to]),
    ...given.retired,
    given.lowest,
  ];
  if (!named.every(isLowerWords)) return refuse("state_malformed");
  const listed = new Set(given.states);
  const used = [...given.transitions.flatMap((edge) => [edge.from, edge.to]), ...given.retired, given.lowest];
  if (!used.every((state) => listed.has(state))) return refuse("state_unlisted");
  return accept(
    Object.freeze({
      states: Object.freeze([...given.states]) as readonly StateName[],
      legacyStates: Object.freeze([...given.legacyStates]) as readonly StateName[],
      transitions: Object.freeze(
        given.transitions.map((edge) =>
          Object.freeze({ from: edge.from as StateName, to: edge.to as StateName, binds: edge.binds === true }),
        ),
      ),
      retired: Object.freeze([...given.retired]) as readonly StateName[],
      lowest: given.lowest as StateName,
    }),
  );
}

export function declareBundleType(
  name: ObjectTypeName,
  kind: IdKind<string>,
  schemas: readonly {
    readonly version: number;
    readonly headings: readonly Heading[];
    readonly machine: GivenMachine;
  }[],
): Outcome<BundleType, StateMalformed | StateUnlisted | SchemasOutOfOrder> {
  if (schemas.length === 0 || !schemas.every((schema, i) => schema.version === i + 1)) {
    return refuse("schemas_out_of_order");
  }
  const made: TypeSchema[] = [];
  for (const schema of schemas) {
    const machine = machineOf(schema.machine);
    if (!machine.ok) return machine;
    made.push(
      Object.freeze({ version: schema.version, headings: Object.freeze([...schema.headings]), machine: machine.value }),
    );
  }
  return accept(new TypeValue(name, kind, Object.freeze(made)) as unknown as BundleType);
}
