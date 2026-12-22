// The declaration of every kind of step: what each rule asks of a kind, so that no rule tests a kind's name.
import type { StepKind, StepKindDeclaration } from "../contract.ts";

export const stepKinds: { readonly [K in StepKind]: StepKindDeclaration } = Object.freeze({
  layer: Object.freeze({
    role: "derivation",
    tier: "step",
    machine: false,
    names: Object.freeze([]),
    unmeasured: "sequence",
    letter: "measured",
  }),
  pixels: Object.freeze({
    role: "derivation",
    tier: 3,
    machine: false,
    names: Object.freeze([]),
    unmeasured: "sequence",
    letter: "measured",
  }),
  // canon:e9kdw0 — A chain, never a token
  ocr: Object.freeze({
    role: "derivation",
    tier: 3,
    machine: true,
    names: Object.freeze(["engine", "version"] as const),
    unmeasured: "sequence",
    letter: "measured",
  }),
  // The function rides `engine`, the one field that names what performed a step.
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  ai: Object.freeze({
    role: "derivation",
    tier: null,
    machine: true,
    names: Object.freeze(["engine", "version"] as const),
    unmeasured: "sequence",
    letter: "measured",
  }),
  // A rung above OCR: the model produced the text from pixels no engine read, so no letter measured on other text
  // bounds it.
  // canon:y8tgfr — An AI step names its function and version, and text an AI cleaned is a further derivation, never a transcription
  // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
  ai_transcription: Object.freeze({
    role: "derivation",
    tier: 4,
    machine: true,
    names: Object.freeze(["engine", "version"] as const),
    unmeasured: "undetermined",
    letter: "calibrated",
  }),
  // The converting host rides `engine`. Every later step measured the converted bytes only, so an unmeasured
  // conversion bounds nothing downstream.
  // canon:0eq63q — A conversion step sits ahead of every step that read the converted bytes, and while it is unmeasured the cap is undetermined
  // canon:bfr9fv — A conversion step or an AI transcription step carries a letter only with a calibration behind it
  convert: Object.freeze({
    role: "derivation",
    tier: null,
    machine: false,
    names: Object.freeze(["engine", "format"] as const),
    unmeasured: "undetermined",
    letter: "calibrated",
  }),
  // canon:aavje3 — A member's typing is a step of its own kind in the chain: its cap undetermined by declaration, and a letter on it refused
  typed: Object.freeze({
    role: "derivation",
    tier: null,
    machine: false,
    names: Object.freeze(["member"] as const),
    unmeasured: "undetermined",
    letter: "never",
  }),
  // canon:4s7mpn — Attestation is verification: outside the cap arithmetic, scoped to its extent, and a member's act
  attested: Object.freeze({
    role: "verification",
    tier: null,
    machine: false,
    names: Object.freeze(["member"] as const),
    unmeasured: "sequence",
    letter: "measured",
  }),
});

export const machineReadKinds: readonly StepKind[] = Object.freeze(
  (Object.keys(stepKinds) as StepKind[]).filter((kind) => stepKinds[kind].machine),
);

export const isStepKind = (value: unknown): value is StepKind =>
  typeof value === "string" && Object.hasOwn(stepKinds, value);

export const isDerivation = (kind: StepKind): boolean => stepKinds[kind].role === "derivation";
