// The main program's side of the binding: each call made, and what comes back checked against the contract, since the
// worker rolls out on its own and may be another build. Part of the main program, so it imports nothing of the engine.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellCause,
  EngineFault,
  NotAWorkbook,
  Recomputed,
  RecomputeRefused,
  RequestCode,
  RequestMalformed,
  RouteUnknown,
  SheetWorkerBinding,
  SheetWorkerClient,
  Unanswered,
  UnsupportedSetting,
  VersionAnswer,
  WorkbookRefusal,
} from "../contract.ts";

type Check = (value: unknown) => boolean;
type Fields = Readonly<Record<string, unknown>>;

const string: Check = (value) => typeof value === "string";
const number: Check = (value) => typeof value === "number" && value >= 0;
const count: Check = (value) => Number.isSafeInteger(value) && (value as number) >= 0;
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

/** Who answered. Only a worker of ours says so; the platform, answering in its place, does not. */
const answeredBy = object({
  build: orNull(string),
  engine: object({ name: string, version: string, wasmBytes: number, wasmSha256: string }),
});
const fault = oneOf<EngineFault>({ "not-a-module": true, "other-build": true, "not-started": true });

const LIMIT_KEYS = new Set<unknown>(
  Object.values(readBounds).flatMap((kind) => Object.values(kind).map((row) => row.key)),
);
const limitKey: Check = (value) => LIMIT_KEYS.has(value);

const text = object({ kind: oneOf({ text: true }), value: string });
const flag = object({ kind: oneOf({ boolean: true }), value: oneOf({ TRUE: true, FALSE: true }) });
const decimal = object({
  kind: oneOf({ number: true }),
  value: (given) =>
    typeof given === "string" && /^-?\d+(\.\d+)?(e[+-]\d+)?$/.test(given) && Number.isFinite(Number(given)),
});
const cause = oneOf<CellCause>({
  "unsupported-function": true,
  "unsupported-name": true,
  "unsupported-formula": true,
  "implicit-intersection": true,
  circular: true,
  "not-implemented": true,
  undetermined: true,
});
/** A cause names a function when, and only when, it is that the function is not held. */
const caused: Check = (given) => {
  const one = given as { readonly cause: unknown; readonly function: unknown };
  return cause(one.cause) && (one.cause === "unsupported-function" ? string(one.function) : one.function === null);
};
const errorFields = object({
  kind: oneOf({ error: true }),
  error: string,
  via: orNull(string),
  message: orNull(string),
});
const error: Check = (given) => errorFields(given) && caused(given);
const doubtFields = object({ via: orNull(string) });
const doubt: Check = (given) =>
  doubtFields(given) && caused(given) && (given as { readonly cause: unknown }).cause !== "undetermined";
const cell = object({
  sheet: string,
  cell: string,
  formula: string,
  volatile: boolean,
  result: (given) => decimal(given) || text(given) || flag(given) || error(given),
  doubt: orNull(doubt),
});
const recomputedFields = object({
  macrosPresent: boolean,
  counts: object({ formulaCells: count, errors: count, doubted: count, volatile: count, spillCells: count }),
  cells: (given) => Array.isArray(given) && given.every(cell),
});
/** A workbook recomputed, its counts those of the cells listed. */
const recomputed: Check = (given) => {
  if (!answeredBy(given) || !recomputedFields(given)) return false;
  const { cells, counts } = given as Recomputed;
  const holding = (is: (one: Recomputed["cells"][number]) => boolean) => cells.filter(is).length;
  return (
    counts.formulaCells === cells.length &&
    counts.errors === holding((one) => one.result.kind === "error") &&
    counts.doubted === holding((one) => one.doubt !== null) &&
    counts.volatile === holding((one) => one.volatile)
  );
};

const bare = object({});
/** What each refusal carries beside its code. */
const refusals: Readonly<Record<RequestCode | RequestMalformed["code"] | WorkbookRefusal["code"], Check>> = {
  "request-malformed": object({ field: oneOf<RequestMalformed["field"]>({ body: true, key: true, digest: true }) }),
  "not-enabled": bare,
  "store-not-bound": bare,
  "file-not-found": bare,
  "file-unreadable": bare,
  "digest-mismatch": bare,
  "engine-absent": object({ fault }),
  "not-a-workbook": object({
    detail: oneOf<NotAWorkbook>({ "not-a-zip": true, "not-xlsx": true, "part-unreadable": true }),
  }),
  "over-limit": object({
    measure: oneOf({ "file-bytes": true, "unzipped-bytes": true, cells: true, memory: true }),
    key: limitKey,
    limit: number,
    size: number,
    sizeIsFloor: boolean,
  }),
  "external-links": object({ parts: count, formulas: count, definedNames: count }),
  "setting-unsupported": object({
    setting: oneOf<UnsupportedSetting>({ "date-1904": true, "precision-as-displayed": true }),
  }),
  "engine-failed": object({ stage: oneOf({ load: true, evaluate: true }), message: string }),
  "time-limit": object({ key: limitKey, limitMs: number, elapsedMs: number }),
};

const isRefused = (given: Fields): boolean =>
  given.ok === false &&
  answeredBy(given) &&
  typeof given.code === "string" &&
  Object.hasOwn(refusals, given.code) &&
  refusals[given.code as keyof typeof refusals](given);

const isRouteUnknown = (given: Fields): boolean =>
  given.ok === false && answeredBy(given) && given.code === "route-unknown";

const versionFields = object({
  worker: oneOf({ "sheet-worker": true }),
  fault: orNull(fault),
  enabled: boolean,
  limits: object({ bytes: number, cells: number, memory: number, loadMs: number }),
});

const isRecomputeAnswer = (given: Fields): boolean =>
  given.ok === true ? recomputed(given) : isRefused(given) || isRouteUnknown(given);

const isVersionAnswer = (given: Fields): boolean =>
  given.ok === true ? answeredBy(given) && versionFields(given) : isRouteUnknown(given);

export function sheetWorkerClient(binding: SheetWorkerBinding): SheetWorkerClient {
  /** Sends one request and gives its answer once `is` recognizes it. The binding alone decides who answers, so the
   *  address's host names nobody. */
  async function ask<Answer>(
    is: (given: Fields) => boolean,
    path: string,
    init: { method: string; headers?: Record<string, string>; body?: string },
  ): Promise<Answer | Unanswered> {
    let status: number | null = null;
    try {
      const response = await binding.fetch(`https://sheet-worker${path}`, init);
      status = response.status;
      const given: unknown = await response.json();
      if (typeof given === "object" && given !== null && is(given as Fields)) return given as Answer;
      if (status === 200 || answeredBy(given)) return { ok: false, code: "answer-unreadable" };
    } catch (failure) {
      // A body that arrived whole and is not JSON is a parse error; anything else means that no answer arrived.
      if (!(failure instanceof SyntaxError)) return { ok: false, code: "worker-unreachable", status: null };
      if (status === 200) return { ok: false, code: "answer-unreadable" };
    }
    return { ok: false, code: "worker-unreachable", status };
  }

  return {
    recompute: ({ key, digest }) =>
      ask<Recomputed | RecomputeRefused | RouteUnknown>(isRecomputeAnswer, "/recompute", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key, digest }),
      }),
    version: () => ask<VersionAnswer | RouteUnknown>(isVersionAnswer, "/version", { method: "GET" }),
  };
}
