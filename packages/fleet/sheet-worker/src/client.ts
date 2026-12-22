// The main program's side of the binding: each call made, and what comes back checked against the contract, since the
// worker rolls out on its own and may be another build. Part of the main program, so it imports nothing of the engine.

import type {
  CellCause,
  EngineAbsence,
  NoAnswer,
  NotAWorkbook,
  Recomputed,
  RecomputeRefused,
  RequestCode,
  SheetWorkerBinding,
  SheetWorkerClient,
  VersionAnswer,
  WorkbookRefusal,
} from "../contract.ts";

type Check = (value: unknown) => boolean;

const string: Check = (value) => typeof value === "string";
const number: Check = (value) => typeof value === "number";
const boolean: Check = (value) => typeof value === "boolean";
const orNull =
  (check: Check): Check =>
  (value) =>
    value === null || check(value);
/** An object with these fields; a field it does not know is let be, as a later build may add one. */
const object =
  (fields: Readonly<Record<string, Check>>): Check =>
  (value) =>
    typeof value === "object" &&
    value !== null &&
    Object.entries(fields).every(([name, check]) => check((value as Record<string, unknown>)[name]));
/** One of a type's codes; the record makes the compiler hold the list to the type. */
const oneOf =
  <Code extends string>(codes: Readonly<Record<Code, true>>): Check =>
  (value) =>
    typeof value === "string" && Object.hasOwn(codes, value);

const answeredBy = object({
  build: orNull(string),
  engine: object({ name: string, version: string, wasmBytes: number, wasmSha256: string }),
});
const absence = oneOf<EngineAbsence>({ "not-a-module": true, "other-build": true, "not-started": true });

const value = object({ kind: oneOf({ number: true, text: true, boolean: true }), value: string });
const error = object({
  kind: oneOf({ error: true }),
  error: string,
  cause: oneOf<CellCause>({
    "unsupported-function": true,
    "implicit-intersection": true,
    circular: true,
    "not-implemented": true,
    undetermined: true,
  }),
  function: orNull(string),
  via: orNull(string),
  message: orNull(string),
});
const cell = object({
  sheet: string,
  cell: string,
  formula: string,
  volatile: boolean,
  result: (given) => value(given) || error(given),
});
const recomputed = object({
  answeredBy,
  macrosPresent: boolean,
  counts: object({ formulaCells: number, errors: number, volatile: number, spillCells: number }),
  cells: (given) => Array.isArray(given) && given.every(cell),
});

const bare = object({});
/** What each refusal carries beside its code. */
const refusals: Readonly<Record<RequestCode | WorkbookRefusal["code"], Check>> = {
  "capture-malformed": bare,
  "store-unknown": bare,
  "not-enabled": bare,
  "store-not-bound": bare,
  "capture-absent": bare,
  "capture-unreadable": bare,
  "route-unknown": bare,
  "engine-absent": object({ detail: absence }),
  "not-a-workbook": object({
    detail: oneOf<NotAWorkbook>({ "not-a-zip": true, "not-xlsx": true, "part-unreadable": true }),
  }),
  "over-limit": object({
    measure: oneOf({ "file-bytes": true, "unzipped-bytes": true, cells: true }),
    key: string,
    limit: number,
    size: number,
    sizeIsFloor: boolean,
  }),
  "external-links": object({ parts: number, formulas: number, definedNames: number }),
  "engine-failed": object({ stage: oneOf({ load: true, evaluate: true }), message: string }),
  "time-limit": object({ key: string, limitMs: number, elapsedMs: number }),
};

const isRefused = (given: Record<string, unknown>): boolean =>
  given.ok === false &&
  answeredBy(given.answeredBy) &&
  typeof given.code === "string" &&
  Object.hasOwn(refusals, given.code) &&
  refusals[given.code as keyof typeof refusals](given);

const version = object({
  answeredBy,
  engineAbsent: orNull(absence),
  enabled: boolean,
  limits: object({ bytes: number, cells: number, loadMs: number }),
});

const NO_ANSWER: NoAnswer = Object.freeze({ ok: false, code: "no-answer" });
const MALFORMED: NoAnswer = Object.freeze({ ok: false, code: "answer-malformed" });

export function sheetWorkerClient(binding: SheetWorkerBinding): SheetWorkerClient {
  /** The JSON object a call brought, or why it brought none. The binding alone decides who answers, so the address's
   *  host names nobody. */
  async function ask(path: string, init: { method: string; headers?: Record<string, string>; body?: string }) {
    let given: unknown;
    try {
      given = await (await binding.fetch(`https://sheet-worker${path}`, init)).json();
    } catch {
      return NO_ANSWER;
    }
    return typeof given === "object" && given !== null ? (given as Record<string, unknown>) : MALFORMED;
  }

  return {
    recompute: async ({ capture, store }) => {
      const given = await ask("/recompute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ capture, store }),
      });
      if (given === NO_ANSWER) return NO_ANSWER;
      if (given.ok === true && recomputed(given)) return given as unknown as Recomputed;
      return isRefused(given as Record<string, unknown>) ? (given as unknown as RecomputeRefused) : MALFORMED;
    },
    version: async () => {
      const given = await ask("/version", { method: "GET" });
      if (given === NO_ANSWER) return NO_ANSWER;
      return given.ok === true && version(given) ? (given as unknown as VersionAnswer) : MALFORMED;
    },
  };
}
