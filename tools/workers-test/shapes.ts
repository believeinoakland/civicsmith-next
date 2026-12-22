// Holds what a package's ops tell a model of their arguments to the parsers those arguments enter by: every form a
// shape allows is sent through the door as the assistant would send it. `kernel/ops` is tested with this tool, so the
// tool takes its contract as a value and does not depend on it.

import assert from "node:assert/strict";
import { test } from "node:test";

/** The forms of an argument's shape read here, as `kernel/ops` publishes them (`ArgumentShape`). */
type Shape = {
  readonly type?: string;
  readonly enum?: readonly string[];
  readonly minimum?: number;
  readonly maximum?: number;
  readonly items?: Shape;
  readonly minItems?: number;
  readonly properties?: Readonly<Record<string, Shape>>;
  readonly anyOf?: readonly Shape[];
};

type Description = {
  readonly name: string;
  readonly classes: readonly string[];
  readonly applies: string;
  readonly target: string | null;
  readonly dryRun: boolean;
  readonly model: { readonly args: Shape } | null;
};

type Answer = { readonly ok: boolean; readonly code?: string };

/** The items of `kernel/ops`' contract used here, typed no more closely than the use needs. */
type OpsContract = Readonly<
  Record<
    | "createOps"
    | "bindOpsPackage"
    | "provideOp"
    | "describeOp"
    | "registerClassResolver"
    | "registerSightProducer"
    | "registerAssistantGate"
    | "registerSourceKey"
    | "serve",
    (...args: never[]) => unknown
  >
>;

/** Sample texts by the name of the field that takes them, or by `op_name.field` where one op's field takes another
 *  form; a list's texts go by the list's field. */
export type Texts = Readonly<Record<string, string>>;

const ID = "XENT-2026-abcdefgh12345678";

/** Returns arguments that together show every form the shape allows: each word, each alternative, null, an empty list
 *  and each bound, one departure at a time from the first form of all the rest. */
export function samplesOf(shape: Shape, text: (field: string) => string, field = ""): readonly unknown[] {
  if (shape.anyOf !== undefined) return shape.anyOf.flatMap((option) => samplesOf(option, text, field));
  if (shape.enum !== undefined) return shape.enum;
  const { properties, items, minItems = 0, minimum = 1, maximum } = shape;
  if (properties !== undefined) {
    const fields = Object.entries(properties).map(([name, held]) => [name, samplesOf(held, text, name)] as const);
    const first = Object.fromEntries(fields.map(([name, held]) => [name, held[0]]));
    return [first, ...fields.flatMap(([name, held]) => held.slice(1).map((other) => ({ ...first, [name]: other })))];
  }
  if (items !== undefined) {
    const lists = samplesOf(items, text, field).map((held) => new Array(Math.max(1, minItems)).fill(held));
    return minItems === 0 ? [...lists, []] : lists;
  }
  switch (shape.type) {
    case "string":
      return [text(field)];
    case "integer":
    case "number":
      return maximum === undefined ? [minimum] : [minimum, maximum];
    case "boolean":
      return [true, false];
    case "null":
      return [null];
    case "object":
      return [{}];
    default:
      throw new TypeError(`a shape of no known form: ${JSON.stringify(shape)}`);
  }
}

/** Takes `kernel/ops`' contract, the package's declaration, its contract and its sample texts, and registers one
 *  `node:test` test: every op of the contract that admits the assistant's class accepts, through its own parser, every
 *  sample of the shape it publishes. The ops' handlers are stand-ins, so only the parser can refuse. */
export function shapesSuite(ops: OpsContract, declaration: object, contract: object, texts: Texts = {}): void {
  test("each op the assistant may call takes every form of the arguments it states", async () => {
    const use = ops as unknown as Record<keyof OpsContract, (...args: unknown[]) => unknown>;
    const made = <T>(outcome: unknown): T => {
      const answer = outcome as Answer & { readonly value: T };
      if (!answer.ok) assert.fail(`refused with ${answer.code}`);
      return answer.value;
    };
    const kernel = use.createOps({ now: () => 0 });
    const hold = made(use.bindOpsPackage(kernel, declaration));
    const provided: Description[] = [];
    for (const item of Object.values(contract)) {
      const op = describe(use.describeOp, item);
      if (op === null || !op.classes.includes("assistant")) continue;
      const whole = op.applies === "one" || op.applies === "all_or_nothing";
      const handler = async () => ({ ok: true, value: whole ? null : [] });
      const none = async () => [];
      made(use.provideOp(hold, item, handler, op.dryRun ? none : null, op.target === null ? null : none));
      provided.push(op);
    }
    assert.notEqual(provided.length, 0, "the contract holds no op the assistant may call");
    const caller = { caller: "ai:0123456789abcdef", class: "assistant", actsFor: null, session: null };
    made(use.registerClassResolver(kernel, async () => ({ ok: true, value: caller })));
    const sight = { projects: [], skeleton: [], administers: false };
    made(use.registerSightProducer(kernel, () => ({ ok: true, value: sight })));
    made(use.registerAssistantGate(kernel, () => ({ ok: true, value: true })));
    made(use.registerSourceKey(kernel, "a test key of caller sources, long enough"));
    const refused: string[] = [];
    for (const { name, model } of provided) {
      assert.ok(model !== null, name);
      const text = (field: string) => texts[`${name}.${field}`] ?? texts[field] ?? ID;
      for (const args of samplesOf(model.args, text)) {
        const request = { op: name, args, credential: "bearer", dryRun: undefined, target: undefined };
        const answer = (await use.serve(kernel, request)) as Answer;
        if (!answer.ok) refused.push(`${name}: ${answer.code} for ${JSON.stringify(args)}`);
      }
    }
    assert.deepEqual(refused, []);
  });
}

// What an item of a contract publishes as an op, or `null` for one that is no op's handle.
function describe(describeOp: (item: unknown) => unknown, item: unknown): Description | null {
  try {
    return describeOp(item) as Description;
  } catch {
    return null;
  }
}
