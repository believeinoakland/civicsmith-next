// The makers of argument shapes, and the copy of what an op tells a model that its handle publishes.
import type { ArgumentShape, Bounds, ModelUse, RecordShape } from "../contract.ts";

const limits = ({ least, most }: Bounds) => ({
  ...(least === undefined ? {} : { minimum: least }),
  ...(most === undefined ? {} : { maximum: most }),
});

const counts = ({ least, most }: Bounds) => ({
  ...(least === undefined ? {} : { minItems: least }),
  ...(most === undefined ? {} : { maxItems: most }),
});

/** A shape without what it says of itself, for a place whose own words say it. The type asks each shape for its words,
 *  and here they stand on the choice around it: told on both, they were a tenth of all that the assistant is told. */
function untold(shape: ArgumentShape): ArgumentShape {
  if (!("description" in shape)) return shape;
  const { description: _, ...rest } = shape;
  return rest as ArgumentShape;
}

export const shapes = Object.freeze({
  text: (description: string): ArgumentShape => ({ type: "string", description }),
  word: (description: string, words: readonly string[]): ArgumentShape => ({
    type: "string",
    description,
    enum: words,
  }),
  whole: (description: string, bounds: Bounds = {}): ArgumentShape => ({
    type: "integer",
    description,
    ...limits(bounds),
  }),
  number: (description: string, bounds: Bounds = {}): ArgumentShape => ({
    type: "number",
    description,
    ...limits(bounds),
  }),
  flag: (description: string): ArgumentShape => ({ type: "boolean", description }),
  list: (description: string, items: ArgumentShape, bounds: Bounds = {}): ArgumentShape => ({
    type: "array",
    description,
    items,
    ...counts(bounds),
  }),
  record: (description: string, fields: Readonly<Record<string, ArgumentShape>>): RecordShape => ({
    type: "object",
    description,
    properties: fields,
    required: Object.keys(fields),
    additionalProperties: false,
  }),
  json: (description: string): ArgumentShape => ({ type: "object", description }),
  either: (description: string, options: readonly ArgumentShape[]): ArgumentShape => ({ description, anyOf: options }),
  orNull: (shape: ArgumentShape): ArgumentShape => ({
    description: "description" in shape ? shape.description : "Nothing.",
    anyOf: [untold(shape), { type: "null" }],
  }),
});

// A copy no holder of the original can change, since a published description is shared by every caller.
function frozenCopy<T>(value: T): T {
  if (typeof value !== "object" || value === null) return value;
  if (Array.isArray(value)) return Object.freeze(value.map(frozenCopy)) as T;
  return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, held]) => [key, frozenCopy(held)]))) as T;
}

/** What an op tells a model, copied and frozen, or `null` for an op that states nothing; one without a purpose, or
 *  whose arguments are not an object's shape, is the declaring package's defect and throws. */
export function modelUseOf(name: string, use: ModelUse | undefined): ModelUse | null {
  if (use === undefined) return null;
  if (
    typeof use.purpose !== "string" ||
    use.purpose.trim() === "" ||
    use.args?.type !== "object" ||
    use.args.properties === undefined
  )
    throw new TypeError(`ops: the op ${name} tells a model its purpose and the shape of its arguments`);
  return frozenCopy({ purpose: use.purpose, args: use.args });
}
