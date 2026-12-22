// Reads a test's results from outside and scores them anew, taking nothing on their word that their own answers can
// show. Pure.
import type { TestResults } from "@civicsmith/fleet-ai-tester";
import {
  type AiPart,
  drawSet,
  FULL_SET,
  GATE_VERSION,
  type ItemSet,
  type Measure,
  measure,
  type Run,
  readMeasure,
  readRuns,
  type SetAnswers,
} from "@civicsmith/found-ai-gate";
import { canonicalJson, type JsonValue, parseInstant, sha256 } from "@civicsmith/kernel-grammar";
import type { Day } from "@civicsmith/slice-ai-accounts";
import type { SetUsed } from "../contract.ts";

/** The format this release reads. */
export const FORMAT = "civicsmith-ai-test/1" satisfies TestResults["format"];

/** The longest name the service takes. */
const NAME_MOST = 200;
/** The most names of models handed on. */
const NAMES_MOST = 50;
export const isName = (value: unknown): value is string =>
  typeof value === "string" && value.trim() !== "" && value.length <= NAME_MOST && !/\p{Surrogate}/u.test(value);

/** What results say of the test, once their answers bore it out. */
export type Scoring = {
  readonly at: string;
  readonly model: string;
  /** The team's name, where the results give one that can be shown. */
  readonly team: string | null;
  readonly challenge: string | null;
  readonly day: Day;
  readonly answeredAs: readonly string[];
  readonly set: SetUsed;
  readonly measure: Measure;
  readonly runs: readonly Run[];
  /** The part an item of the set is of. */
  readonly partOf: (item: string) => AiPart | null;
  /** Measures the same answers, counting those under any name but these as another model's. */
  readonly under: (names: readonly string[]) => Measure;
};
export type Unscored = "results_malformed" | "results_untrue" | "other_format" | "other_version";

const refused = (code: Unscored) => ({ ok: false, code }) as const;
type Loose = { readonly [field: string]: unknown };
const isObject = (value: unknown): value is Loose =>
  typeof value === "object" && value !== null && !Array.isArray(value);
/** A host as an address gives it, with its port where it has one. */
const isHost = (value: unknown): value is string => isName(value) && /^[a-z0-9.-]+(:\d{1,5})?$/.test(value);

function measured(set: ItemSet, answers: SetAnswers, runs: readonly Run[], names: readonly string[]): Measure | null {
  const made = measure(set, answers, runs, names);
  // Read as the service will read it, so that nothing is handed on that it takes from nobody.
  const read = made.ok ? readMeasure(made.measure) : null;
  return read?.ok ? read.measure : null;
}

/** Takes what results hold, the names the AI was to answer as when they were made, and the day it is; and scores them. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export function scored(
  held: unknown,
  names: readonly string[],
  today: string,
): { readonly ok: true; readonly scoring: Scoring } | { readonly ok: false; readonly code: Unscored } {
  if (!isObject(held) || typeof held.format !== "string") return refused("results_malformed");
  if (held.format !== FORMAT) return refused("other_format");
  if (typeof held.gate !== "string") return refused("results_malformed");
  // canon:eesct0 — A team's own test result is shown at once, and active results combine into each AI's figures
  if (held.gate !== GATE_VERSION) return refused("other_version");
  const { ai, team, challenge, each, set: name, secret, ended } = held;
  const [at, model] = isObject(ai) ? [ai.at, ai.model] : [];
  const over = parseInstant(ended);
  const stated = readMeasure(held.measure);
  const asked = readRuns(held.runs);
  if (
    !isHost(at) ||
    !isName(model) ||
    !(team === null || typeof team === "string") ||
    !(challenge === null || typeof challenge === "string") ||
    typeof secret !== "string" ||
    typeof each !== "number" ||
    typeof name !== "string" ||
    !over.ok ||
    !stated.ok ||
    !asked.ok
  )
    return refused("results_malformed");
  // Judged before the set is drawn, since a set may be said to be of any size.
  const day = new Date(over.value).toISOString().slice(0, 10) as Day;
  if (each !== FULL_SET || day > today) return refused("results_untrue");
  const drawn = drawSet(secret, each, sha256);
  if (!drawn.ok || drawn.set.name !== name) return refused("results_untrue");
  const { set, answers } = drawn;
  const { runs } = asked;
  const found = measured(set, answers, runs, names);
  const text = (one: Measure) => canonicalJson(one as unknown as JsonValue);
  if (found === null || text(found) !== text(stated.measure)) return refused("results_untrue");
  const parts = new Map(set.items.map((item) => [item.id, item.part]));
  const answered = new Set(runs.flatMap(({ replies }) => replies.flatMap((reply) => reply.model ?? [])));
  return {
    ok: true,
    scoring: {
      at,
      model,
      team: isName(team) ? team : null,
      challenge,
      day,
      answeredAs: [...answered].filter(isName).sort().slice(0, NAMES_MOST),
      set: { name, gate: GATE_VERSION, each, secret },
      measure: found,
      runs,
      partOf: (item) => parts.get(item) ?? null,
      under: (others) => {
        const again = measured(set, answers, runs, others);
        if (again === null) throw new TypeError("ai-scorer: answers that were measured can't be measured again");
        return again;
      },
    },
  };
}
