// Makers of legs, versions and facts for the tests, each a sound one with what a test asks changed.
import assert from "node:assert/strict";
import { type FrontMatterFields, type Id, type Instant, parseInstant } from "@civicsmith/kernel-grammar";
import {
  type Axis,
  type BasisFault,
  type BasisReading,
  type BasisVersion,
  type Bound,
  type FrozenStrength,
  type Ground,
  gradeFinding,
  type Leg,
  type LegFacts,
  type LegTarget,
  type QuestionBasis,
  readLegTarget,
  readQuestionBasis,
  type Strength,
  writeQuestionBasis,
} from "../contract.ts";

export const QUESTION = "INQ-2026-0001-harbor-lease" as Id<"INQ">;
export const OTHER = "INQ-2026-0002-dredging-cost" as Id<"INQ">;
export const HASH = (digit: string): string => digit.repeat(64);

export function instant(text = "2026-09-01T10:00:00Z"): Instant {
  const read = parseInstant(text);
  assert.ok(read.ok);
  return read.value;
}

export function target(value: unknown): LegTarget {
  const read = readLegTarget(value);
  if (!read.ok) assert.fail(`refused with ${read.code} at ${read.field}`);
  return read.value;
}

export const content = (digit = "a", document = "INFO-2026-0001-harbor-lease"): LegTarget =>
  target({ kind: "content", document, address: HASH(digit) });
export const inquiry = (id: string = OTHER): LegTarget => target({ kind: "inquiry", inquiry: id });

export const leg = (over: Partial<Leg> = {}): Leg => ({
  target: content(),
  role: "supports",
  ground: null,
  stated: {},
  hunch: false,
  applied: [],
  note: null,
  by: { by: "member", member: "ana" },
  at: instant(),
  ...over,
});

export const ground = (label: string, over: Partial<Ground> = {}): Ground => ({
  label,
  assertedBy: "ana",
  at: instant(),
  statement: null,
  ...over,
});

export const version = (over: Partial<BasisVersion> = {}): BasisVersion => ({
  name: "first",
  description: "what the lease itself says",
  claim: null,
  derivedFrom: null,
  by: { by: "member", member: "ana" },
  at: instant(),
  regrouped: null,
  legs: [],
  grounds: [],
  ...over,
});

export const basis = (over: Partial<QuestionBasis> = {}): QuestionBasis => ({
  live: { legs: [], grounds: [] },
  versions: [],
  ...over,
});

/** The faults a document's fields are refused for; none where they are read. */
export function faultsOf(fields: unknown, reading: BasisReading = "being_written"): readonly BasisFault[] {
  const read = readQuestionBasis(QUESTION, fields as FrontMatterFields, reading);
  if (read.ok) return [];
  assert.equal(read.code, "basis_refused");
  return read.faults;
}

/** The faults of a basis as it is written. */
export const faultsIn = (over: Partial<QuestionBasis>, reading?: BasisReading): readonly BasisFault[] =>
  faultsOf(writeQuestionBasis(basis(over)), reading);

// ---- facts ----

type Letters = "A" | "B" | "C" | "D" | null;
const bounds = (letters: readonly Letters[]): Bound[] => letters.map((letter) => ({ kind: "edge", letter }));

/** The facts of a leg: its own bounds on capture and connection given as letters. */
export const facts = (
  over: Partial<Omit<LegFacts, "own">> & { capture?: readonly Letters[]; connection?: readonly Letters[] } = {},
): LegFacts => {
  const { capture = [], connection = [], ...rest } = over;
  return {
    kind: "content",
    role: "supports",
    ground: null,
    hunch: false,
    own: { capture: bounds(capture), connection: bounds(connection) },
    testimony: false,
    inherits: null,
    credit: null,
    sourceWithheld: false,
    independentOf: [],
    applied: [],
    ...rest,
  };
};

export const on = (finding: string, over: Parameters<typeof facts>[0] = {}): LegFacts =>
  facts({ kind: "inquiry", inherits: { from: "finding", finding }, ...over });

export function strengthOf(chain: Record<string, readonly LegFacts[]>, finding = "top"): Strength {
  const read = gradeFinding("civicsmith-grading/1", new Map(Object.entries(chain)), finding);
  assert.ok(read.ok);
  return read.value;
}

/** Each axis as its letter, or its state where it has none. */
export const axesOf = (strength: Strength): Record<Axis, string> => ({
  capture: strength.axes.capture.letter ?? strength.axes.capture.state,
  connection: strength.axes.connection.letter ?? strength.axes.connection.state,
  testimony: strength.axes.testimony.letter ?? strength.axes.testimony.state,
});

const SETTLED = { state: "unrated", letter: null } as const;
export const frozen = (over: Partial<FrozenStrength> = {}): FrozenStrength => ({
  capture: SETTLED,
  connection: SETTLED,
  testimony: SETTLED,
  ...over,
});
